import bcrypt from 'bcryptjs';
import { withTenantTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

async function createAccountWithProfile({
  tenantId,
  actorRole,
  actorUserId,
  name,
  email,
  password,
  roleName,
  ipAddress,
  insertProfile,
}) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const roleRes = await client.query('SELECT id FROM roles WHERE name = $1', [roleName]);
    if (roleRes.rowCount === 0) {
      throw new AppError(500, `Role ${roleName} is not seeded`);
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    const userRes = await client.query(
      `INSERT INTO users (institution_id, name, email, password_hash, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING id, institution_id, name, email, status, created_at`,
      [tenantId, name, email.toLowerCase(), passwordHash]
    );
    const user = userRes.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id, institution_id)
       VALUES ($1, $2, $3)`,
      [user.id, roleRes.rows[0].id, tenantId]
    );

    const profile = await insertProfile(client, user);

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [tenantId, actorUserId, `${roleName}.created`, roleName, profile.id, ipAddress]
    );

    return { user, profile };
  });
}

export async function listStudents({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT st.id, st.institution_id, st.enrollment_number, st.admission_date, st.photo_url,
              u.id AS user_id, u.name, u.email, u.status,
              d.id AS department_id, d.code AS department_code, d.name AS department_name, d.program_name
       FROM students st
       JOIN users u ON u.id = st.user_id
       LEFT JOIN departments d ON d.id = st.department_id
       ORDER BY st.created_at DESC`
    );
    return res.rows;
  });
}

export async function getMyStudentProfile({ tenantId, role, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT st.id, st.institution_id, st.enrollment_number, st.admission_date, st.photo_url,
              u.id AS user_id, u.name, u.email, u.status,
              d.code AS department_code, d.name AS department_name, d.program_name,
              i.name AS institution_name, i.slug AS institution_slug,
              COALESCE((SELECT c.duration_years FROM courses c WHERE c.department_id = d.id LIMIT 1), 4) AS duration_years,
              COALESCE((SELECT c.name FROM courses c WHERE c.department_id = d.id LIMIT 1), d.program_name) AS course_name
       FROM students st
       JOIN users u ON u.id = st.user_id
       JOIN institutions i ON i.id = st.institution_id
       LEFT JOIN departments d ON d.id = st.department_id
       WHERE st.user_id = $1`,
      [userId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Student profile not found');
    }
    const row = res.rows[0];
    const admYear = new Date(row.admission_date).getFullYear();
    const passoutYear = admYear + Number(row.duration_years || 4);
    return {
      ...row,
      admission_year: admYear,
      expected_passout_year: passoutYear,
      batch_label: `${admYear}–${passoutYear}`,
    };
  });
}

export async function createStudent({
  tenantId,
  actorRole,
  actorUserId,
  name,
  email,
  password,
  departmentId = null,
  enrollmentNumber,
  admissionDate = null,
  ipAddress = null,
}) {
  return createAccountWithProfile({
    tenantId,
    actorRole,
    actorUserId,
    name,
    email,
    password,
    roleName: 'student',
    ipAddress,
    insertProfile: async (client, user) => {
      const res = await client.query(
        `INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
         VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE))
         RETURNING id, institution_id, user_id, department_id, enrollment_number, admission_date, created_at`,
        [tenantId, user.id, departmentId, enrollmentNumber, admissionDate || null]
      );
      return res.rows[0];
    },
  });
}

export async function bulkCreateStudents({
  tenantId,
  actorRole,
  actorUserId,
  students = [],
  ipAddress = null,
}) {
  const deptMap = await withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const res = await client.query('SELECT id, UPPER(code) AS code FROM departments');
    return new Map(res.rows.map((r) => [r.code, r.id]));
  });

  const created = [];
  const errors = [];

  for (let i = 0; i < students.length; i += 1) {
    const row = students[i];
    const resolvedDeptId =
      row.departmentId ||
      (row.departmentCode ? deptMap.get(String(row.departmentCode).trim().toUpperCase()) || null : null);

    try {
      const result = await createStudent({
        tenantId,
        actorRole,
        actorUserId,
        name: row.name,
        email: row.email,
        password: row.password,
        departmentId: resolvedDeptId,
        enrollmentNumber: row.enrollmentNumber,
        admissionDate: row.admissionDate || null,
        ipAddress,
      });
      created.push({
        row: i + 1,
        name: result.user.name,
        email: result.user.email,
        enrollmentNumber: result.profile.enrollment_number,
      });
    } catch (err) {
      const reason =
        err.code === '23505'
          ? 'Duplicate email or enrollment number in this institution'
          : err.message || 'Failed to enroll student';
      errors.push({
        row: i + 1,
        email: row.email,
        enrollmentNumber: row.enrollmentNumber,
        error: reason,
      });
    }
  }

  return {
    createdCount: created.length,
    failedCount: errors.length,
    created,
    errors,
  };
}

export async function updateStudent({
  tenantId,
  actorRole,
  actorUserId,
  studentId,
  name,
  departmentId,
  enrollmentNumber,
  status,
  ipAddress = null,
}) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const existing = await client.query(
      'SELECT id, user_id FROM students WHERE id = $1',
      [studentId]
    );
    if (existing.rowCount === 0) {
      throw new AppError(404, 'Student not found');
    }
    const userId = existing.rows[0].user_id;

    if (name !== undefined || status !== undefined) {
      await client.query(
        `UPDATE users
         SET name = COALESCE($1, name),
             status = COALESCE($2, status),
             updated_at = NOW()
         WHERE id = $3`,
        [name ?? null, status ?? null, userId]
      );
    }

    await client.query(
      `UPDATE students
       SET department_id = COALESCE($1, department_id),
           enrollment_number = COALESCE($2, enrollment_number)
       WHERE id = $3`,
      [departmentId ?? null, enrollmentNumber ?? null, studentId]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'student.updated', 'student', $3, $4, $5)`,
      [tenantId, actorUserId, studentId, { name, status, enrollmentNumber }, ipAddress]
    );

    return { id: studentId, updated: true };
  });
}

export async function deleteStudent({ tenantId, actorRole, actorUserId, studentId, ipAddress = null }) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const existing = await client.query('SELECT id, user_id FROM students WHERE id = $1', [studentId]);
    if (existing.rowCount === 0) {
      throw new AppError(404, 'Student not found');
    }
    await client.query('DELETE FROM users WHERE id = $1', [existing.rows[0].user_id]);
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, ip_address)
       VALUES ($1, $2, 'student.deleted', 'student', $3, $4)`,
      [tenantId, actorUserId, studentId, ipAddress]
    );
    return { id: studentId, deleted: true };
  });
}

export async function listFaculty({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT f.id, f.institution_id, f.employee_code, f.designation, f.photo_url,
              u.id AS user_id, u.name, u.email, u.status,
              d.id AS department_id, d.code AS department_code, d.name AS department_name, d.program_name
       FROM faculty f
       JOIN users u ON u.id = f.user_id
       LEFT JOIN departments d ON d.id = f.department_id
       ORDER BY f.created_at DESC`
    );
    return res.rows;
  });
}

export async function getMyFacultyProfile({ tenantId, role, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const profRes = await client.query(
      `SELECT f.id, f.institution_id, f.employee_code, f.designation, f.photo_url,
              u.id AS user_id, u.name, u.email, u.status,
              d.code AS department_code, d.name AS department_name, d.program_name
       FROM faculty f
       JOIN users u ON u.id = f.user_id
       LEFT JOIN departments d ON d.id = f.department_id
       WHERE f.user_id = $1`,
      [userId]
    );
    if (profRes.rowCount === 0) {
      throw new AppError(404, 'Faculty profile not found');
    }
    const faculty = profRes.rows[0];

    const allocRes = await client.query(
      `SELECT fs.id, sub.code AS subject_code, sub.name AS subject_name,
              sec.name AS section_name, cls.name AS class_name, sess.name AS session_name
       FROM faculty_subjects fs
       JOIN subjects sub ON sub.id = fs.subject_id
       JOIN sections sec ON sec.id = fs.section_id
       JOIN classes cls ON cls.id = sec.class_id
       JOIN academic_sessions sess ON sess.id = fs.academic_session_id
       WHERE fs.faculty_id = $1
       ORDER BY sub.code ASC`,
      [faculty.id]
    );

    return { faculty, allocations: allocRes.rows };
  });
}

export async function createFaculty({
  tenantId,
  actorRole,
  actorUserId,
  name,
  email,
  password,
  departmentId = null,
  employeeCode,
  designation = 'Assistant Professor',
  ipAddress = null,
}) {
  return createAccountWithProfile({
    tenantId,
    actorRole,
    actorUserId,
    name,
    email,
    password,
    roleName: 'faculty',
    ipAddress,
    insertProfile: async (client, user) => {
      const res = await client.query(
        `INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, institution_id, user_id, department_id, employee_code, designation, created_at`,
        [tenantId, user.id, departmentId, employeeCode, designation]
      );
      return res.rows[0];
    },
  });
}

export async function updateFaculty({
  tenantId,
  actorRole,
  actorUserId,
  facultyId,
  name,
  departmentId,
  designation,
  status,
  ipAddress = null,
}) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const existing = await client.query('SELECT id, user_id FROM faculty WHERE id = $1', [facultyId]);
    if (existing.rowCount === 0) {
      throw new AppError(404, 'Faculty member not found');
    }
    const userId = existing.rows[0].user_id;

    if (name !== undefined || status !== undefined) {
      await client.query(
        `UPDATE users
         SET name = COALESCE($1, name),
             status = COALESCE($2, status),
             updated_at = NOW()
         WHERE id = $3`,
        [name ?? null, status ?? null, userId]
      );
    }

    await client.query(
      `UPDATE faculty
       SET department_id = COALESCE($1, department_id),
           designation = COALESCE($2, designation)
       WHERE id = $3`,
      [departmentId ?? null, designation ?? null, facultyId]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'faculty.updated', 'faculty', $3, $4, $5)`,
      [tenantId, actorUserId, facultyId, { name, designation, status }, ipAddress]
    );

    return { id: facultyId, updated: true };
  });
}

export async function deleteFaculty({ tenantId, actorRole, actorUserId, facultyId, ipAddress = null }) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const existing = await client.query('SELECT id, user_id FROM faculty WHERE id = $1', [facultyId]);
    if (existing.rowCount === 0) {
      throw new AppError(404, 'Faculty member not found');
    }
    await client.query('DELETE FROM users WHERE id = $1', [existing.rows[0].user_id]);
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, ip_address)
       VALUES ($1, $2, 'faculty.deleted', 'faculty', $3, $4)`,
      [tenantId, actorUserId, facultyId, ipAddress]
    );
    return { id: facultyId, deleted: true };
  });
}

export async function listSubjectAllocations({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT fs.id, fs.faculty_id, u.name AS faculty_name, f.employee_code,
              fs.subject_id, sub.code AS subject_code, sub.name AS subject_name,
              fs.section_id, sec.name AS section_name, sess.name AS session_name
       FROM faculty_subjects fs
       JOIN faculty f ON f.id = fs.faculty_id
       JOIN users u ON u.id = f.user_id
       JOIN subjects sub ON sub.id = fs.subject_id
       JOIN sections sec ON sec.id = fs.section_id
       JOIN academic_sessions sess ON sess.id = fs.academic_session_id
       ORDER BY u.name ASC, sub.code ASC`
    );
    return res.rows;
  });
}

export async function createSubjectAllocation({
  tenantId,
  role,
  facultyId,
  subjectId,
  sectionId,
  academicSessionId,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO faculty_subjects (institution_id, faculty_id, subject_id, section_id, academic_session_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, faculty_id, subject_id, section_id, academic_session_id`,
      [tenantId, facultyId, subjectId, sectionId, academicSessionId]
    );
    return res.rows[0];
  });
}

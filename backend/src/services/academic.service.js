import { withTenantTransaction } from '../config/db.js';

export async function listDepartments({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT id, institution_id, program_name, name, code, created_at
       FROM departments
       ORDER BY program_name ASC, name ASC`
    );
    return res.rows;
  });
}

export async function createDepartment({ tenantId, role, programName = 'B.Tech', name, code }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO departments (institution_id, program_name, name, code)
       VALUES ($1, $2, $3, $4)
       RETURNING id, institution_id, program_name, name, code, created_at`,
      [tenantId, programName, name, code.toUpperCase()]
    );
    return res.rows[0];
  });
}

export async function listCourses({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT c.id, c.institution_id, c.department_id, c.name, c.code, c.duration_years,
              d.name AS department_name, d.code AS department_code, d.program_name
       FROM courses c
       JOIN departments d ON d.id = c.department_id
       ORDER BY d.program_name ASC, c.name ASC`
    );
    return res.rows;
  });
}

export async function createCourse({ tenantId, role, departmentId, name, code, durationYears }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO courses (institution_id, department_id, name, code, duration_years)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, institution_id, department_id, name, code, duration_years`,
      [tenantId, departmentId, name, code.toUpperCase(), durationYears]
    );
    return res.rows[0];
  });
}

export async function listSessions({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT id, institution_id, name, start_date, end_date, is_current
       FROM academic_sessions
       ORDER BY start_date DESC`
    );
    return res.rows;
  });
}

export async function createSession({ tenantId, role, name, startDate, endDate, isCurrent }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    if (isCurrent) {
      await client.query(
        'UPDATE academic_sessions SET is_current = FALSE WHERE institution_id = $1',
        [tenantId]
      );
    }
    const res = await client.query(
      `INSERT INTO academic_sessions (institution_id, name, start_date, end_date, is_current)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, institution_id, name, start_date, end_date, is_current`,
      [tenantId, name, startDate, endDate, isCurrent]
    );
    return res.rows[0];
  });
}

export async function listSubjects({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT s.id, s.institution_id, s.course_id, s.name, s.code, s.credits,
              c.name AS course_name
       FROM subjects s
       JOIN courses c ON c.id = s.course_id
       ORDER BY s.name ASC`
    );
    return res.rows;
  });
}

export async function createSubject({ tenantId, role, courseId, name, code, credits }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO subjects (institution_id, course_id, name, code, credits)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, institution_id, course_id, name, code, credits`,
      [tenantId, courseId, name, code.toUpperCase(), credits]
    );
    return res.rows[0];
  });
}

export async function listClassesAndSections({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT sec.id AS section_id, sec.name AS section_name,
              cls.id AS class_id, cls.name AS class_name, cls.semester_or_year,
              c.id AS course_id, c.name AS course_name, c.code AS course_code,
              d.program_name, d.code AS department_code, d.name AS department_name
       FROM sections sec
       JOIN classes cls ON cls.id = sec.class_id
       JOIN courses c ON c.id = cls.course_id
       JOIN departments d ON d.id = c.department_id
       ORDER BY d.program_name ASC, d.code ASC, cls.semester_or_year ASC, sec.name ASC`
    );
    return res.rows;
  });
}

export async function createClassSection({
  tenantId,
  role,
  courseId,
  className,
  semesterOrYear,
  sectionName,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const clsRes = await client.query(
      `INSERT INTO classes (institution_id, course_id, name, semester_or_year)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (institution_id, course_id, name)
       DO UPDATE SET semester_or_year = EXCLUDED.semester_or_year
       RETURNING id`,
      [tenantId, courseId, className, semesterOrYear]
    );

    const secRes = await client.query(
      `INSERT INTO sections (institution_id, class_id, name)
       VALUES ($1, $2, $3)
       RETURNING id, class_id, name`,
      [tenantId, clsRes.rows[0].id, sectionName]
    );
    return secRes.rows[0];
  });
}

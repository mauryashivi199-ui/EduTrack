import { withTenantTransaction } from '../config/db.js';

export async function listDepartments({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT id, institution_id, name, code, created_at
       FROM departments
       ORDER BY name ASC`
    );
    return res.rows;
  });
}

export async function createDepartment({ tenantId, role, name, code }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO departments (institution_id, name, code)
       VALUES ($1, $2, $3)
       RETURNING id, institution_id, name, code, created_at`,
      [tenantId, name, code.toUpperCase()]
    );
    return res.rows[0];
  });
}

export async function listCourses({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT c.id, c.institution_id, c.department_id, c.name, c.code, c.duration_years,
              d.name AS department_name
       FROM courses c
       JOIN departments d ON d.id = c.department_id
       ORDER BY c.name ASC`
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

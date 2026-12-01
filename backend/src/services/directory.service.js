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
      `SELECT st.id, st.institution_id, st.enrollment_number, st.admission_date,
              u.id AS user_id, u.name, u.email, u.status,
              d.id AS department_id, d.name AS department_name
       FROM students st
       JOIN users u ON u.id = st.user_id
       LEFT JOIN departments d ON d.id = st.department_id
       ORDER BY st.created_at DESC`
    );
    return res.rows;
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
        `INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
         VALUES ($1, $2, $3, $4)
         RETURNING id, institution_id, user_id, department_id, enrollment_number, admission_date, created_at`,
        [tenantId, user.id, departmentId, enrollmentNumber]
      );
      return res.rows[0];
    },
  });
}

export async function listFaculty({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT f.id, f.institution_id, f.employee_code, f.designation,
              u.id AS user_id, u.name, u.email, u.status,
              d.id AS department_id, d.name AS department_name
       FROM faculty f
       JOIN users u ON u.id = f.user_id
       LEFT JOIN departments d ON d.id = f.department_id
       ORDER BY f.created_at DESC`
    );
    return res.rows;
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

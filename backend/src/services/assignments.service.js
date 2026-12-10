import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listAssignments({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT a.id, a.title, a.description, a.due_at, a.created_at,
              sub.name AS subject_name, sec.name AS section_name, u.name AS faculty_name
       FROM assignments a
       JOIN subjects sub ON sub.id = a.subject_id
       JOIN sections sec ON sec.id = a.section_id
       JOIN faculty f ON f.id = a.faculty_id
       JOIN users u ON u.id = f.user_id
       ORDER BY a.due_at ASC`
    );
    return res.rows;
  });
}

export async function createAssignment({
  tenantId,
  role,
  actorUserId,
  subjectId,
  sectionId,
  title,
  description = null,
  dueAt,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const facRes = await client.query(
      'SELECT id FROM faculty WHERE user_id = $1 AND institution_id = $2',
      [actorUserId, tenantId]
    );
    if (facRes.rowCount === 0) {
      throw new AppError(403, 'Faculty profile not found for this account');
    }

    const res = await client.query(
      `INSERT INTO assignments (institution_id, faculty_id, subject_id, section_id, title, description, due_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, institution_id, faculty_id, subject_id, section_id, title, description, due_at, created_at`,
      [tenantId, facRes.rows[0].id, subjectId, sectionId, title, description, dueAt]
    );
    return res.rows[0];
  });
}

export async function submitAssignment({
  tenantId,
  role,
  actorUserId,
  assignmentId,
  submissionS3Key = null,
  remarks = null,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const stuRes = await client.query(
      'SELECT id FROM students WHERE user_id = $1 AND institution_id = $2',
      [actorUserId, tenantId]
    );
    if (stuRes.rowCount === 0) {
      throw new AppError(403, 'Student profile not found for this account');
    }

    const res = await client.query(
      `INSERT INTO submissions (institution_id, assignment_id, student_id, submission_s3_key, remarks)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (institution_id, assignment_id, student_id)
       DO UPDATE SET submission_s3_key = EXCLUDED.submission_s3_key, remarks = EXCLUDED.remarks, submitted_at = NOW()
       RETURNING id, assignment_id, student_id, submission_s3_key, remarks, score, submitted_at`,
      [tenantId, assignmentId, stuRes.rows[0].id, submissionS3Key, remarks]
    );
    return res.rows[0];
  });
}

export async function listSubmissions({ tenantId, role, assignmentId = null, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const conditions = [];
    const params = [];

    if (assignmentId) {
      params.push(assignmentId);
      conditions.push(`s.assignment_id = $${params.length}`);
    }
    if (role === 'student') {
      params.push(userId);
      conditions.push(`st.user_id = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await client.query(
      `SELECT s.id, s.assignment_id, a.title AS assignment_title, s.student_id,
              st.enrollment_number, u.name AS student_name,
              s.submission_s3_key, s.remarks, s.score, s.submitted_at
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN students st ON st.id = s.student_id
       JOIN users u ON u.id = st.user_id
       ${whereClause}
       ORDER BY s.submitted_at DESC`,
      params
    );
    return res.rows;
  });
}

export async function gradeSubmission({ tenantId, role, submissionId, score, remarks = null }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `UPDATE submissions
       SET score = $1,
           remarks = COALESCE($2, remarks)
       WHERE id = $3
       RETURNING id, assignment_id, student_id, score, remarks, submitted_at`,
      [score, remarks, submissionId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Submission not found');
    }
    return res.rows[0];
  });
}

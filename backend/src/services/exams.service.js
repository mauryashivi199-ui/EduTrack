import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listExams({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const filter = role === 'student' ? 'WHERE e.is_published = TRUE' : '';
    const res = await client.query(
      `SELECT e.id, e.institution_id, e.academic_session_id, e.name, e.exam_type,
              e.start_date, e.end_date, e.is_published, s.name AS session_name
       FROM exams e
       JOIN academic_sessions s ON s.id = e.academic_session_id
       ${filter}
       ORDER BY e.start_date DESC NULLS LAST`
    );
    return res.rows;
  });
}

export async function createExam({ tenantId, role, academicSessionId, name, examType, startDate, endDate }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published`,
      [tenantId, academicSessionId, name, examType, startDate || null, endDate || null]
    );
    return res.rows[0];
  });
}

export async function publishExam({ tenantId, role, examId, isPublished, actorUserId, ipAddress }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `UPDATE exams SET is_published = $1 WHERE id = $2
       RETURNING id, name, is_published`,
      [isPublished, examId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Exam not found');
    }

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'exam.publish_toggled', 'exam', $3, $4, $5)`,
      [tenantId, actorUserId, examId, { isPublished }, ipAddress]
    );
    return res.rows[0];
  });
}

export async function upsertExamResults({ tenantId, role, examId, results, actorUserId, ipAddress }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    for (const row of results) {
      await client.query(
        `INSERT INTO exam_results (institution_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (institution_id, exam_id, student_id, subject_id)
         DO UPDATE SET marks_obtained = EXCLUDED.marks_obtained, max_marks = EXCLUDED.max_marks, grade = EXCLUDED.grade`,
        [tenantId, examId, row.studentId, row.subjectId, row.marksObtained, row.maxMarks, row.grade || null]
      );
    }

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'exam_results.upserted', 'exam', $3, $4, $5)`,
      [tenantId, actorUserId, examId, { count: results.length }, ipAddress]
    );

    return { examId, updatedCount: results.length };
  });
}

export async function listExamResults({ tenantId, role, userId, examId = null }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const conditions = [];
    const params = [];

    if (examId) {
      params.push(examId);
      conditions.push(`er.exam_id = $${params.length}`);
    }
    if (role === 'student') {
      params.push(userId);
      conditions.push(`st.user_id = $${params.length} AND e.is_published = TRUE`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await client.query(
      `SELECT er.id, er.exam_id, e.name AS exam_name, er.student_id, st.enrollment_number,
              u.name AS student_name, er.subject_id, sub.name AS subject_name,
              er.marks_obtained, er.max_marks, er.grade
       FROM exam_results er
       JOIN exams e ON e.id = er.exam_id
       JOIN students st ON st.id = er.student_id
       JOIN users u ON u.id = st.user_id
       JOIN subjects sub ON sub.id = er.subject_id
       ${whereClause}
       ORDER BY e.start_date DESC NULLS LAST, sub.name ASC`,
      params
    );
    return res.rows;
  });
}

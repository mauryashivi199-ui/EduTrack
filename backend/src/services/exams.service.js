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
      `SELECT er.id, er.exam_id, e.name AS exam_name, e.exam_type, er.student_id, st.enrollment_number,
              u.name AS student_name, er.subject_id, sub.name AS subject_name, sub.code AS subject_code,
              er.marks_obtained, er.max_marks, er.grade
       FROM exam_results er
       JOIN exams e ON e.id = er.exam_id
       JOIN students st ON st.id = er.student_id
       JOIN users u ON u.id = st.user_id
       JOIN subjects sub ON sub.id = er.subject_id
       ${whereClause}
       ORDER BY e.start_date ASC NULLS LAST, sub.code ASC`,
      params
    );
    return res.rows;
  });
}

export async function getOneViewByRollNumber({ tenantId, role, userId, rollNumber }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const stuQuery = rollNumber
      ? `SELECT st.id, st.user_id, st.enrollment_number, st.admission_date, st.photo_url,
                u.name, u.email, d.program_name, d.name AS department_name, d.code AS department_code,
                COALESCE((SELECT c.duration_years FROM courses c WHERE c.department_id = d.id LIMIT 1), 4) AS duration_years
         FROM students st
         JOIN users u ON u.id = st.user_id
         LEFT JOIN departments d ON d.id = st.department_id
         WHERE LOWER(st.enrollment_number) = LOWER($1)`
      : `SELECT st.id, st.user_id, st.enrollment_number, st.admission_date, st.photo_url,
                u.name, u.email, d.program_name, d.name AS department_name, d.code AS department_code,
                COALESCE((SELECT c.duration_years FROM courses c WHERE c.department_id = d.id LIMIT 1), 4) AS duration_years
         FROM students st
         JOIN users u ON u.id = st.user_id
         LEFT JOIN departments d ON d.id = st.department_id
         WHERE st.user_id = $1`;

    const stuRes = await client.query(stuQuery, [rollNumber || userId]);
    if (stuRes.rowCount === 0) {
      throw new AppError(404, 'No student found with that Roll / Enrollment Number');
    }
    const student = stuRes.rows[0];
    if (role === 'student' && student.user_id !== userId) {
      throw new AppError(403, 'Students can only view their own OneView result record');
    }

    const resQuery = await client.query(
      `SELECT e.id AS exam_id, e.name AS exam_name, e.exam_type, e.start_date,
              sub.code AS subject_code, sub.name AS subject_name, sub.credits,
              er.marks_obtained, er.max_marks, er.grade
       FROM exam_results er
       JOIN exams e ON e.id = er.exam_id
       JOIN subjects sub ON sub.id = er.subject_id
       WHERE er.student_id = $1 AND e.is_published = TRUE
       ORDER BY e.start_date ASC NULLS LAST, sub.code ASC`,
      [student.id]
    );

    const grouped = new Map();
    for (const row of resQuery.rows) {
      if (!grouped.has(row.exam_id)) {
        grouped.set(row.exam_id, {
          examId: row.exam_id,
          examName: row.exam_name,
          examType: row.exam_type,
          subjects: [],
          totalObtained: 0,
          totalMax: 0,
        });
      }
      const sem = grouped.get(row.exam_id);
      sem.subjects.push(row);
      sem.totalObtained += Number(row.marks_obtained);
      sem.totalMax += Number(row.max_marks);
    }

    const semesters = Array.from(grouped.values()).map((sem) => {
      const pct = sem.totalMax > 0 ? (sem.totalObtained / sem.totalMax) * 100 : 0;
      const sgpa = Number((pct / 10).toFixed(2));
      return {
        ...sem,
        percentage: Number(pct.toFixed(1)),
        sgpa,
        resultStatus: pct >= 40 ? 'PASS' : 'CARRY OVER',
      };
    });

    const cgpa = semesters.length
      ? Number((semesters.reduce((acc, s) => acc + s.sgpa, 0) / semesters.length).toFixed(2))
      : 0;
    const admYear = new Date(student.admission_date).getFullYear();

    return {
      student: {
        ...student,
        admission_year: admYear,
        expected_passout_year: admYear + Number(student.duration_years || 4),
      },
      cgpa,
      semesters,
    };
  });
}

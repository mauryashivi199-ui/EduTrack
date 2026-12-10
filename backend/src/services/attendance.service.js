import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function markAttendanceSession({
  tenantId,
  role,
  actorUserId,
  subjectId,
  sectionId,
  sessionDate,
  topic = null,
  records,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const facultyRes = await client.query(
      'SELECT id FROM faculty WHERE user_id = $1 AND institution_id = $2',
      [actorUserId, tenantId]
    );

    if (facultyRes.rowCount === 0) {
      throw new AppError(403, 'Faculty profile not found for this account');
    }

    const sessionRes = await client.query(
      `INSERT INTO attendance_sessions
        (institution_id, faculty_id, subject_id, section_id, session_date, topic)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (institution_id, subject_id, section_id, session_date)
       DO UPDATE SET topic = EXCLUDED.topic
       RETURNING id, institution_id, faculty_id, subject_id, section_id, session_date, topic`,
      [tenantId, facultyRes.rows[0].id, subjectId, sectionId, sessionDate, topic]
    );
    const session = sessionRes.rows[0];

    for (const item of records) {
      await client.query(
        `INSERT INTO attendance_records (institution_id, attendance_session_id, student_id, status)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (institution_id, attendance_session_id, student_id)
         DO UPDATE SET status = EXCLUDED.status, marked_at = NOW()`,
        [tenantId, session.id, item.studentId, item.status]
      );
    }

    return { session, markedCount: records.length };
  });
}

export async function getAttendanceSummary({ tenantId, role, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    if (role === 'student') {
      const res = await client.query(
        `SELECT COUNT(*)::int AS total_sessions,
                COUNT(*) FILTER (WHERE ar.status IN ('present', 'late', 'excused'))::int AS attended_sessions
         FROM attendance_records ar
         JOIN students st ON st.id = ar.student_id
         WHERE st.user_id = $1`,
        [userId]
      );
      const row = res.rows[0];
      const percentage =
        row.total_sessions > 0
          ? Number(((row.attended_sessions / row.total_sessions) * 100).toFixed(1))
          : 0;
      return { ...row, percentage };
    }

    const res = await client.query(
      `SELECT st.id AS student_id, st.enrollment_number, u.name AS student_name,
              COUNT(ar.id)::int AS total_sessions,
              COUNT(ar.id) FILTER (WHERE ar.status IN ('present', 'late', 'excused'))::int AS attended_sessions
       FROM students st
       JOIN users u ON u.id = st.user_id
       LEFT JOIN attendance_records ar ON ar.student_id = st.id
       GROUP BY st.id, st.enrollment_number, u.name
       ORDER BY u.name ASC`
    );

    return res.rows.map((row) => ({
      ...row,
      percentage:
        row.total_sessions > 0
          ? Number(((row.attended_sessions / row.total_sessions) * 100).toFixed(1))
          : 0,
    }));
  });
}

export async function getAnalyticsOverview({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const [
      studentsRes,
      facultyRes,
      departmentsRes,
      attendanceRes,
      deptBreakdownRes,
      deptAttendanceRes,
      subjectPerfRes,
    ] = await Promise.all([
      client.query('SELECT COUNT(*)::int AS count FROM students'),
      client.query('SELECT COUNT(*)::int AS count FROM faculty'),
      client.query('SELECT COUNT(*)::int AS count FROM departments'),
      client.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status IN ('present', 'late', 'excused'))::int AS present
         FROM attendance_records`
      ),
      client.query(
        `SELECT d.code, d.name, COUNT(st.id)::int AS student_count
         FROM departments d
         LEFT JOIN students st ON st.department_id = d.id
         GROUP BY d.id, d.code, d.name
         ORDER BY student_count DESC, d.code ASC`
      ),
      client.query(
        `SELECT d.code, d.name,
                COUNT(ar.id)::int AS total,
                COUNT(ar.id) FILTER (WHERE ar.status IN ('present', 'late', 'excused'))::int AS present
         FROM departments d
         LEFT JOIN students st ON st.department_id = d.id
         LEFT JOIN attendance_records ar ON ar.student_id = st.id
         GROUP BY d.id, d.code, d.name
         HAVING COUNT(ar.id) > 0
         ORDER BY d.code ASC`
      ),
      client.query(
        `SELECT sub.code, sub.name,
                ROUND(AVG((er.marks_obtained / NULLIF(er.max_marks, 0)) * 100), 1)::float AS avg_pct,
                COUNT(er.id)::int AS evaluated_count
         FROM exam_results er
         JOIN subjects sub ON sub.id = er.subject_id
         GROUP BY sub.id, sub.code, sub.name
         ORDER BY avg_pct DESC`
      ),
    ]);

    let institutionsCount = 1;
    if (role === 'super_admin' && !tenantId) {
      const instRes = await client.query('SELECT COUNT(*)::int AS count FROM institutions');
      institutionsCount = instRes.rows[0].count;
    }

    const att = attendanceRes.rows[0];
    const averageAttendancePct =
      att.total > 0 ? Number(((att.present / att.total) * 100).toFixed(1)) : 0;

    return {
      institutionsCount,
      studentsCount: studentsRes.rows[0].count,
      facultyCount: facultyRes.rows[0].count,
      departmentsCount: departmentsRes.rows[0].count,
      averageAttendancePct,
      departmentBreakdown: deptBreakdownRes.rows,
      departmentAttendance: deptAttendanceRes.rows.map((d) => ({
        code: d.code,
        name: d.name,
        percentage: d.total > 0 ? Number(((d.present / d.total) * 100).toFixed(1)) : 0,
      })),
      subjectPerformance: subjectPerfRes.rows,
    };
  });
}

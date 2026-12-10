import { withTenantTransaction } from '../config/db.js';

export async function listTimetableEntries({ tenantId, role, sectionId = null }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const params = [];
    let filter = '';
    if (sectionId) {
      params.push(sectionId);
      filter = 'WHERE t.section_id = $1';
    }

    const res = await client.query(
      `SELECT te.id, te.day_of_week, te.start_time, te.end_time, te.room_number,
              sub.name AS subject_name, sub.code AS subject_code, sub.credits,
              u.name AS faculty_name, f.employee_code,
              sec.id AS section_id, sec.name AS section_name,
              cls.name AS class_name, d.program_name, d.code AS department_code,
              sess.name AS session_name
       FROM timetable_entries te
       JOIN timetables t ON t.id = te.timetable_id
       JOIN academic_sessions sess ON sess.id = t.academic_session_id
       JOIN sections sec ON sec.id = t.section_id
       JOIN classes cls ON cls.id = sec.class_id
       JOIN courses c ON c.id = cls.course_id
       JOIN departments d ON d.id = c.department_id
       JOIN subjects sub ON sub.id = te.subject_id
       JOIN faculty f ON f.id = te.faculty_id
       JOIN users u ON u.id = f.user_id
       ${filter}
       ORDER BY d.program_name ASC, sec.name ASC, te.day_of_week ASC, te.start_time ASC`,
      params
    );
    return res.rows;
  });
}

export async function upsertTimetableEntry({
  tenantId,
  role,
  academicSessionId,
  sectionId,
  effectiveFrom,
  dayOfWeek,
  startTime,
  endTime,
  subjectId,
  facultyId,
  roomNumber = null,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const ttRes = await client.query(
      `INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (institution_id, academic_session_id, section_id)
       DO UPDATE SET effective_from = EXCLUDED.effective_from
       RETURNING id`,
      [tenantId, academicSessionId, sectionId, effectiveFrom]
    );

    const entryRes = await client.query(
      `INSERT INTO timetable_entries
        (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number`,
      [tenantId, ttRes.rows[0].id, dayOfWeek, startTime, endTime, subjectId, facultyId, roomNumber]
    );
    return entryRes.rows[0];
  });
}

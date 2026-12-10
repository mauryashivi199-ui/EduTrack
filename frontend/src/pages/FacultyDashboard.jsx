import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpenCheck,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  GraduationCap,
  IdCard,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import ClassTimetableMatrix from '../components/ClassTimetableMatrix.jsx';
import PersonIdCardModal from '../components/PersonIdCardModal.jsx';
import { HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getAvatarDataUrl } from '../utils/avatar.js';

export default function FacultyDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedPersonRole, setSelectedPersonRole] = useState('STUDENT');
  const [profile, setProfile] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [exams, setExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [scoreInputs, setScoreInputs] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [markForm, setMarkForm] = useState({
    subjectId: '',
    sectionId: '',
    sessionDate: new Date().toISOString().slice(0, 10),
    topic: '',
  });
  const [statuses, setStatuses] = useState({});
  const [marksForm, setMarksForm] = useState({
    examId: '',
    subjectId: '',
    studentId: '',
    marksObtained: 42,
    maxMarks: 50,
    grade: 'A',
  });
  const [assignForm, setAssignForm] = useState({
    subjectId: '',
    sectionId: '',
    title: '',
    description: '',
    dueAt: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 16),
  });
  const [noticeForm, setNoticeForm] = useState({ title: '', message: '' });

  const loadData = async () => {
    try {
      const [meRes, stuRes, attRes, subRes, secRes, ttRes, exRes, assignRes, submissRes, notifRes] =
        await Promise.all([
          apiRequest('/faculty/me', { token: accessToken }),
          apiRequest('/students', { token: accessToken }),
          apiRequest('/attendance/summary', { token: accessToken }),
          apiRequest('/academic/subjects', { token: accessToken }),
          apiRequest('/academic/sections', { token: accessToken }),
          apiRequest('/timetable', { token: accessToken }),
          apiRequest('/exams', { token: accessToken }),
          apiRequest('/assignments', { token: accessToken }),
          apiRequest('/assignments/submissions', { token: accessToken }),
          apiRequest('/notifications', { token: accessToken }),
        ]);

      setProfile(meRes.faculty || null);
      setAllocations(meRes.allocations || []);
      setStudents(stuRes.students || []);

      const rows = Array.isArray(attRes.summary) ? attRes.summary : [];
      setSummary(rows);
      setSubjects(subRes.subjects || []);
      setSections(secRes.sections || []);
      setTimetable(ttRes.entries || []);
      setExams(exRes.exams || []);
      setAssignments(assignRes.assignments || []);
      setSubmissions(submissRes.submissions || []);
      setNotifications(notifRes.notifications || []);

      const firstSubj = subRes.subjects?.[0]?.id || '';
      const firstSec = secRes.sections?.[0]?.section_id || '';
      const firstExam = exRes.exams?.[0]?.id || '';
      const firstStu = rows?.[0]?.student_id || '';

      setMarkForm((p) => ({
        ...p,
        subjectId: p.subjectId || firstSubj,
        sectionId: p.sectionId || firstSec,
      }));
      setAssignForm((p) => ({
        ...p,
        subjectId: p.subjectId || firstSubj,
        sectionId: p.sectionId || firstSec,
      }));
      setMarksForm((p) => ({
        ...p,
        examId: p.examId || firstExam,
        subjectId: p.subjectId || firstSubj,
        studentId: p.studentId || firstStu,
      }));

      const initialStatuses = {};
      rows.forEach((r) => {
        initialStatuses[r.student_id] = 'present';
      });
      setStatuses(initialStatuses);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [accessToken]);

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const records = summary.map((r) => ({
        studentId: r.student_id,
        status: statuses[r.student_id] || 'present',
      }));
      await apiRequest('/attendance/sessions', {
        method: 'POST',
        token: accessToken,
        body: { ...markForm, records },
      });
      setSuccessMsg(`Attendance saved for ${records.length} students!`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveMarks = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(`/exams/${marksForm.examId}/results`, {
        method: 'POST',
        token: accessToken,
        body: {
          results: [
            {
              studentId: marksForm.studentId,
              subjectId: marksForm.subjectId,
              marksObtained: Number(marksForm.marksObtained),
              maxMarks: Number(marksForm.maxMarks),
              grade: marksForm.grade,
            },
          ],
        },
      });
      setSuccessMsg('Exam marks recorded successfully!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/assignments', {
        method: 'POST',
        token: accessToken,
        body: {
          ...assignForm,
          dueAt: new Date(assignForm.dueAt).toISOString(),
        },
      });
      setAssignForm((p) => ({ ...p, title: '', description: '' }));
      setSuccessMsg('Assignment published to students!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGradeSubmission = async (submissionId) => {
    const score = Number(scoreInputs[submissionId] ?? 18);
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(`/assignments/submissions/${submissionId}/grade`, {
        method: 'PATCH',
        token: accessToken,
        body: { score },
      });
      setSuccessMsg('Submission graded!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePostNotice = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/notifications', {
        method: 'POST',
        token: accessToken,
        body: noticeForm,
      });
      setNoticeForm({ title: '', message: '' });
      setSuccessMsg('Class announcement published!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const studentById = new Map(students.map((s) => [s.id, s]));
  const avgPct = summary.length
    ? Number((summary.reduce((acc, s) => acc + s.percentage, 0) / summary.length).toFixed(1))
    : 0;

  const chartItems = summary.map((row) => ({
    label: `${row.student_name} (${row.enrollment_number})`,
    value: row.percentage,
    color: row.percentage < 75 ? '#ef4444' : 'linear-gradient(90deg, #4f46e5, #10b981)',
  }));

  return (
    <DashboardLayout
      title="Faculty Teaching Portal"
      subtitle="My classes, timetable, daily attendance, marks entry, and assignment grading"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName="M.G. Institute of Management & Technology, Banthara - Lucknow"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Student Roster & Attendance', icon: <ClipboardCheck size={16} /> },
        { id: 'mark', label: 'Mark Daily Attendance', icon: <CheckSquare size={16} /> },
        { id: 'timetable', label: 'Class Time Table', icon: <Calendar size={16} /> },
        { id: 'marks', label: 'Marks Entry', icon: <Award size={16} /> },
        { id: 'assignments', label: 'Assignments & Grading', icon: <BookOpenCheck size={16} /> },
        { id: 'profile', label: 'My Profile & ID Card', icon: <UserCheck size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>Class Students</span>
            <span className="stat-icon stat-icon--indigo"><GraduationCap size={18} /></span>
          </div>
          <strong>{summary.length}</strong>
          <small>Click any student for Photo ID</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Class Attendance Avg</span>
            <span className="stat-icon stat-icon--emerald"><ClipboardCheck size={18} /></span>
          </div>
          <strong>{avgPct}%</strong>
          <small>Across recorded lectures</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Assigned Subjects</span>
            <span className="stat-icon stat-icon--cyan"><UserCheck size={18} /></span>
          </div>
          <strong>{allocations.length}</strong>
          <small>{profile?.employee_code || 'Faculty'}</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Submissions</span>
            <span className="stat-icon stat-icon--amber"><BookOpenCheck size={18} /></span>
          </div>
          <strong>{submissions.length}</strong>
          <small>Across {assignments.length} assignments</small>
        </div>
      </div>

      {activeTab === 'attendance' && (
        <>
          <HorizontalBarChart
            title="Student Attendance Standing"
            subtitle="Strictly scoped to your institution · Red indicates below 75% AKTU rule"
            items={chartItems}
            valueSuffix="%"
          />

          <section className="panel">
            <div className="panel__header">
              <h2>Student Attendance Roster (Click Student for Photo ID)</h2>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Enrollment #</th>
                    <th>Attended / Total</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((row) => {
                    const fullStudent = studentById.get(row.student_id);
                    return (
                      <tr
                        key={row.student_id}
                        className="clickable-row"
                        onClick={() => {
                          if (fullStudent) {
                            setSelectedPerson(fullStudent);
                            setSelectedPersonRole('STUDENT');
                          }
                        }}
                      >
                        <td>
                          <div className="inst-cell">
                            <img
                              src={getAvatarDataUrl(row.student_name, fullStudent?.photo_url)}
                              alt={row.student_name}
                              className="avatar-thumb"
                            />
                            <strong>{row.student_name}</strong>
                          </div>
                        </td>
                        <td><code>{row.enrollment_number}</code></td>
                        <td>{row.attended_sessions} / {row.total_sessions}</td>
                        <td>
                          <span className={`pill ${row.percentage >= 75 ? 'pill--active' : 'pill--suspended'}`}>
                            {row.percentage}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'mark' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Mark Daily Attendance</h2>
              <p className="panel__sub">Record lecture attendance directly to PostgreSQL</p>
            </div>
          </div>
          <form onSubmit={handleMarkAttendance}>
            <div className="inline-form">
              <select
                required
                value={markForm.subjectId}
                onChange={(e) => setMarkForm((p) => ({ ...p, subjectId: e.target.value }))}
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>{sub.code} — {sub.name}</option>
                ))}
              </select>
              <select
                required
                value={markForm.sectionId}
                onChange={(e) => setMarkForm((p) => ({ ...p, sectionId: e.target.value }))}
              >
                {sections.map((sec) => (
                  <option key={sec.section_id} value={sec.section_id}>{sec.section_name}</option>
                ))}
              </select>
              <input
                type="date"
                required
                value={markForm.sessionDate}
                onChange={(e) => setMarkForm((p) => ({ ...p, sessionDate: e.target.value }))}
              />
              <input
                placeholder="Lecture Topic"
                value={markForm.topic}
                onChange={(e) => setMarkForm((p) => ({ ...p, topic: e.target.value }))}
              />
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Enrollment #</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((row) => (
                    <tr key={row.student_id}>
                      <td><strong>{row.student_name}</strong></td>
                      <td><code>{row.enrollment_number}</code></td>
                      <td className="actions-cell">
                        {['present', 'absent', 'late'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`filter-pill ${statuses[row.student_id] === st ? 'filter-pill--active' : ''}`}
                            onClick={() => setStatuses((p) => ({ ...p, [row.student_id]: st }))}
                          >
                            {st}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 14 }}>
              <button type="submit" className="btn btn--primary">Save Attendance Session</button>
            </div>
          </form>
        </section>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <ClassTimetableMatrix entries={timetable} sections={sections} />
        </section>
      )}

      {activeTab === 'marks' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Examination Marks Entry</h2>
              <p className="panel__sub">Enter or update student subject marks for scheduled exams</p>
            </div>
          </div>
          <form className="inline-form" onSubmit={handleSaveMarks}>
            <select
              required
              value={marksForm.examId}
              onChange={(e) => setMarksForm((p) => ({ ...p, examId: e.target.value }))}
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.name}</option>
              ))}
            </select>
            <select
              required
              value={marksForm.subjectId}
              onChange={(e) => setMarksForm((p) => ({ ...p, subjectId: e.target.value }))}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.code} — {sub.name}</option>
              ))}
            </select>
            <select
              required
              value={marksForm.studentId}
              onChange={(e) => setMarksForm((p) => ({ ...p, studentId: e.target.value }))}
            >
              {summary.map((st) => (
                <option key={st.student_id} value={st.student_id}>
                  {st.student_name} ({st.enrollment_number})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              max={100}
              value={marksForm.marksObtained}
              onChange={(e) => setMarksForm((p) => ({ ...p, marksObtained: e.target.value }))}
            />
            <input
              type="number"
              min={1}
              max={100}
              value={marksForm.maxMarks}
              onChange={(e) => setMarksForm((p) => ({ ...p, maxMarks: e.target.value }))}
            />
            <input
              placeholder="Grade"
              value={marksForm.grade}
              onChange={(e) => setMarksForm((p) => ({ ...p, grade: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Save Marks</button>
          </form>
        </section>
      )}

      {activeTab === 'assignments' && (
        <>
          <section className="panel">
            <div className="panel__header">
              <h2>Publish New Assignment</h2>
            </div>
            <form className="inline-form" onSubmit={handleCreateAssignment}>
              <select
                required
                value={assignForm.subjectId}
                onChange={(e) => setAssignForm((p) => ({ ...p, subjectId: e.target.value }))}
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>{sub.code} — {sub.name}</option>
                ))}
              </select>
              <select
                required
                value={assignForm.sectionId}
                onChange={(e) => setAssignForm((p) => ({ ...p, sectionId: e.target.value }))}
              >
                {sections.map((sec) => (
                  <option key={sec.section_id} value={sec.section_id}>{sec.section_name}</option>
                ))}
              </select>
              <input
                placeholder="Assignment Title"
                required
                value={assignForm.title}
                onChange={(e) => setAssignForm((p) => ({ ...p, title: e.target.value }))}
              />
              <input
                type="datetime-local"
                required
                value={assignForm.dueAt}
                onChange={(e) => setAssignForm((p) => ({ ...p, dueAt: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary">Publish Assignment</button>
            </form>
            <ul className="simple-list">
              {assignments.map((a) => (
                <li key={a.id}>
                  <strong>{a.title}</strong> ({a.subject_name} · {a.section_name}) — Due{' '}
                  {new Date(a.due_at).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Student Submissions &amp; Grading ({submissions.length})</h2>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Assignment</th>
                    <th>Remarks</th>
                    <th>Score</th>
                    <th>Grade Action</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id}>
                      <td><strong>{sub.student_name}</strong> ({sub.enrollment_number})</td>
                      <td>{sub.assignment_title}</td>
                      <td>{sub.remarks || '-'}</td>
                      <td>{sub.score !== null ? <strong>{sub.score}</strong> : 'Pending'}</td>
                      <td className="actions-cell">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          className="mini-input"
                          style={{ width: 76 }}
                          value={scoreInputs[sub.id] ?? sub.score ?? 18}
                          onChange={(e) =>
                            setScoreInputs((p) => ({ ...p, [sub.id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn--sm btn--primary"
                          onClick={() => handleGradeSubmission(sub.id)}
                        >
                          Save Score
                        </button>
                      </td>
                    </tr>
                  ))}
                  {submissions.length === 0 && (
                    <tr><td colSpan="5" className="empty-cell">No submissions received yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'profile' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Faculty Profile &amp; Assigned Subjects</h2>
            {profile && (
              <button
                type="button"
                className="btn btn--sm btn--primary"
                onClick={() => {
                  setSelectedPerson(profile);
                  setSelectedPersonRole('FACULTY');
                }}
              >
                <IdCard size={14} /> Open My Digital ID Card
              </button>
            )}
          </div>
          {profile && (
            <div className="profile-banner">
              <div className="inst-cell">
                <img
                  src={getAvatarDataUrl(profile.name, profile.photo_url)}
                  alt={profile.name}
                  className="avatar-thumb avatar-thumb--lg"
                />
                <div>
                  <strong>{profile.name}</strong>
                  <p>{profile.designation} · {profile.program_name} ({profile.department_name})</p>
                </div>
              </div>
              <div>
                <code>{profile.employee_code}</code>
                <p>{profile.email}</p>
              </div>
            </div>
          )}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Name</th>
                  <th>Class &amp; Section</th>
                  <th>Session</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((a) => (
                  <tr key={a.id}>
                    <td><code>{a.subject_code}</code></td>
                    <td><strong>{a.subject_name}</strong></td>
                    <td>{a.class_name} ({a.section_name})</td>
                    <td>{a.session_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Class Announcements</h2>
          </div>
          <form className="inline-form" onSubmit={handlePostNotice}>
            <input
              placeholder="Announcement Title"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm((p) => ({ ...p, title: e.target.value }))}
            />
            <input
              placeholder="Message to students..."
              required
              value={noticeForm.message}
              onChange={(e) => setNoticeForm((p) => ({ ...p, message: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Post Announcement</button>
          </form>
          <ul className="simple-list">
            {notifications.map((n) => (
              <li key={n.id}>
                <strong>{n.title}:</strong> {n.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      <PersonIdCardModal
        person={selectedPerson}
        roleLabel={selectedPersonRole}
        institutionSlug={institutionSlug || 'mgimt'}
        onClose={() => setSelectedPerson(null)}
      />
    </DashboardLayout>
  );
}

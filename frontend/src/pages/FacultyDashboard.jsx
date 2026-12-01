import { useEffect, useState } from 'react';
import { Bell, BookOpenCheck, CheckSquare, ClipboardCheck, GraduationCap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function FacultyDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [markForm, setMarkForm] = useState({
    subjectId: '',
    sectionId: '',
    sessionDate: new Date().toISOString().slice(0, 10),
    topic: '',
  });
  const [statuses, setStatuses] = useState({});
  const [assignForm, setAssignForm] = useState({
    subjectId: '',
    sectionId: '',
    title: '',
    description: '',
    dueAt: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 16),
  });

  const loadData = async () => {
    try {
      const [attRes, subRes, secRes, assignRes, notifRes] = await Promise.all([
        apiRequest('/attendance/summary', { token: accessToken }),
        apiRequest('/academic/subjects', { token: accessToken }),
        apiRequest('/academic/sections', { token: accessToken }),
        apiRequest('/assignments', { token: accessToken }),
        apiRequest('/notifications', { token: accessToken }),
      ]);
      const rows = Array.isArray(attRes.summary) ? attRes.summary : [];
      setSummary(rows);
      setSubjects(subRes.subjects || []);
      setSections(secRes.sections || []);
      setAssignments(assignRes.assignments || []);
      setNotifications(notifRes.notifications || []);

      if (subRes.subjects?.[0] && !markForm.subjectId) {
        setMarkForm((p) => ({ ...p, subjectId: subRes.subjects[0].id }));
        setAssignForm((p) => ({ ...p, subjectId: subRes.subjects[0].id }));
      }
      if (secRes.sections?.[0] && !markForm.sectionId) {
        setMarkForm((p) => ({ ...p, sectionId: secRes.sections[0].section_id }));
        setAssignForm((p) => ({ ...p, sectionId: secRes.sections[0].section_id }));
      }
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
      subtitle="Mark daily attendance, publish assignments, and monitor AKTU 75% compliance"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName="M.G. Institute of Management & Technology (MGIMT)"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Attendance Standing', icon: <ClipboardCheck size={16} /> },
        { id: 'mark', label: 'Mark Daily Attendance', icon: <CheckSquare size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>MGIMT Students</span>
            <span className="stat-icon stat-icon--indigo"><GraduationCap size={18} /></span>
          </div>
          <strong>{summary.length}</strong>
          <small>Tenant-isolated roster</small>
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
            <span>Active Assignments</span>
            <span className="stat-icon stat-icon--amber"><BookOpenCheck size={18} /></span>
          </div>
          <strong>{assignments.length}</strong>
          <small>Open for submissions</small>
        </div>
      </div>

      {activeTab === 'attendance' && (
        <>
          <HorizontalBarChart
            title="MGIMT Student Attendance Standing"
            subtitle="Strictly scoped to MGIMT via PostgreSQL RLS · Red indicates below 75%"
            items={chartItems}
            valueSuffix="%"
          />

          <section className="panel">
            <div className="panel__header">
              <h2>Student Attendance Roster</h2>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>AKTU Enrollment #</th>
                    <th>Attended / Total</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((row) => (
                    <tr key={row.student_id}>
                      <td><strong>{row.student_name}</strong></td>
                      <td><code>{row.enrollment_number}</code></td>
                      <td>{row.attended_sessions} / {row.total_sessions}</td>
                      <td>
                        <span className={`pill ${row.percentage >= 75 ? 'pill--active' : 'pill--suspended'}`}>
                          {row.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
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
                  <option key={sec.section_id} value={sec.section_id}>{sec.section_name} ({sec.class_name})</option>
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

      {activeTab === 'assignments' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Assignments</h2>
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
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Announcements</h2>
          </div>
          <ul className="simple-list">
            {notifications.map((n) => (
              <li key={n.id}>
                <strong>{n.title}:</strong> {n.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </DashboardLayout>
  );
}

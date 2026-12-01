import { useEffect, useState } from 'react';
import { Bell, BookOpenCheck, ClipboardCheck, GraduationCap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function FacultyDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/attendance/summary', { token: accessToken }),
      apiRequest('/assignments', { token: accessToken }),
      apiRequest('/notifications', { token: accessToken }),
    ])
      .then(([attRes, assignRes, notifRes]) => {
        setSummary(Array.isArray(attRes.summary) ? attRes.summary : []);
        setAssignments(assignRes.assignments || []);
        setNotifications(notifRes.notifications || []);
      })
      .catch((err) => setError(err.message));
  }, [accessToken]);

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
      subtitle="Attendance tracking, assignments, marks entry, and class notices"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName="MGIMT College, Lucknow"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Student Attendance', icon: <ClipboardCheck size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>Students in Class</span>
            <span className="stat-icon stat-icon--indigo"><GraduationCap size={18} /></span>
          </div>
          <strong>{summary.length}</strong>
          <small>Active CSE/IT roster</small>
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
            title="Student Attendance Standing"
            subtitle="Students below 75% AKTU threshold are highlighted in red"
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
                  {summary.length === 0 && (
                    <tr>
                      <td colSpan="4" className="empty-cell">No attendance records available yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'assignments' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Published Assignments</h2>
          </div>
          <ul className="simple-list">
            {assignments.map((a) => (
              <li key={a.id}>
                <strong>{a.title}</strong> ({a.subject_name} · {a.section_name}) — Due{' '}
                {new Date(a.due_at).toLocaleDateString()}
              </li>
            ))}
            {assignments.length === 0 && <li>No assignments created yet.</li>}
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
            {notifications.length === 0 && <li>No announcements yet.</li>}
          </ul>
        </section>
      )}
    </DashboardLayout>
  );
}

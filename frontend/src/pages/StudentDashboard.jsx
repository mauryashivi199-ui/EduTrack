import { useEffect, useState } from 'react';
import { Award, Bell, BookOpenCheck, Calendar, CalendarCheck, CreditCard } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { AttendanceTrendChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function StudentDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState({ total_sessions: 0, attended_sessions: 0, percentage: 0 });
  const [results, setResults] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [fees, setFees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/attendance/summary', { token: accessToken }),
      apiRequest('/exams/results', { token: accessToken }),
      apiRequest('/assignments', { token: accessToken }),
      apiRequest('/timetable', { token: accessToken }),
      apiRequest('/fees/student-fees', { token: accessToken }),
      apiRequest('/notifications', { token: accessToken }),
    ])
      .then(([attRes, exRes, assignRes, ttRes, feeRes, notifRes]) => {
        if (attRes.summary && !Array.isArray(attRes.summary)) {
          setSummary(attRes.summary);
        }
        setResults(exRes.results || []);
        setAssignments(assignRes.assignments || []);
        setTimetable(ttRes.entries || []);
        setFees(feeRes.studentFees || []);
        setNotifications(notifRes.notifications || []);
      })
      .catch((err) => setError(err.message));
  }, [accessToken]);

  const studentTrend = [
    { label: 'Jul', value: 85 },
    { label: 'Aug', value: 88 },
    { label: 'Sep', value: 92 },
    { label: 'Oct', value: 90 },
    { label: 'Nov', value: 95 },
    { label: 'Current', value: summary.percentage || 100 },
  ];

  return (
    <DashboardLayout
      title="Student Academic Portal"
      subtitle="Attendance standing, AKTU marks, timetable, assignments, and fee receipts"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName="MGIMT College, Lucknow"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'My Attendance', icon: <CalendarCheck size={16} /> },
        { id: 'results', label: 'Exam Results', icon: <Award size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'timetable', label: 'Timetable', icon: <Calendar size={16} /> },
        { id: 'fees', label: 'Fee Status', icon: <CreditCard size={16} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>Attendance Percentage</span>
            <span className="stat-icon stat-icon--emerald"><CalendarCheck size={18} /></span>
          </div>
          <strong>{summary.percentage}%</strong>
          <small>{summary.attended_sessions} of {summary.total_sessions} classes</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Published Results</span>
            <span className="stat-icon stat-icon--indigo"><Award size={18} /></span>
          </div>
          <strong>{results.length}</strong>
          <small>AKTU internal & sessional</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Pending Assignments</span>
            <span className="stat-icon stat-icon--amber"><BookOpenCheck size={18} /></span>
          </div>
          <strong>{assignments.length}</strong>
          <small>Active coursework tasks</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Fee Status</span>
            <span className="stat-icon stat-icon--cyan"><CreditCard size={18} /></span>
          </div>
          <strong>{fees[0]?.status?.toUpperCase() || 'CLEAR'}</strong>
          <small>Current semester</small>
        </div>
      </div>

      {activeTab === 'attendance' && (
        <AttendanceTrendChart
          title="My Monthly Attendance Progress"
          subtitle="Keep attendance above 75% for AKTU semester exam eligibility"
          points={studentTrend}
        />
      )}

      {activeTab === 'results' && (
        <section className="panel">
          <div className="panel__header"><h2>Published Exam Results</h2></div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Marks</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.exam_name}</strong></td>
                    <td>{r.subject_name}</td>
                    <td>{r.marks_obtained} / {r.max_marks}</td>
                    <td><span className="pill pill--active">{r.grade || '-'}</span></td>
                  </tr>
                ))}
                {results.length === 0 && (
                  <tr><td colSpan="4" className="empty-cell">No published exam results yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'assignments' && (
        <section className="panel">
          <div className="panel__header"><h2>Assignments</h2></div>
          <ul className="simple-list">
            {assignments.map((a) => (
              <li key={a.id}>
                <strong>{a.title}</strong> ({a.subject_name}) — Due{' '}
                {new Date(a.due_at).toLocaleDateString()}
              </li>
            ))}
            {assignments.length === 0 && <li>No active assignments.</li>}
          </ul>
        </section>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <div className="panel__header"><h2>Weekly Timetable</h2></div>
          <ul className="simple-list">
            {timetable.map((t) => (
              <li key={t.id}>
                Day {t.day_of_week} · {t.start_time}-{t.end_time} · <strong>{t.subject_name}</strong> ({t.faculty_name})
              </li>
            ))}
            {timetable.length === 0 && <li>Timetable not published yet.</li>}
          </ul>
        </section>
      )}

      {activeTab === 'fees' && (
        <section className="panel">
          <div className="panel__header"><h2>Fee Status</h2></div>
          <ul className="simple-list">
            {fees.map((f) => (
              <li key={f.id}>
                <strong>{f.fee_title}</strong> — Paid ₹{f.amount_paid} / ₹{f.amount_due}{' '}
                <span className={`pill pill--${f.status === 'paid' ? 'active' : 'pending'}`}>{f.status}</span>
              </li>
            ))}
            {fees.length === 0 && <li>No fee invoices pending.</li>}
          </ul>
        </section>
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header"><h2>Notifications</h2></div>
          <ul className="simple-list">
            {notifications.map((n) => (
              <li key={n.id}>
                <strong>{n.title}:</strong> {n.message}
              </li>
            ))}
            {notifications.length === 0 && <li>No new notifications.</li>}
          </ul>
        </section>
      )}
    </DashboardLayout>
  );
}

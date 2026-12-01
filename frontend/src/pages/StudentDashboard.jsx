import { useEffect, useState } from 'react';
import { Award, Bell, BookOpenCheck, Calendar, CalendarCheck, CreditCard } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { AttendanceTrendChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const DAY_NAMES = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

export default function StudentDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState({ total_sessions: 0, attended_sessions: 0, percentage: 0 });
  const [results, setResults] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [fees, setFees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [remarksMap, setRemarksMap] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    try {
      const [attRes, exRes, assignRes, subRes, ttRes, feeRes, notifRes] = await Promise.all([
        apiRequest('/attendance/summary', { token: accessToken }),
        apiRequest('/exams/results', { token: accessToken }),
        apiRequest('/assignments', { token: accessToken }),
        apiRequest('/assignments/submissions', { token: accessToken }),
        apiRequest('/timetable', { token: accessToken }),
        apiRequest('/fees/student-fees', { token: accessToken }),
        apiRequest('/notifications', { token: accessToken }),
      ]);
      if (attRes.summary && !Array.isArray(attRes.summary)) {
        setSummary(attRes.summary);
      }
      setResults(exRes.results || []);
      setAssignments(assignRes.assignments || []);
      setSubmissions(subRes.submissions || []);
      setTimetable(ttRes.entries || []);
      setFees(feeRes.studentFees || []);
      setNotifications(notifRes.notifications || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [accessToken]);

  const handleSubmitAssignment = async (assignmentId) => {
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(`/assignments/${assignmentId}/submissions`, {
        method: 'POST',
        token: accessToken,
        body: {
          remarks: remarksMap[assignmentId] || 'Submitted via EduTrack Student Portal',
        },
      });
      setSuccessMsg('Assignment submitted successfully!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const studentTrend = [
    { label: 'Jul', value: 85 },
    { label: 'Aug', value: 88 },
    { label: 'Sep', value: 92 },
    { label: 'Oct', value: 90 },
    { label: 'Nov', value: 95 },
    { label: 'Current', value: summary.percentage || 100 },
  ];

  const submittedIds = new Set(submissions.map((s) => s.assignment_id));

  return (
    <DashboardLayout
      title="Student Academic Portal"
      subtitle="Attendance standing, AKTU marks, weekly timetable, assignments, and fee receipts"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName="M.G. Institute of Management & Technology (MGIMT)"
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
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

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
          <small>AKTU internal &amp; sessional</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Assignments</span>
            <span className="stat-icon stat-icon--amber"><BookOpenCheck size={18} /></span>
          </div>
          <strong>{submissions.length} / {assignments.length}</strong>
          <small>Submitted tasks</small>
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
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'assignments' && (
        <section className="panel">
          <div className="panel__header"><h2>Course Assignments</h2></div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Subject</th>
                  <th>Due Date</th>
                  <th>Submission</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.title}</strong>
                      <div className="inst-cell__sub">{a.description}</div>
                    </td>
                    <td>{a.subject_name}</td>
                    <td>{new Date(a.due_at).toLocaleDateString()}</td>
                    <td>
                      {submittedIds.has(a.id) ? (
                        <span className="pill pill--active">Submitted</span>
                      ) : (
                        <div className="actions-cell">
                          <input
                            className="mini-input"
                            placeholder="Submission note / link..."
                            value={remarksMap[a.id] || ''}
                            onChange={(e) => setRemarksMap((p) => ({ ...p, [a.id]: e.target.value }))}
                          />
                          <button
                            type="button"
                            className="btn btn--sm btn--primary"
                            onClick={() => handleSubmitAssignment(a.id)}
                          >
                            Submit
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <div className="panel__header"><h2>Weekly Class Timetable</h2></div>
          <div className="timetable-grid">
            {[1, 2, 3, 4, 5, 6].map((day) => {
              const slots = timetable.filter((t) => t.day_of_week === day);
              return (
                <div key={day} className="timetable-day">
                  <h3>{DAY_NAMES[day]}</h3>
                  {slots.map((slot) => (
                    <div key={slot.id} className="timetable-slot">
                      <span className="slot-time">{slot.start_time} – {slot.end_time}</span>
                      <strong>{slot.subject_name}</strong>
                      <small>{slot.faculty_name} · {slot.room_number}</small>
                    </div>
                  ))}
                  {slots.length === 0 && <p className="empty-slot">No classes</p>}
                </div>
              );
            })}
          </div>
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
          </ul>
        </section>
      )}
    </DashboardLayout>
  );
}

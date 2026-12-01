import { useEffect, useState } from 'react';
import { Bell, BookOpenCheck, ClipboardCheck } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function FacultyDashboard() {
  const { accessToken } = useAuth();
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

  return (
    <DashboardLayout
      title="Faculty Portal"
      subtitle="Attendance tracking, assignments, marks entry, and announcements"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Student Attendance', icon: <ClipboardCheck size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}

      {activeTab === 'attendance' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Student Attendance Overview</h2>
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
                {summary.map((row) => (
                  <tr key={row.student_id}>
                    <td>{row.student_name}</td>
                    <td><code>{row.enrollment_number}</code></td>
                    <td>{row.attended_sessions} / {row.total_sessions}</td>
                    <td><strong>{row.percentage}%</strong></td>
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

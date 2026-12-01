import { useEffect, useState } from 'react';
import { ClipboardCheck, Users } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function FacultyDashboard() {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/attendance/summary', { token: accessToken })
      .then((res) => setSummary(Array.isArray(res.summary) ? res.summary : []))
      .catch((err) => setError(err.message));
  }, [accessToken]);

  return (
    <DashboardLayout
      title="Faculty Portal"
      subtitle="Attendance tracking, marks entry, and student performance"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Student Attendance', icon: <ClipboardCheck size={16} /> },
        { id: 'roster', label: 'Class Roster', icon: <Users size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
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
    </DashboardLayout>
  );
}

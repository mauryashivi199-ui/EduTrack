import { useEffect, useState } from 'react';
import { Award, CalendarCheck } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function StudentDashboard() {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [summary, setSummary] = useState({ total_sessions: 0, attended_sessions: 0, percentage: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/attendance/summary', { token: accessToken })
      .then((res) => {
        if (res.summary && !Array.isArray(res.summary)) {
          setSummary(res.summary);
        }
      })
      .catch((err) => setError(err.message));
  }, [accessToken]);

  return (
    <DashboardLayout
      title="Student Portal"
      subtitle="Track your attendance, marks, timetable, and fee status"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'My Attendance', icon: <CalendarCheck size={16} /> },
        { id: 'academics', label: 'Marks & Results', icon: <Award size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Attendance Percentage</span>
          <strong>{summary.percentage}%</strong>
        </div>
        <div className="stat-card">
          <span>Classes Attended</span>
          <strong>{summary.attended_sessions} / {summary.total_sessions}</strong>
        </div>
      </div>

      <section className="panel">
        <h2>Academic Feed</h2>
        <p className="subtitle">
          Your personal attendance, subject-wise marks, timetable, and assignment submissions stay
          isolated inside your institution workspace.
        </p>
      </section>
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { Building2, LayoutDashboard } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function SuperAdminDashboard() {
  const { accessToken } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('institutions');

  const loadData = async () => {
    try {
      const [instData, ovData] = await Promise.all([
        apiRequest('/institutions', { token: accessToken }),
        apiRequest('/analytics/overview', { token: accessToken }),
      ]);
      setInstitutions(instData.institutions || []);
      setOverview(ovData.overview || null);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      await apiRequest(`/institutions/${id}/status`, {
        method: 'PATCH',
        token: accessToken,
        body: { status },
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Super Admin Console"
      subtitle="Platform-wide multi-tenant governance, approvals, and metrics"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'institutions', label: 'Institutions', icon: <Building2 size={16} /> },
        { id: 'overview', label: 'Platform Health', icon: <LayoutDashboard size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Institutions</span>
          <strong>{overview?.institutionsCount ?? institutions.length}</strong>
        </div>
        <div className="stat-card">
          <span>Total Students</span>
          <strong>{overview?.studentsCount ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>Total Faculty</span>
          <strong>{overview?.facultyCount ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>Platform Attendance</span>
          <strong>{overview?.averageAttendancePct ?? 0}%</strong>
        </div>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2>Registered Institutions</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Institution</th>
                <th>Slug</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {institutions.map((inst) => (
                <tr key={inst.id}>
                  <td>{inst.name}</td>
                  <td><code>{inst.slug}</code></td>
                  <td>{inst.plan_code || 'starter'}</td>
                  <td>
                    <span className={`pill pill--${inst.status}`}>{inst.status}</span>
                  </td>
                  <td className="actions-cell">
                    {inst.status !== 'active' && (
                      <button
                        type="button"
                        className="btn btn--sm btn--primary"
                        onClick={() => handleStatusChange(inst.id, 'active')}
                      >
                        Approve / Activate
                      </button>
                    )}
                    {inst.status === 'active' && (
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => handleStatusChange(inst.id, 'suspended')}
                      >
                        Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {institutions.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-cell">No institutions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}

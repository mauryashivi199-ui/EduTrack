import { useEffect, useState } from 'react';
import { Building2, ExternalLink, GraduationCap, LayoutDashboard, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout.jsx';
import InstitutionCrest from '../components/InstitutionCrest.jsx';
import { AttendanceTrendChart, HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getInstitutionMeta } from '../data/aktuInstitutions.js';

const MONTHLY_ATTENDANCE = [
  { label: 'Jul', value: 78 },
  { label: 'Aug', value: 82 },
  { label: 'Sep', value: 85 },
  { label: 'Oct', value: 84 },
  { label: 'Nov', value: 88 },
  { label: 'Dec', value: 89 },
];

export default function SuperAdminDashboard() {
  const { accessToken, setInspectInstitution } = useAuth();
  const navigate = useNavigate();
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

  const handleInspect = (inst) => {
    setInspectInstitution(inst);
    navigate('/admin');
  };

  const activeCount = institutions.filter((i) => i.status === 'active').length;
  const chartItems = institutions.map((inst) => {
    const meta = getInstitutionMeta(inst.slug, inst.name);
    return {
      label: `${meta.shortName} (${meta.aktuCode})`,
      value: inst.student_count ?? 0,
      color: `linear-gradient(90deg, ${meta.accent}, ${meta.secondary})`,
    };
  });

  return (
    <DashboardLayout
      title="Super Admin Console"
      subtitle="AKTU Lucknow Multi-Tenant Governance, Approvals & Platform Analytics"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'institutions', label: 'AKTU Colleges', icon: <Building2 size={16} /> },
        { id: 'overview', label: 'Platform Health', icon: <LayoutDashboard size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>AKTU Colleges</span>
            <span className="stat-icon stat-icon--indigo"><Building2 size={18} /></span>
          </div>
          <strong>{overview?.institutionsCount ?? institutions.length}</strong>
          <small>{activeCount} active on cloud</small>
        </div>

        <div className="stat-card">
          <div className="stat-card__top">
            <span>Total Students</span>
            <span className="stat-icon stat-icon--cyan"><GraduationCap size={18} /></span>
          </div>
          <strong>{overview?.studentsCount ?? 0}</strong>
          <small>Isolated via PostgreSQL RLS</small>
        </div>

        <div className="stat-card">
          <div className="stat-card__top">
            <span>Total Faculty</span>
            <span className="stat-icon stat-icon--amber"><Users size={18} /></span>
          </div>
          <strong>{overview?.facultyCount ?? 0}</strong>
          <small>Across {overview?.departmentsCount ?? 0} departments</small>
        </div>

        <div className="stat-card">
          <div className="stat-card__top">
            <span>Platform Attendance</span>
            <span className="stat-icon stat-icon--emerald"><ShieldCheck size={18} /></span>
          </div>
          <strong>{overview?.averageAttendancePct ?? 0}%</strong>
          <small>Live session average</small>
        </div>
      </div>

      <div className="charts-grid">
        <HorizontalBarChart
          title="Students by AKTU Lucknow Institution"
          subtitle="Live tenant enrollment counts per college"
          items={chartItems}
          valueSuffix=" students"
        />
        <AttendanceTrendChart
          title="Platform Attendance Trend"
          subtitle="Semester-wide attendance rate across Lucknow campuses"
          points={MONTHLY_ATTENDANCE}
        />
      </div>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Registered AKTU Lucknow Institutions</h2>
            <p className="panel__sub">Approve colleges, inspect individual admin portals, or toggle access</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Institution & Crest</th>
                <th>Campus Location</th>
                <th>Students / Faculty</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {institutions.map((inst) => {
                const meta = getInstitutionMeta(inst.slug, inst.name);
                return (
                  <tr key={inst.id}>
                    <td>
                      <div className="inst-cell">
                        <InstitutionCrest slug={inst.slug} name={inst.name} size={38} />
                        <div>
                          <strong>{inst.name}</strong>
                          <div className="inst-cell__sub">
                            <code>{inst.slug}</code> · {meta.aktuCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{meta.city}</td>
                    <td>
                      <strong>{inst.student_count ?? 0}</strong> students ·{' '}
                      <span>{inst.faculty_count ?? 0} faculty</span>
                    </td>
                    <td><span className="plan-tag">{inst.plan_code}</span></td>
                    <td>
                      <span className={`pill pill--${inst.status}`}>{inst.status}</span>
                    </td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() => handleInspect(inst)}
                      >
                        <ExternalLink size={13} /> Open Admin
                      </button>
                      {inst.status !== 'active' ? (
                        <button
                          type="button"
                          className="btn btn--sm btn--primary"
                          onClick={() => handleStatusChange(inst.id, 'active')}
                        >
                          Approve
                        </button>
                      ) : (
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
                );
              })}
              {institutions.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-cell">No institutions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}

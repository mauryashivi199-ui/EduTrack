import { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';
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
  const [plans, setPlans] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [healthStatus, setHealthStatus] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('institutions');

  const loadData = async () => {
    try {
      const [instData, ovData, plansData, logsData, readyData] = await Promise.all([
        apiRequest('/institutions', { token: accessToken }),
        apiRequest('/analytics/overview', { token: accessToken }),
        apiRequest('/subscriptions/plans', { token: accessToken }),
        apiRequest('/audit-logs?limit=40', { token: accessToken }),
        apiRequest('/health/ready').catch(() => ({ status: 'degraded', database: 'unknown' })),
      ]);
      setInstitutions(instData.institutions || []);
      setOverview(ovData.overview || null);
      setPlans(plansData.plans || []);
      setAuditLogs(logsData.logs || []);
      setHealthStatus(readyData);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(`/institutions/${id}/status`, {
        method: 'PATCH',
        token: accessToken,
        body: { status },
      });
      setSuccessMsg(`Institution status updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePlanChange = async (institutionId, planCode) => {
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(`/institutions/${institutionId}/subscription`, {
        method: 'PATCH',
        token: accessToken,
        body: { planCode, status: 'active' },
      });
      setSuccessMsg(`Subscription updated to ${planCode}.`);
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
      subtitle="AKTU Lucknow Multi-Tenant Governance, Subscriptions, Audit Logs & System Health"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'institutions', label: 'AKTU Colleges', icon: <Building2 size={16} /> },
        { id: 'subscriptions', label: 'Plans & Limits', icon: <CreditCard size={16} /> },
        { id: 'audit', label: 'Audit Logs', icon: <FileText size={16} /> },
        { id: 'health', label: 'System Health', icon: <Activity size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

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

      {activeTab === 'institutions' && (
        <>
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
                <p className="panel__sub">
                  Approve colleges, change subscription tiers, or inspect individual admin portals
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Institution &amp; Crest</th>
                    <th>Campus Location</th>
                    <th>Students / Faculty</th>
                    <th>Subscription Plan</th>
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
                        <td>
                          <select
                            className="mini-select"
                            value={inst.plan_code}
                            onChange={(e) => handlePlanChange(inst.id, e.target.value)}
                          >
                            <option value="starter">Starter</option>
                            <option value="growth">Growth</option>
                            <option value="enterprise">Enterprise</option>
                          </select>
                        </td>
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
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'subscriptions' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>SaaS Subscription Plans &amp; Tenant Limits</h2>
              <p className="panel__sub">Configured limits enforced per onboarded institution</p>
            </div>
          </div>
          <div className="grid">
            {plans.map((p) => (
              <div key={p.id} className="role-card">
                <div className="role-card__header">
                  <h2>{p.name}</h2>
                  <span className="role-card__badge">{p.code}</span>
                </div>
                <p className="plan-price">₹{Number(p.monthly_price_inr).toLocaleString()} / month</p>
                <ul>
                  <li>Max Students: <strong>{p.max_students.toLocaleString()}</strong></li>
                  <li>Max Faculty: <strong>{p.max_faculty.toLocaleString()}</strong></li>
                  <li>PostgreSQL RLS &amp; S3 Backup Included</li>
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'audit' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Platform-Wide Security Audit Logs</h2>
              <p className="panel__sub">Immutable trail of logins, approvals, and sensitive edits</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Institution</th>
                  <th>Actor</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td><code>{log.action}</code></td>
                    <td>{log.resource_type}</td>
                    <td>{log.institution_name || 'Platform'}</td>
                    <td>{log.actor_email || 'System'}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr><td colSpan="5" className="empty-cell">No audit logs recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'health' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>System Health Overview</h2>
              <p className="panel__sub">Live API readiness, PostgreSQL RLS, and Docker service status</p>
            </div>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <span>API Gateway Status</span>
              <strong>{healthStatus?.status?.toUpperCase() || 'OK'}</strong>
              <small>Express v4 REST API</small>
            </div>
            <div className="stat-card">
              <span>PostgreSQL 16</span>
              <strong>{healthStatus?.database?.toUpperCase() || 'CONNECTED'}</strong>
              <small>FORCE RLS + edutrack_api</small>
            </div>
            <div className="stat-card">
              <span>Audit Events Logged</span>
              <strong>{auditLogs.length}</strong>
              <small>Recent security events</small>
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}

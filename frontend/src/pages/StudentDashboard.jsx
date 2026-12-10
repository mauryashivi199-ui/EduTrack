import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpenCheck,
  Calendar,
  CalendarCheck,
  Check,
  CreditCard,
  Download,
  IdCard,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import ClassTimetableMatrix from '../components/ClassTimetableMatrix.jsx';
import PersonIdCardModal from '../components/PersonIdCardModal.jsx';
import { AttendanceTrendChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { downloadCsv } from '../utils/exportCsv.js';
import { getAvatarDataUrl } from '../utils/avatar.js';

export default function StudentDashboard() {
  const { accessToken, institutionSlug } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [showIdCard, setShowIdCard] = useState(false);
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState({ total_sessions: 0, attended_sessions: 0, percentage: 0 });
  const [results, setResults] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [sections, setSections] = useState([]);
  const [fees, setFees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [remarksMap, setRemarksMap] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    try {
      const [meRes, attRes, exRes, assignRes, subRes, ttRes, secRes, feeRes, notifRes] =
        await Promise.all([
          apiRequest('/students/me', { token: accessToken }),
          apiRequest('/attendance/summary', { token: accessToken }),
          apiRequest('/exams/results', { token: accessToken }),
          apiRequest('/assignments', { token: accessToken }),
          apiRequest('/assignments/submissions', { token: accessToken }),
          apiRequest('/timetable', { token: accessToken }),
          apiRequest('/academic/sections', { token: accessToken }),
          apiRequest('/fees/student-fees', { token: accessToken }),
          apiRequest('/notifications', { token: accessToken }),
        ]);
      setProfile(meRes.student || null);
      if (attRes.summary && !Array.isArray(attRes.summary)) {
        setSummary(attRes.summary);
      }
      setResults(exRes.results || []);
      setAssignments(assignRes.assignments || []);
      setSubmissions(subRes.submissions || []);
      setTimetable(ttRes.entries || []);
      setSections(secRes.sections || []);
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

  const handleMarkRead = async (notificationId) => {
    try {
      await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
        token: accessToken,
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadReport = () => {
    const rows = [
      ['Student Name', profile?.name || '', 'Enrollment #', profile?.enrollment_number || ''],
      ['Course', profile?.program_name || '', 'Department', profile?.department_name || ''],
      ['Attendance %', `${summary.percentage}%`, 'Classes', `${summary.attended_sessions}/${summary.total_sessions}`],
      ['', '', '', ''],
      ['Exam', 'Subject', 'Marks', 'Grade'],
      ...results.map((r) => [r.exam_name, r.subject_name, `${r.marks_obtained}/${r.max_marks}`, r.grade || '-']),
    ];
    downloadCsv(`${profile?.enrollment_number || 'student'}-academic-report.csv`, ['Field / Exam', 'Value / Subject', 'Detail / Marks', 'Status / Grade'], rows);
  };

  const studentTrend = [
    { label: 'Jul', value: 85 },
    { label: 'Aug', value: 88 },
    { label: 'Sep', value: 92 },
    { label: 'Oct', value: 90 },
    { label: 'Nov', value: 95 },
    { label: 'Current', value: summary.percentage || 100 },
  ];

  const submissionByAssign = new Map(submissions.map((s) => [s.assignment_id, s]));

  return (
    <DashboardLayout
      title="Student Academic Portal"
      subtitle="My Digital ID Card, attendance, class timetable, AKTU marks, assignments & fees"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName={profile?.institution_name || 'M.G. Institute of Management & Technology, Banthara - Lucknow'}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'My Attendance', icon: <CalendarCheck size={16} /> },
        { id: 'timetable', label: 'Class Time Table', icon: <Calendar size={16} /> },
        { id: 'results', label: 'Exam Results', icon: <Award size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'fees', label: 'Fee Status', icon: <CreditCard size={16} /> },
        { id: 'profile', label: 'My Digital ID Card', icon: <User size={16} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

      {profile && (
        <div className="profile-banner clickable-row" onClick={() => setShowIdCard(true)}>
          <div className="inst-cell">
            <img
              src={getAvatarDataUrl(profile.name, profile.photo_url)}
              alt={profile.name}
              className="avatar-thumb avatar-thumb--lg"
            />
            <div>
              <strong>{profile.name}</strong>
              <p>
                {profile.program_name || 'B.Tech'} · {profile.department_name || 'Engineering'} ·{' '}
                <code>{profile.enrollment_number}</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--sm btn--primary"
            onClick={(e) => {
              e.stopPropagation();
              setShowIdCard(true);
            }}
          >
            <IdCard size={14} /> Open My Photo ID Card
          </button>
        </div>
      )}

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
        <>
          <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2>Download Academic &amp; Attendance Report</h2>
              <p className="panel__sub">Export your attendance percentage and AKTU internal marks as CSV</p>
            </div>
            <button type="button" className="btn btn--primary" onClick={handleDownloadReport}>
              <Download size={15} /> Download Report
            </button>
          </div>
          <AttendanceTrendChart
            title="My Monthly Attendance Progress"
            subtitle="Keep attendance above 75% for AKTU semester exam eligibility"
            points={studentTrend}
          />
        </>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <ClassTimetableMatrix entries={timetable} sections={sections} />
        </section>
      )}

      {activeTab === 'results' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Published Exam Results</h2>
            <button type="button" className="btn btn--sm btn--secondary" onClick={handleDownloadReport}>
              <Download size={14} /> Download Marks CSV
            </button>
          </div>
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
                  <th>Submission &amp; Score</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => {
                  const sub = submissionByAssign.get(a.id);
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.title}</strong>
                        <div className="inst-cell__sub">{a.description}</div>
                      </td>
                      <td>{a.subject_name}</td>
                      <td>{new Date(a.due_at).toLocaleDateString()}</td>
                      <td>
                        {sub ? (
                          <div className="actions-cell">
                            <span className="pill pill--active">Submitted</span>
                            {sub.score !== null && <span className="plan-tag">Score: {sub.score}</span>}
                          </div>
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
                  );
                })}
              </tbody>
            </table>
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

      {activeTab === 'profile' && (
        <section className="panel">
          <div className="panel__header">
            <h2>My Digital Campus ID Card</h2>
            <button type="button" className="btn btn--sm btn--primary" onClick={() => setShowIdCard(true)}>
              <IdCard size={14} /> View Full ID Card
            </button>
          </div>
          {profile && (
            <div className="profile-banner">
              <div className="inst-cell">
                <img
                  src={getAvatarDataUrl(profile.name, profile.photo_url)}
                  alt={profile.name}
                  className="avatar-thumb avatar-thumb--lg"
                />
                <div>
                  <strong>{profile.name}</strong>
                  <p>{profile.program_name} · {profile.department_name}</p>
                </div>
              </div>
              <div>
                <code>{profile.enrollment_number}</code>
                <p>{profile.email}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header"><h2>Notifications</h2></div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id}>
                    <td><strong>{n.title}</strong></td>
                    <td>{n.message}</td>
                    <td>
                      {n.is_read ? (
                        <span className="pill pill--active">Read</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--sm btn--secondary"
                          onClick={() => handleMarkRead(n.id)}
                        >
                          <Check size={12} /> Mark Read
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <PersonIdCardModal
        person={showIdCard ? profile : null}
        roleLabel="STUDENT"
        institutionSlug={institutionSlug || 'mgimt'}
        onClose={() => setShowIdCard(false)}
      />
    </DashboardLayout>
  );
}

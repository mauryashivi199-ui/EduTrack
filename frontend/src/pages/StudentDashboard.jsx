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
  ExternalLink,
  IdCard,
  Search,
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
  const [oneView, setOneView] = useState(null);
  const [rollInput, setRollInput] = useState('');
  const [oneViewError, setOneViewError] = useState('');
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

  const loadOneView = async (roll) => {
    setOneViewError('');
    try {
      const qs = roll ? `?rollNumber=${encodeURIComponent(roll.trim())}` : '';
      const data = await apiRequest(`/exams/oneview${qs}`, { token: accessToken });
      setOneView(data);
    } catch (err) {
      setOneViewError(err.message);
    }
  };

  const loadData = async () => {
    try {
      const [meRes, attRes, exRes, ovRes, assignRes, subRes, ttRes, secRes, feeRes, notifRes] =
        await Promise.all([
          apiRequest('/students/me', { token: accessToken }),
          apiRequest('/attendance/summary', { token: accessToken }),
          apiRequest('/exams/results', { token: accessToken }),
          apiRequest('/exams/oneview', { token: accessToken }).catch(() => null),
          apiRequest('/assignments', { token: accessToken }),
          apiRequest('/assignments/submissions', { token: accessToken }),
          apiRequest('/timetable', { token: accessToken }),
          apiRequest('/academic/sections', { token: accessToken }),
          apiRequest('/fees/student-fees', { token: accessToken }),
          apiRequest('/notifications', { token: accessToken }),
        ]);
      setProfile(meRes.student || null);
      if (meRes.student?.enrollment_number) {
        setRollInput(meRes.student.enrollment_number);
      }
      if (attRes.summary && !Array.isArray(attRes.summary)) {
        setSummary(attRes.summary);
      }
      setResults(exRes.results || []);
      if (ovRes) setOneView(ovRes);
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
      ['Student Name', profile?.name || '', 'Roll / Enrollment #', profile?.enrollment_number || ''],
      ['Course', profile?.course_name || profile?.program_name || '', 'Batch', profile?.batch_label || ''],
      ['Admission Date', profile?.admission_date ? new Date(profile.admission_date).toLocaleDateString() : '', 'Expected Passout', profile?.expected_passout_year || ''],
      ['Attendance %', `${summary.percentage}%`, 'Overall CGPA', oneView?.cgpa ?? '-'],
      ['', '', '', ''],
      ['Exam / Semester', 'Subject', 'Marks', 'Grade'],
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
    { label: 'Now', value: summary.percentage || 100 },
  ];

  const submissionByAssign = new Map(submissions.map((s) => [s.assignment_id, s]));

  const getNoticeBadge = (title = '') => {
    if (title.toLowerCase().includes('bte')) return { label: 'BTEUP Notice', cls: 'notice-tag notice-tag--bte' };
    if (title.toLowerCase().includes('aktu')) return { label: 'AKTU Circular', cls: 'notice-tag' };
    return { label: 'Campus Notice', cls: 'notice-tag notice-tag--bte' };
  };

  return (
    <DashboardLayout
      title="Student Academic Portal"
      subtitle="Admission-to-Passout timeline, AKTU OneView results, class timetable & official notices"
      institutionSlug={institutionSlug || 'mgimt'}
      institutionName={profile?.institution_name || 'M.G. Institute of Management & Technology, Banthara - Lucknow'}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'attendance', label: 'Overview & Attendance', icon: <CalendarCheck size={16} /> },
        { id: 'results', label: 'Semester Results & OneView', icon: <Award size={16} /> },
        { id: 'timetable', label: 'Class Time Table', icon: <Calendar size={16} /> },
        { id: 'assignments', label: 'Assignments', icon: <BookOpenCheck size={16} /> },
        { id: 'fees', label: 'Fee Status', icon: <CreditCard size={16} /> },
        { id: 'profile', label: 'My Profile & ID Card', icon: <User size={16} /> },
        { id: 'notifications', label: 'AKTU & Campus Notices', icon: <Bell size={16} /> },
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
            <IdCard size={14} /> Open Photo ID Card
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>Attendance</span>
            <span className="stat-icon stat-icon--emerald"><CalendarCheck size={18} /></span>
          </div>
          <strong>{summary.percentage}%</strong>
          <small>{summary.attended_sessions} / {summary.total_sessions} classes</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Overall CGPA</span>
            <span className="stat-icon stat-icon--indigo"><Award size={18} /></span>
          </div>
          <strong>{oneView?.cgpa ?? '—'}</strong>
          <small>{oneView?.semesters?.length || 0} semesters declared</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Batch / Passout</span>
            <span className="stat-icon stat-icon--amber"><Calendar size={18} /></span>
          </div>
          <strong>{profile?.expected_passout_year || '2027'}</strong>
          <small>Batch {profile?.batch_label || '2023–2027'}</small>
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
          {profile && (
            <section className="panel">
              <div className="panel__header">
                <div>
                  <h2>My Academic Timeline (Admission to Passout)</h2>
                  <p className="panel__sub">Verified student enrollment &amp; degree completion schedule</p>
                </div>
                <button type="button" className="btn btn--sm btn--primary" onClick={handleDownloadReport}>
                  <Download size={14} /> Download Report
                </button>
              </div>
              <div className="journey-grid">
                <div className="journey-item">
                  <span>Admission Date</span>
                  <strong>{new Date(profile.admission_date).toLocaleDateString()}</strong>
                </div>
                <div className="journey-item">
                  <span>Passout Year</span>
                  <strong>May {profile.expected_passout_year}</strong>
                </div>
                <div className="journey-item">
                  <span>Academic Batch</span>
                  <strong>{profile.batch_label} ({profile.duration_years} Yrs)</strong>
                </div>
                <div className="journey-item">
                  <span>AKTU / Roll Number</span>
                  <strong>{profile.enrollment_number}</strong>
                </div>
              </div>
            </section>
          )}

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>AKTU &amp; BTEUP Affiliated Circulars</h2>
                <p className="panel__sub">Latest university exam, OneView &amp; campus notifications</p>
              </div>
              <a
                href="https://aktu.ac.in/circulars.html"
                target="_blank"
                rel="noreferrer"
                className="btn btn--sm btn--secondary"
              >
                <ExternalLink size={13} /> AKTU Circulars
              </a>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notifications.slice(0, 4).map((n) => {
                const badge = getNoticeBadge(n.title);
                return (
                  <div key={n.id} className="notice-card">
                    <div className="notice-card__head">
                      <strong>{n.title}</strong>
                      <span className={badge.cls}>{badge.label}</span>
                    </div>
                    <p>{n.message}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <AttendanceTrendChart
            title="My Monthly Attendance Progress"
            subtitle="Keep attendance above 75% for AKTU semester exam eligibility"
            points={studentTrend}
          />
        </>
      )}

      {activeTab === 'results' && (
        <>
          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>AKTU / BTE OneView — Roll Number Lookup</h2>
                <p className="panel__sub">
                  Enter your Roll / Enrollment Number (e.g. <code>{profile?.enrollment_number || 'AKTU23649001'}</code>)
                  to view all semester-wise results &amp; SGPA
                </p>
              </div>
              <div className="actions-cell">
                <a
                  href="https://erp.aktu.ac.in/webpages/oneview/oneview.aspx"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--sm btn--secondary"
                >
                  <ExternalLink size={13} /> Official AKTU OneView
                </a>
                <button type="button" className="btn btn--sm btn--primary" onClick={handleDownloadReport}>
                  <Download size={13} /> Download Marks
                </button>
              </div>
            </div>

            <form
              className="inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                loadOneView(rollInput);
              }}
            >
              <input
                placeholder="Enter AKTU / BTE Roll Number"
                required
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
              />
              <button type="submit" className="btn btn--primary">
                <Search size={14} /> Check Result
              </button>
            </form>

            {oneViewError && <div className="alert alert--error">{oneViewError}</div>}

            {oneView && (
              <>
                <div className="profile-banner">
                  <div>
                    <strong>{oneView.student.name} ({oneView.student.enrollment_number})</strong>
                    <p>
                      {oneView.student.program_name} · {oneView.student.department_name} · Batch{' '}
                      {oneView.student.admission_year}–{oneView.student.expected_passout_year}
                    </p>
                  </div>
                  <div>
                    <strong>CGPA: {oneView.cgpa}</strong>
                    <p>{oneView.semesters.length} Semesters Published</p>
                  </div>
                </div>

                <div className="sem-grid">
                  {oneView.semesters.map((sem) => (
                    <div key={sem.examId} className="sem-card">
                      <div className="sem-card__head">
                        <strong>{sem.examName}</strong>
                        <span className={`pill ${sem.resultStatus === 'PASS' ? 'pill--active' : 'pill--suspended'}`}>
                          {sem.resultStatus}
                        </span>
                      </div>
                      <div className="sem-card__sgpa">SGPA: {sem.sgpa}</div>
                      <small style={{ color: '#64748b' }}>
                        Marks: {sem.totalObtained} / {sem.totalMax} ({sem.percentage}%)
                      </small>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Subject-Wise Semester Marks</h2>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Semester / Exam</th>
                    <th>Subject Code</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.exam_name}</strong></td>
                      <td><code>{r.subject_code}</code></td>
                      <td>{r.subject_name}</td>
                      <td>{r.marks_obtained} / {r.max_marks}</td>
                      <td><span className="pill pill--active">{r.grade || '-'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <ClassTimetableMatrix entries={timetable} sections={sections} />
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
            <h2>My Academic Profile &amp; Digital ID Card</h2>
            <button type="button" className="btn btn--sm btn--primary" onClick={() => setShowIdCard(true)}>
              <IdCard size={14} /> View Full ID Card
            </button>
          </div>
          {profile && (
            <>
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
              <div className="journey-grid">
                <div className="journey-item">
                  <span>Admission Date</span>
                  <strong>{new Date(profile.admission_date).toLocaleDateString()}</strong>
                </div>
                <div className="journey-item">
                  <span>Expected Passout</span>
                  <strong>May {profile.expected_passout_year}</strong>
                </div>
                <div className="journey-item">
                  <span>Degree Duration</span>
                  <strong>{profile.duration_years} Years ({profile.batch_label})</strong>
                </div>
                <div className="journey-item">
                  <span>Institution</span>
                  <strong>MGIMT Banthara (AKTU 649)</strong>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>AKTU &amp; Campus Notifications</h2>
              <p className="panel__sub">University circulars and MGIMT campus announcements</p>
            </div>
            <a
              href="https://aktu.ac.in/circulars.html"
              target="_blank"
              rel="noreferrer"
              className="btn btn--sm btn--secondary"
            >
              <ExternalLink size={13} /> AKTU Official Website
            </a>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Title</th>
                  <th>Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => {
                  const badge = getNoticeBadge(n.title);
                  return (
                    <tr key={n.id}>
                      <td><span className={badge.cls}>{badge.label}</span></td>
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
                  );
                })}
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

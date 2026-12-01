import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { AttendanceTrendChart, HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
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

const WEEKLY_ATTENDANCE = [
  { label: 'Mon', value: 86 },
  { label: 'Tue', value: 89 },
  { label: 'Wed', value: 84 },
  { label: 'Thu', value: 91 },
  { label: 'Fri', value: 88 },
  { label: 'Sat', value: 83 },
];

export default function InstitutionAdminDashboard() {
  const { accessToken, institutionSlug, inspectInstitution } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(null);
  const [overview, setOverview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [exams, setExams] = useState([]);
  const [fees, setFees] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [deptForm, setDeptForm] = useState({ name: '', code: '' });
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    password: '',
    departmentId: '',
    enrollmentNumber: '',
  });
  const [facultyForm, setFacultyForm] = useState({
    name: '',
    email: '',
    password: '',
    departmentId: '',
    employeeCode: '',
    designation: 'Assistant Professor',
  });
  const [noticeForm, setNoticeForm] = useState({ title: '', message: '' });

  const targetInstitutionId = inspectInstitution?.id || null;

  const loadAll = async () => {
    const reqOpts = { token: accessToken, institutionId: targetInstitutionId };
    try {
      const [prof, ov, dept, crs, sec, stu, fac, att, ex, fe, tt, notif] = await Promise.all([
        apiRequest('/institutions/current', reqOpts),
        apiRequest('/analytics/overview', reqOpts),
        apiRequest('/academic/departments', reqOpts),
        apiRequest('/academic/courses', reqOpts),
        apiRequest('/academic/sections', reqOpts),
        apiRequest('/students', reqOpts),
        apiRequest('/faculty', reqOpts),
        apiRequest('/attendance/summary', reqOpts),
        apiRequest('/exams', reqOpts),
        apiRequest('/fees/student-fees', reqOpts),
        apiRequest('/timetable', reqOpts),
        apiRequest('/notifications', reqOpts),
      ]);
      setProfile(prof.institution);
      setOverview(ov.overview);
      setDepartments(dept.departments || []);
      setCourses(crs.courses || []);
      setSections(sec.sections || []);
      setStudents(stu.students || []);
      setFaculty(fac.faculty || []);
      setAttendanceSummary(Array.isArray(att.summary) ? att.summary : []);
      setExams(ex.exams || []);
      setFees(fe.studentFees || []);
      setTimetable(tt.entries || []);
      setNotifications(notif.notifications || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, [targetInstitutionId]);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/academic/departments', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: deptForm,
      });
      setDeptForm({ name: '', code: '' });
      setSuccessMsg('Department created successfully.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/students', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: {
          ...studentForm,
          departmentId: studentForm.departmentId || null,
        },
      });
      setStudentForm({ name: '', email: '', password: '', departmentId: '', enrollmentNumber: '' });
      setSuccessMsg('Student enrolled successfully.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateFaculty = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/faculty', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: {
          ...facultyForm,
          departmentId: facultyForm.departmentId || null,
        },
      });
      setFacultyForm({
        name: '',
        email: '',
        password: '',
        departmentId: '',
        employeeCode: '',
        designation: 'Assistant Professor',
      });
      setSuccessMsg('Faculty member added successfully.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleExamPublish = async (exam) => {
    setError('');
    try {
      await apiRequest(`/exams/${exam.id}/publish`, {
        method: 'PATCH',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: { isPublished: !exam.is_published },
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRecordPayment = async (feeRow) => {
    const remaining = Number(feeRow.amount_due) - Number(feeRow.amount_paid);
    if (remaining <= 0) return;
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest('/fees/payments', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: {
          studentFeeId: feeRow.id,
          amount: remaining,
          paymentMethod: 'UPI / Portal',
          transactionRef: `TXN-${Date.now()}`,
        },
      });
      setSuccessMsg(`Recorded ₹${remaining} payment for ${feeRow.student_name}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendNotice = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/notifications', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: noticeForm,
      });
      setNoticeForm({ title: '', message: '' });
      setSuccessMsg('Announcement broadcasted.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeSlug = profile?.slug || inspectInstitution?.slug || institutionSlug || 'mgimt';
  const activeName =
    profile?.name || inspectInstitution?.name || 'M.G. Institute of Management & Technology (MGIMT)';

  const deptBars = (overview?.departmentBreakdown || []).map((d) => ({
    label: `${d.code} — ${d.name}`,
    value: d.student_count,
  }));

  const filteredStudents = students.filter((st) => {
    const matchesDept =
      deptFilter === 'ALL' ||
      departments.find((d) => d.id === st.department_id)?.code === deptFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      st.name.toLowerCase().includes(q) ||
      st.enrollment_number.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q);
    return matchesDept && matchesQuery;
  });

  const lowAttendance = attendanceSummary.filter((row) => row.total_sessions > 0 && row.percentage < 75);

  return (
    <DashboardLayout
      title={activeName}
      subtitle="Institution Admin Portal · Departments, Sections, Students, Faculty, Exams & Fees"
      institutionSlug={activeSlug}
      institutionName={activeName}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
        { id: 'departments', label: 'Departments & Sections', icon: <Layers size={16} /> },
        { id: 'students', label: 'Students', icon: <GraduationCap size={16} /> },
        { id: 'faculty', label: 'Faculty', icon: <Users size={16} /> },
        { id: 'attendance', label: 'Attendance Reports', icon: <ClipboardCheck size={16} /> },
        { id: 'exams', label: 'Exams & Results', icon: <FileSpreadsheet size={16} /> },
        { id: 'timetable', label: 'Timetable', icon: <Calendar size={16} /> },
        { id: 'fees', label: 'Fee Records', icon: <CreditCard size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && <div className="alert alert--success">{successMsg}</div>}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <div className="stat-card__top">
            <span>Departments</span>
            <span className="stat-icon stat-icon--indigo"><BookOpen size={18} /></span>
          </div>
          <strong>{overview?.departmentsCount ?? departments.length}</strong>
          <small>{sections.length} active class sections</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Enrolled Students</span>
            <span className="stat-icon stat-icon--cyan"><GraduationCap size={18} /></span>
          </div>
          <strong>{overview?.studentsCount ?? students.length}</strong>
          <small>Isolated via PostgreSQL RLS</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Faculty Members</span>
            <span className="stat-icon stat-icon--amber"><Users size={18} /></span>
          </div>
          <strong>{overview?.facultyCount ?? faculty.length}</strong>
          <small>Across CSE, IT, CE, ME, EE</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Avg Attendance</span>
            <span className="stat-icon stat-icon--emerald"><ClipboardCheck size={18} /></span>
          </div>
          <strong>{overview?.averageAttendancePct ?? 0}%</strong>
          <small>{lowAttendance.length} below 75% alert</small>
        </div>
      </div>

      {activeTab === 'overview' && (
        <>
          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Academic Departments</h2>
                <p className="panel__sub">Click any branch to view students in that department</p>
              </div>
            </div>
            <div className="dept-cards-grid">
              {(overview?.departmentBreakdown || departments.map((d) => ({ ...d, student_count: 0 }))).map((d) => (
                <button
                  key={d.code}
                  type="button"
                  className="dept-card"
                  onClick={() => {
                    setDeptFilter(d.code);
                    setActiveTab('students');
                  }}
                >
                  <span className="dept-card__code">{d.code}</span>
                  <strong>{d.name}</strong>
                  <small>{d.student_count ?? 0} students enrolled</small>
                </button>
              ))}
            </div>
          </section>

          <div className="charts-grid">
            <HorizontalBarChart
              title="Department-Wise Student Distribution"
              subtitle="Live enrollment per engineering & management branch"
              items={deptBars}
              valueSuffix=" students"
            />
            <AttendanceTrendChart
              title="Weekly Campus Attendance"
              subtitle="Daily attendance consistency across sections"
              points={WEEKLY_ATTENDANCE}
            />
          </div>
        </>
      )}

      {activeTab === 'departments' && (
        <>
          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Departments ({departments.length})</h2>
                <p className="panel__sub">CSE, IT, CE, ME, EE, ECE, AIML, MBA &amp; BTE Polytechnic</p>
              </div>
            </div>
            <form className="inline-form" onSubmit={handleCreateDepartment}>
              <input
                placeholder="Department Name"
                required
                value={deptForm.name}
                onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                placeholder="Code (e.g. CHE)"
                required
                value={deptForm.code}
                onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary">Add Department</button>
            </form>
            <div className="dept-cards-grid">
              {departments.map((d) => (
                <div key={d.id} className="dept-card">
                  <span className="dept-card__code">{d.code}</span>
                  <strong>{d.name}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Courses Catalog ({courses.length})</h2>
                <p className="panel__sub">AKTU &amp; BTE degree and diploma programs offered</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Program Name</th>
                    <th>Department</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td><code>{c.code}</code></td>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.department_name}</td>
                      <td>{c.duration_years} Years</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Class Sections ({sections.length})</h2>
                <p className="panel__sub">Active semester sections across all branches</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Branch</th>
                    <th>Course</th>
                    <th>Class</th>
                    <th>Section</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((s) => (
                    <tr key={s.section_id}>
                      <td><code>{s.department_code}</code></td>
                      <td><strong>{s.course_name}</strong></td>
                      <td>{s.class_name}</td>
                      <td><span className="pill pill--active">{s.section_name}</span></td>
                    </tr>
                  ))}
                  {sections.length === 0 && (
                    <tr><td colSpan="4" className="empty-cell">No sections configured yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'students' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Students Directory ({filteredStudents.length})</h2>
              <p className="panel__sub">Filter by branch or search by name / AKTU enrollment number</p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${deptFilter === 'ALL' ? 'filter-pill--active' : ''}`}
                onClick={() => setDeptFilter('ALL')}
              >
                All Branches
              </button>
              {departments.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`filter-pill ${deptFilter === d.code ? 'filter-pill--active' : ''}`}
                  onClick={() => setDeptFilter(d.code)}
                >
                  {d.code}
                </button>
              ))}
            </div>
            <input
              className="search-input"
              placeholder="Search student or AKTU roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <form className="inline-form" onSubmit={handleCreateStudent}>
            <input
              placeholder="Student Name"
              required
              value={studentForm.name}
              onChange={(e) => setStudentForm((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={studentForm.email}
              onChange={(e) => setStudentForm((p) => ({ ...p, email: e.target.value }))}
            />
            <select
              value={studentForm.departmentId}
              onChange={(e) => setStudentForm((p) => ({ ...p, departmentId: e.target.value }))}
            >
              <option value="">Select Branch</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
              ))}
            </select>
            <input
              placeholder="AKTU Enrollment No."
              required
              value={studentForm.enrollmentNumber}
              onChange={(e) => setStudentForm((p) => ({ ...p, enrollmentNumber: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Temp Password (8+ chars)"
              required
              minLength={8}
              value={studentForm.password}
              onChange={(e) => setStudentForm((p) => ({ ...p, password: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Enroll Student</button>
          </form>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>AKTU Enrollment #</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((st) => (
                  <tr key={st.id}>
                    <td><strong>{st.name}</strong></td>
                    <td><code>{st.enrollment_number}</code></td>
                    <td>{st.department_name || 'General'}</td>
                    <td>{st.email}</td>
                    <td><span className={`pill pill--${st.status}`}>{st.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'faculty' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Faculty Directory ({faculty.length})</h2>
          </div>
          <form className="inline-form" onSubmit={handleCreateFaculty}>
            <input
              placeholder="Faculty Name"
              required
              value={facultyForm.name}
              onChange={(e) => setFacultyForm((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={facultyForm.email}
              onChange={(e) => setFacultyForm((p) => ({ ...p, email: e.target.value }))}
            />
            <select
              value={facultyForm.departmentId}
              onChange={(e) => setFacultyForm((p) => ({ ...p, departmentId: e.target.value }))}
            >
              <option value="">Select Branch</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
              ))}
            </select>
            <input
              placeholder="Employee Code"
              required
              value={facultyForm.employeeCode}
              onChange={(e) => setFacultyForm((p) => ({ ...p, employeeCode: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Temp Password (8+ chars)"
              required
              minLength={8}
              value={facultyForm.password}
              onChange={(e) => setFacultyForm((p) => ({ ...p, password: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Add Faculty</button>
          </form>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employee Code</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.name}</strong></td>
                    <td><code>{f.employee_code}</code></td>
                    <td>{f.department_name || 'General'}</td>
                    <td>{f.designation}</td>
                    <td>{f.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'attendance' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Institution Attendance Report</h2>
              <p className="panel__sub">Students below 75% AKTU requirement are flagged automatically</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>AKTU Enrollment #</th>
                  <th>Sessions Attended</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {attendanceSummary.map((row) => (
                  <tr key={row.student_id}>
                    <td><strong>{row.student_name}</strong></td>
                    <td><code>{row.enrollment_number}</code></td>
                    <td>{row.attended_sessions} / {row.total_sessions}</td>
                    <td>
                      <span className={`pill ${row.percentage >= 75 ? 'pill--active' : 'pill--suspended'}`}>
                        {row.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'exams' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Examinations &amp; Result Publishing</h2>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Type</th>
                  <th>Session</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((ex) => (
                  <tr key={ex.id}>
                    <td><strong>{ex.name}</strong></td>
                    <td>{ex.exam_type}</td>
                    <td>{ex.session_name}</td>
                    <td>
                      <span className={`pill ${ex.is_published ? 'pill--active' : 'pill--pending'}`}>
                        {ex.is_published ? 'published' : 'draft'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() => handleToggleExamPublish(ex)}
                      >
                        {ex.is_published ? 'Unpublish' : 'Publish Results'}
                      </button>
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
          <div className="panel__header">
            <h2>Weekly Academic Timetable</h2>
          </div>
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
          <div className="panel__header">
            <h2>Student Fee Ledger</h2>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Fee Title</th>
                  <th>Due</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.student_name}</strong></td>
                    <td>{f.fee_title}</td>
                    <td>₹{f.amount_due}</td>
                    <td>₹{f.amount_paid}</td>
                    <td>
                      <span className={`pill pill--${f.status === 'paid' ? 'active' : 'pending'}`}>
                        {f.status}
                      </span>
                    </td>
                    <td>
                      {f.status !== 'paid' ? (
                        <button
                          type="button"
                          className="btn btn--sm btn--primary"
                          onClick={() => handleRecordPayment(f)}
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <span className="muted-text">Cleared</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'notifications' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Institution Announcements</h2>
          </div>
          <form className="inline-form" onSubmit={handleSendNotice}>
            <input
              placeholder="Announcement Title"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm((p) => ({ ...p, title: e.target.value }))}
            />
            <input
              placeholder="Message"
              required
              value={noticeForm.message}
              onChange={(e) => setNoticeForm((p) => ({ ...p, message: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Broadcast</button>
          </form>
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

import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { AttendanceTrendChart, HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { downloadCsv } from '../utils/exportCsv.js';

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
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [exams, setExams] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);
  const [fees, setFees] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [deptForm, setDeptForm] = useState({ name: '', code: '' });
  const [courseForm, setCourseForm] = useState({ departmentId: '', name: '', code: '', durationYears: 4 });
  const [sessionForm, setSessionForm] = useState({
    name: '',
    startDate: '2027-02-01',
    endDate: '2027-06-30',
    isCurrent: false,
  });
  const [subjectForm, setSubjectForm] = useState({ courseId: '', name: '', code: '', credits: 4 });
  const [allocForm, setAllocForm] = useState({
    facultyId: '',
    subjectId: '',
    sectionId: '',
    academicSessionId: '',
  });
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
  const [examForm, setExamForm] = useState({
    academicSessionId: '',
    name: '',
    examType: 'internal',
    startDate: new Date().toISOString().slice(0, 10),
  });
  const [ttForm, setTtForm] = useState({
    academicSessionId: '',
    sectionId: '',
    effectiveFrom: new Date().toISOString().slice(0, 10),
    dayOfWeek: 1,
    startTime: '09:30',
    endTime: '10:30',
    subjectId: '',
    facultyId: '',
    roomNumber: 'MGIMT-101',
  });
  const [feeStructForm, setFeeStructForm] = useState({
    courseId: '',
    academicSessionId: '',
    title: '',
    amount: 45000,
    dueDate: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10),
  });
  const [assignFeeForm, setAssignFeeForm] = useState({ studentId: '', feeStructureId: '' });
  const [noticeForm, setNoticeForm] = useState({ title: '', message: '' });

  const targetInstitutionId = inspectInstitution?.id || null;

  const loadAll = async () => {
    const reqOpts = { token: accessToken, institutionId: targetInstitutionId };
    try {
      const [
        prof,
        ov,
        dept,
        crs,
        sess,
        subj,
        sec,
        stu,
        fac,
        alloc,
        att,
        ex,
        exRes,
        fStruct,
        fe,
        tt,
        notif,
        logs,
      ] = await Promise.all([
        apiRequest('/institutions/current', reqOpts),
        apiRequest('/analytics/overview', reqOpts),
        apiRequest('/academic/departments', reqOpts),
        apiRequest('/academic/courses', reqOpts),
        apiRequest('/academic/sessions', reqOpts),
        apiRequest('/academic/subjects', reqOpts),
        apiRequest('/academic/sections', reqOpts),
        apiRequest('/students', reqOpts),
        apiRequest('/faculty', reqOpts),
        apiRequest('/faculty/allocations', reqOpts),
        apiRequest('/attendance/summary', reqOpts),
        apiRequest('/exams', reqOpts),
        apiRequest('/exams/results', reqOpts),
        apiRequest('/fees/structures', reqOpts),
        apiRequest('/fees/student-fees', reqOpts),
        apiRequest('/timetable', reqOpts),
        apiRequest('/notifications', reqOpts),
        apiRequest('/audit-logs?limit=30', reqOpts),
      ]);
      setProfile(prof.institution);
      setOverview(ov.overview);
      setDepartments(dept.departments || []);
      setCourses(crs.courses || []);
      setSessions(sess.sessions || []);
      setSubjects(subj.subjects || []);
      setSections(sec.sections || []);
      setStudents(stu.students || []);
      setFaculty(fac.faculty || []);
      setAllocations(alloc.allocations || []);
      setAttendanceSummary(Array.isArray(att.summary) ? att.summary : []);
      setExams(ex.exams || []);
      setExamResults(exRes.results || []);
      setFeeStructures(fStruct.feeStructures || []);
      setFees(fe.studentFees || []);
      setTimetable(tt.entries || []);
      setNotifications(notif.notifications || []);
      setAuditLogs(logs.logs || []);

      const firstDept = dept.departments?.[0]?.id || '';
      const firstCourse = crs.courses?.[0]?.id || '';
      const firstSess = sess.sessions?.[0]?.id || '';
      const firstSubj = subj.subjects?.[0]?.id || '';
      const firstSec = sec.sections?.[0]?.section_id || '';
      const firstFac = fac.faculty?.[0]?.id || '';
      const firstStu = stu.students?.[0]?.id || '';
      const firstFeeStruct = fStruct.feeStructures?.[0]?.id || '';

      setCourseForm((p) => ({ ...p, departmentId: p.departmentId || firstDept }));
      setSubjectForm((p) => ({ ...p, courseId: p.courseId || firstCourse }));
      setAllocForm((p) => ({
        facultyId: p.facultyId || firstFac,
        subjectId: p.subjectId || firstSubj,
        sectionId: p.sectionId || firstSec,
        academicSessionId: p.academicSessionId || firstSess,
      }));
      setExamForm((p) => ({ ...p, academicSessionId: p.academicSessionId || firstSess }));
      setTtForm((p) => ({
        ...p,
        academicSessionId: p.academicSessionId || firstSess,
        sectionId: p.sectionId || firstSec,
        subjectId: p.subjectId || firstSubj,
        facultyId: p.facultyId || firstFac,
      }));
      setFeeStructForm((p) => ({
        ...p,
        courseId: p.courseId || firstCourse,
        academicSessionId: p.academicSessionId || firstSess,
      }));
      setAssignFeeForm((p) => ({
        studentId: p.studentId || firstStu,
        feeStructureId: p.feeStructureId || firstFeeStruct,
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, [targetInstitutionId]);

  const runMutation = async (path, method, body, message) => {
    setError('');
    setSuccessMsg('');
    try {
      await apiRequest(path, {
        method,
        token: accessToken,
        institutionId: targetInstitutionId,
        body,
      });
      if (message) setSuccessMsg(message);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const activeSlug = profile?.slug || inspectInstitution?.slug || institutionSlug || 'mgimt';
  const activeName =
    profile?.name || inspectInstitution?.name || 'M.G. Institute of Management & Technology (MGIMT)';

  const deptBars = (overview?.departmentBreakdown || []).map((d) => ({
    label: `${d.code} — ${d.name}`,
    value: d.student_count,
  }));

  const deptAttendanceBars = (overview?.departmentAttendance || []).map((d) => ({
    label: `${d.code} — ${d.name}`,
    value: d.percentage,
    color: d.percentage < 75 ? '#ef4444' : 'linear-gradient(90deg, #10b981, #06b6d4)',
  }));

  const subjectPerfBars = (overview?.subjectPerformance || []).map((s) => ({
    label: `${s.code} — ${s.name}`,
    value: s.avg_pct,
    color: 'linear-gradient(90deg, #6366f1, #ec4899)',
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
      subtitle="Institution Admin Portal · Full CRUD, Subject Allocation, Exams, Fees & CSV Exports"
      institutionSlug={activeSlug}
      institutionName={activeName}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Overview & Analytics', icon: <LayoutDashboard size={16} /> },
        { id: 'departments', label: 'Academics & Allocations', icon: <Layers size={16} /> },
        { id: 'students', label: 'Students CRUD', icon: <GraduationCap size={16} /> },
        { id: 'faculty', label: 'Faculty CRUD', icon: <Users size={16} /> },
        { id: 'attendance', label: 'Attendance & Export', icon: <ClipboardCheck size={16} /> },
        { id: 'exams', label: 'Exams & Results', icon: <FileSpreadsheet size={16} /> },
        { id: 'timetable', label: 'Timetable Builder', icon: <Calendar size={16} /> },
        { id: 'fees', label: 'Fees & Payments', icon: <CreditCard size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
        { id: 'audit', label: 'Audit Logs', icon: <FileText size={16} /> },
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
          <small>{sections.length} active sections</small>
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
          <small>{allocations.length} subject allocations</small>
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
            <HorizontalBarChart
              title="Department-Wise Attendance %"
              subtitle="Live lecture attendance rate across branches"
              items={deptAttendanceBars}
              valueSuffix="%"
            />
          </div>

          <div className="charts-grid">
            <HorizontalBarChart
              title="Subject-Wise Exam Performance"
              subtitle="Average marks percentage across evaluated subjects"
              items={subjectPerfBars}
              valueSuffix="%"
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
                <p className="panel__sub">Create and manage engineering &amp; management branches</p>
              </div>
            </div>
            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await runMutation('/academic/departments', 'POST', deptForm, 'Department created.')) {
                  setDeptForm({ name: '', code: '' });
                }
              }}
            >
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
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Courses &amp; Subjects ({courses.length} Courses · {subjects.length} Subjects)</h2>
              </div>
            </div>
            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await runMutation(
                    '/academic/courses',
                    'POST',
                    { ...courseForm, durationYears: Number(courseForm.durationYears) },
                    'Course added.'
                  )
                ) {
                  setCourseForm((p) => ({ ...p, name: '', code: '' }));
                }
              }}
            >
              <select
                required
                value={courseForm.departmentId}
                onChange={(e) => setCourseForm((p) => ({ ...p, departmentId: e.target.value }))}
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
                ))}
              </select>
              <input
                placeholder="Course Name (e.g. B.Tech Robotics)"
                required
                value={courseForm.name}
                onChange={(e) => setCourseForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                placeholder="Code (e.g. BTECH-ROB)"
                required
                value={courseForm.code}
                onChange={(e) => setCourseForm((p) => ({ ...p, code: e.target.value }))}
              />
              <input
                type="number"
                min={1}
                max={6}
                value={courseForm.durationYears}
                onChange={(e) => setCourseForm((p) => ({ ...p, durationYears: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary">Add Course</button>
            </form>

            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await runMutation(
                    '/academic/subjects',
                    'POST',
                    { ...subjectForm, credits: Number(subjectForm.credits) },
                    'Subject added.'
                  )
                ) {
                  setSubjectForm((p) => ({ ...p, name: '', code: '' }));
                }
              }}
            >
              <select
                required
                value={subjectForm.courseId}
                onChange={(e) => setSubjectForm((p) => ({ ...p, courseId: e.target.value }))}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                ))}
              </select>
              <input
                placeholder="Subject Name"
                required
                value={subjectForm.name}
                onChange={(e) => setSubjectForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                placeholder="Code (e.g. KCS-601)"
                required
                value={subjectForm.code}
                onChange={(e) => setSubjectForm((p) => ({ ...p, code: e.target.value }))}
              />
              <button type="submit" className="btn btn--secondary">Add Subject</button>
            </form>
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Academic Sessions ({sessions.length}) &amp; Faculty Subject Allocation</h2>
              </div>
            </div>
            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await runMutation('/academic/sessions', 'POST', sessionForm, 'Academic session added.')) {
                  setSessionForm((p) => ({ ...p, name: '' }));
                }
              }}
            >
              <input
                placeholder="Session (e.g. 2027-28 Even Sem)"
                required
                value={sessionForm.name}
                onChange={(e) => setSessionForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                type="date"
                required
                value={sessionForm.startDate}
                onChange={(e) => setSessionForm((p) => ({ ...p, startDate: e.target.value }))}
              />
              <input
                type="date"
                required
                value={sessionForm.endDate}
                onChange={(e) => setSessionForm((p) => ({ ...p, endDate: e.target.value }))}
              />
              <button type="submit" className="btn btn--secondary">Add Session</button>
            </form>

            <form
              className="inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                runMutation('/faculty/allocations', 'POST', allocForm, 'Subject allocated to faculty.');
              }}
            >
              <select
                required
                value={allocForm.facultyId}
                onChange={(e) => setAllocForm((p) => ({ ...p, facultyId: e.target.value }))}
              >
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>{f.name} ({f.employee_code})</option>
                ))}
              </select>
              <select
                required
                value={allocForm.subjectId}
                onChange={(e) => setAllocForm((p) => ({ ...p, subjectId: e.target.value }))}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
                ))}
              </select>
              <select
                required
                value={allocForm.sectionId}
                onChange={(e) => setAllocForm((p) => ({ ...p, sectionId: e.target.value }))}
              >
                {sections.map((sec) => (
                  <option key={sec.section_id} value={sec.section_id}>{sec.section_name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn--primary">Allocate Subject</button>
            </form>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Faculty</th>
                    <th>Subject</th>
                    <th>Section</th>
                    <th>Session</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.faculty_name}</strong></td>
                      <td><code>{a.subject_code}</code> {a.subject_name}</td>
                      <td><span className="pill pill--active">{a.section_name}</span></td>
                      <td>{a.session_name}</td>
                    </tr>
                  ))}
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
              <p className="panel__sub">Create, filter, update status, delete, or export CSV</p>
            </div>
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              onClick={() =>
                downloadCsv(
                  `${activeSlug}-students.csv`,
                  ['Name', 'Enrollment #', 'Department', 'Email', 'Status'],
                  filteredStudents.map((s) => [
                    s.name,
                    s.enrollment_number,
                    s.department_name || 'General',
                    s.email,
                    s.status,
                  ])
                )
              }
            >
              <Download size={14} /> Export CSV
            </button>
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

          <form
            className="inline-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await runMutation(
                  '/students',
                  'POST',
                  { ...studentForm, departmentId: studentForm.departmentId || null },
                  'Student enrolled.'
                )
              ) {
                setStudentForm({ name: '', email: '', password: '', departmentId: '', enrollmentNumber: '' });
              }
            }}
          >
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
                  <th>Actions</th>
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
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() =>
                          runMutation(
                            `/students/${st.id}`,
                            'PATCH',
                            { status: st.status === 'active' ? 'inactive' : 'active' },
                            `Updated ${st.name} status.`
                          )
                        }
                      >
                        {st.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() =>
                          runMutation(`/students/${st.id}`, 'DELETE', null, `Removed ${st.name}.`)
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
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
          <form
            className="inline-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await runMutation(
                  '/faculty',
                  'POST',
                  { ...facultyForm, departmentId: facultyForm.departmentId || null },
                  'Faculty member added.'
                )
              ) {
                setFacultyForm({
                  name: '',
                  email: '',
                  password: '',
                  departmentId: '',
                  employeeCode: '',
                  designation: 'Assistant Professor',
                });
              }
            }}
          >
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
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.name}</strong></td>
                    <td><code>{f.employee_code}</code></td>
                    <td>{f.department_name || 'General'}</td>
                    <td>{f.designation}</td>
                    <td><span className={`pill pill--${f.status}`}>{f.status}</span></td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() =>
                          runMutation(
                            `/faculty/${f.id}`,
                            'PATCH',
                            { status: f.status === 'active' ? 'inactive' : 'active' },
                            `Updated ${f.name} status.`
                          )
                        }
                      >
                        {f.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() =>
                          runMutation(`/faculty/${f.id}`, 'DELETE', null, `Removed ${f.name}.`)
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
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
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              onClick={() =>
                downloadCsv(
                  `${activeSlug}-attendance-report.csv`,
                  ['Student', 'Enrollment #', 'Attended', 'Total Sessions', 'Percentage'],
                  attendanceSummary.map((r) => [
                    r.student_name,
                    r.enrollment_number,
                    r.attended_sessions,
                    r.total_sessions,
                    `${r.percentage}%`,
                  ])
                )
              }
            >
              <Download size={14} /> Export Attendance CSV
            </button>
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
        <>
          <section className="panel">
            <div className="panel__header">
              <h2>Examinations &amp; Result Publishing</h2>
            </div>
            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await runMutation('/exams', 'POST', examForm, 'Examination scheduled.')) {
                  setExamForm((p) => ({ ...p, name: '' }));
                }
              }}
            >
              <select
                required
                value={examForm.academicSessionId}
                onChange={(e) => setExamForm((p) => ({ ...p, academicSessionId: e.target.value }))}
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <input
                placeholder="Exam Title (e.g. AKTU End-Sem 2026)"
                required
                value={examForm.name}
                onChange={(e) => setExamForm((p) => ({ ...p, name: e.target.value }))}
              />
              <select
                value={examForm.examType}
                onChange={(e) => setExamForm((p) => ({ ...p, examType: e.target.value }))}
              >
                <option value="internal">Internal / PUT</option>
                <option value="sessional">Sessional</option>
                <option value="semester">University Semester</option>
              </select>
              <input
                type="date"
                value={examForm.startDate}
                onChange={(e) => setExamForm((p) => ({ ...p, startDate: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary">Create Exam</button>
            </form>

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
                          onClick={() =>
                            runMutation(
                              `/exams/${ex.id}/publish`,
                              'PATCH',
                              { isPublished: !ex.is_published },
                              'Exam publish status updated.'
                            )
                          }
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

          <section className="panel">
            <div className="panel__header">
              <h2>Evaluated Results ({examResults.length})</h2>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Exam</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {examResults.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.student_name}</strong></td>
                      <td>{r.exam_name}</td>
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
          <div className="panel__header">
            <h2>Weekly Academic Timetable</h2>
          </div>
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              runMutation(
                '/timetable/entries',
                'POST',
                { ...ttForm, dayOfWeek: Number(ttForm.dayOfWeek) },
                'Timetable entry added.'
              );
            }}
          >
            <select
              value={ttForm.sectionId}
              onChange={(e) => setTtForm((p) => ({ ...p, sectionId: e.target.value }))}
            >
              {sections.map((sec) => (
                <option key={sec.section_id} value={sec.section_id}>{sec.section_name}</option>
              ))}
            </select>
            <select
              value={ttForm.dayOfWeek}
              onChange={(e) => setTtForm((p) => ({ ...p, dayOfWeek: e.target.value }))}
            >
              {Object.entries(DAY_NAMES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <input
              type="time"
              value={ttForm.startTime}
              onChange={(e) => setTtForm((p) => ({ ...p, startTime: e.target.value }))}
            />
            <input
              type="time"
              value={ttForm.endTime}
              onChange={(e) => setTtForm((p) => ({ ...p, endTime: e.target.value }))}
            />
            <select
              value={ttForm.subjectId}
              onChange={(e) => setTtForm((p) => ({ ...p, subjectId: e.target.value }))}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
              ))}
            </select>
            <select
              value={ttForm.facultyId}
              onChange={(e) => setTtForm((p) => ({ ...p, facultyId: e.target.value }))}
            >
              {faculty.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
            <input
              placeholder="Room"
              value={ttForm.roomNumber}
              onChange={(e) => setTtForm((p) => ({ ...p, roomNumber: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Add Lecture Slot</button>
          </form>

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
            <h2>Fee Structures &amp; Student Ledger</h2>
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              onClick={() =>
                downloadCsv(
                  `${activeSlug}-fee-ledger.csv`,
                  ['Student', 'Enrollment #', 'Fee Title', 'Amount Due', 'Amount Paid', 'Status'],
                  fees.map((f) => [
                    f.student_name,
                    f.enrollment_number,
                    f.fee_title,
                    f.amount_due,
                    f.amount_paid,
                    f.status,
                  ])
                )
              }
            >
              <Download size={14} /> Export Fee CSV
            </button>
          </div>

          <form
            className="inline-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await runMutation(
                  '/fees/structures',
                  'POST',
                  { ...feeStructForm, amount: Number(feeStructForm.amount) },
                  'Fee structure created.'
                )
              ) {
                setFeeStructForm((p) => ({ ...p, title: '' }));
              }
            }}
          >
            <select
              value={feeStructForm.courseId}
              onChange={(e) => setFeeStructForm((p) => ({ ...p, courseId: e.target.value }))}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.code}</option>
              ))}
            </select>
            <input
              placeholder="Fee Title (e.g. Exam Fee 2026)"
              required
              value={feeStructForm.title}
              onChange={(e) => setFeeStructForm((p) => ({ ...p, title: e.target.value }))}
            />
            <input
              type="number"
              min={100}
              required
              value={feeStructForm.amount}
              onChange={(e) => setFeeStructForm((p) => ({ ...p, amount: e.target.value }))}
            />
            <button type="submit" className="btn btn--secondary">Create Fee Plan</button>
          </form>

          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              runMutation('/fees/assign', 'POST', assignFeeForm, 'Fee invoice assigned to student.');
            }}
          >
            <select
              value={assignFeeForm.studentId}
              onChange={(e) => setAssignFeeForm((p) => ({ ...p, studentId: e.target.value }))}
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>{st.name} ({st.enrollment_number})</option>
              ))}
            </select>
            <select
              value={assignFeeForm.feeStructureId}
              onChange={(e) => setAssignFeeForm((p) => ({ ...p, feeStructureId: e.target.value }))}
            >
              {feeStructures.map((fs) => (
                <option key={fs.id} value={fs.id}>{fs.title} (₹{fs.amount})</option>
              ))}
            </select>
            <button type="submit" className="btn btn--primary">Assign Fee Invoice</button>
          </form>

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
                          onClick={() => {
                            const remaining = Number(f.amount_due) - Number(f.amount_paid);
                            runMutation(
                              '/fees/payments',
                              'POST',
                              {
                                studentFeeId: f.id,
                                amount: remaining,
                                paymentMethod: 'UPI / Portal',
                                transactionRef: `TXN-${Date.now()}`,
                              },
                              `Recorded ₹${remaining} payment for ${f.student_name}.`
                            );
                          }}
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
          <form
            className="inline-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await runMutation('/notifications', 'POST', noticeForm, 'Announcement broadcasted.')) {
                setNoticeForm({ title: '', message: '' });
              }
            }}
          >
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

      {activeTab === 'audit' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Institution Audit Trail</h2>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Actor</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td><code>{log.action}</code></td>
                    <td>{log.resource_type}</td>
                    <td>{log.actor_email || 'System'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}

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
  IdCard,
  Layers,
  LayoutDashboard,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import ClassTimetableMatrix from '../components/ClassTimetableMatrix.jsx';
import PersonIdCardModal from '../components/PersonIdCardModal.jsx';
import { AttendanceTrendChart, HorizontalBarChart } from '../components/AnalyticsCharts.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { downloadCsv } from '../utils/exportCsv.js';
import { getAvatarDataUrl } from '../utils/avatar.js';

const PROGRAMS = ['ALL', 'B.Tech', 'Polytechnic', 'B.Ed', 'B.Com', 'D.Pharma', 'B.Pharma', 'Nursing'];

const DAY_NAMES = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

const WEEKLY_ATTENDANCE = [
  { label: 'Mon', value: 88 },
  { label: 'Tue', value: 90 },
  { label: 'Wed', value: 87 },
  { label: 'Thu', value: 92 },
  { label: 'Fri', value: 89 },
  { label: 'Sat', value: 86 },
];

export default function InstitutionAdminDashboard() {
  const { accessToken, institutionSlug, inspectInstitution } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedProgram, setSelectedProgram] = useState('ALL');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedPersonRole, setSelectedPersonRole] = useState('STUDENT');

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

  const [deptForm, setDeptForm] = useState({ programName: 'B.Tech', name: '', code: '' });
  const [courseForm, setCourseForm] = useState({ departmentId: '', name: '', code: '', durationYears: 4 });
  const [subjectForm, setSubjectForm] = useState({ courseId: '', name: '', code: '', credits: 4 });
  const [allocForm, setAllocForm] = useState({ facultyId: '', subjectId: '', sectionId: '', academicSessionId: '' });
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    password: '',
    departmentId: '',
    enrollmentNumber: '',
    admissionDate: '',
  });
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState(
    'name,email,enrollmentNumber,departmentCode,password,admissionDate\nRiya Verma,riya.verma@mgimt.edu.in,2306490100045,CSE-AI,Student@123,2023-08-14'
  );
  const [bulkReport, setBulkReport] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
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
    startTime: '09:05',
    endTime: '10:05',
    subjectId: '',
    facultyId: '',
    roomNumber: 'Block-1',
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

  const parseCsvStudents = (rawText) => {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return [];
    const firstCols = lines[0].split(',').map((c) => c.trim().toLowerCase());
    const hasHeader = firstCols.includes('email') || firstCols.includes('name');
    const headers = hasHeader
      ? firstCols
      : ['name', 'email', 'enrollmentnumber', 'departmentcode', 'password', 'admissiondate'];
    const dataLines = hasHeader ? lines.slice(1) : lines;

    return dataLines
      .map((line) => {
        const cols = line.split(',').map((c) => c.trim());
        const getCol = (key, fallbackIdx) => {
          const idx = headers.indexOf(key.toLowerCase());
          return (idx >= 0 ? cols[idx] : cols[fallbackIdx]) || '';
        };
        const admissionDateRaw = getCol('admissiondate', 5);
        return {
          name: getCol('name', 0),
          email: getCol('email', 1),
          enrollmentNumber: getCol('enrollmentnumber', 2),
          departmentCode: getCol('departmentcode', 3) || null,
          password: getCol('password', 4) || 'Student@123',
          admissionDate: /^\d{4}-\d{2}-\d{2}$/.test(admissionDateRaw) ? admissionDateRaw : null,
        };
      })
      .filter((row) => row.name && row.email && row.enrollmentNumber);
  };

  const handleBulkCsvFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkCsvText(text);
    setBulkReport(null);
  };

  const handleBulkImportSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setBulkReport(null);
    const parsed = parseCsvStudents(bulkCsvText);
    if (parsed.length === 0) {
      setError('No valid CSV rows found. Include columns: name,email,enrollmentNumber,departmentCode,password,admissionDate');
      return;
    }
    setBulkLoading(true);
    try {
      const res = await apiRequest('/students/bulk', {
        method: 'POST',
        token: accessToken,
        institutionId: targetInstitutionId,
        body: { students: parsed },
      });
      setBulkReport(res);
      setSuccessMsg(`Imported ${res.createdCount} student(s)${res.failedCount ? `, ${res.failedCount} skipped` : ''}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Bulk CSV import failed');
    } finally {
      setBulkLoading(false);
    }
  };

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
    profile?.name ||
    inspectInstitution?.name ||
    'M.G. Institute of Management & Technology, Banthara - Lucknow';

  const visibleDepartments =
    selectedProgram === 'ALL'
      ? departments
      : departments.filter((d) => (d.program_name || 'B.Tech') === selectedProgram);

  const visibleCourses =
    selectedProgram === 'ALL'
      ? courses
      : courses.filter((c) => (c.program_name || 'B.Tech') === selectedProgram);

  const visibleSections =
    selectedProgram === 'ALL'
      ? sections
      : sections.filter((s) => (s.program_name || 'B.Tech') === selectedProgram);

  const filteredStudents = students.filter((st) => {
    const matchesProgram =
      selectedProgram === 'ALL' || (st.program_name || 'B.Tech') === selectedProgram;
    const matchesDept = deptFilter === 'ALL' || st.department_code === deptFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      st.name.toLowerCase().includes(q) ||
      st.enrollment_number.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q);
    return matchesProgram && matchesDept && matchesQuery;
  });

  const programCounts = PROGRAMS.filter((p) => p !== 'ALL').map((prog) => ({
    label: prog,
    value: students.filter((s) => (s.program_name || 'B.Tech') === prog).length,
  }));

  const deptAttendanceBars = (overview?.departmentAttendance || []).map((d) => ({
    label: `${d.code} — ${d.name}`,
    value: d.percentage,
    color: d.percentage < 75 ? '#ef4444' : 'linear-gradient(90deg, #10b981, #06b6d4)',
  }));

  const lowAttendance = attendanceSummary.filter((row) => row.total_sessions > 0 && row.percentage < 75);

  return (
    <DashboardLayout
      title={activeName}
      subtitle="MGIMT Admin Console · Separate Courses, Branches, Time Tables & Digital ID Cards"
      institutionSlug={activeSlug}
      institutionName={activeName}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Courses & Overview', icon: <LayoutDashboard size={16} /> },
        { id: 'departments', label: 'Departments & Courses', icon: <Layers size={16} /> },
        { id: 'students', label: 'Students & ID Cards', icon: <GraduationCap size={16} /> },
        { id: 'faculty', label: 'Faculty & Staff', icon: <Users size={16} /> },
        { id: 'timetable', label: 'Class Time Table', icon: <Calendar size={16} /> },
        { id: 'attendance', label: 'Attendance Reports', icon: <ClipboardCheck size={16} /> },
        { id: 'exams', label: 'Exams & Results', icon: <FileSpreadsheet size={16} /> },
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
            <span>Academic Programs</span>
            <span className="stat-icon stat-icon--indigo"><BookOpen size={18} /></span>
          </div>
          <strong>7 Courses</strong>
          <small>{departments.length} separate departments</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Enrolled Students</span>
            <span className="stat-icon stat-icon--cyan"><GraduationCap size={18} /></span>
          </div>
          <strong>{students.length}</strong>
          <small>Click any row for Photo ID Card</small>
        </div>
        <div className="stat-card">
          <div className="stat-card__top">
            <span>Faculty Members</span>
            <span className="stat-icon stat-icon--amber"><Users size={18} /></span>
          </div>
          <strong>{faculty.length}</strong>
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
                <h2>Academic Courses → Separate Departments Explorer</h2>
                <p className="panel__sub">
                  Select any Course (B.Tech, Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma, Nursing)
                  to view its dedicated branches
                </p>
              </div>
            </div>

            <div className="filter-pills" style={{ marginBottom: 16 }}>
              {PROGRAMS.map((prog) => (
                <button
                  key={prog}
                  type="button"
                  className={`filter-pill ${selectedProgram === prog ? 'filter-pill--active' : ''}`}
                  onClick={() => {
                    setSelectedProgram(prog);
                    setDeptFilter('ALL');
                  }}
                >
                  {prog === 'ALL' ? 'All 7 Courses' : prog}
                </button>
              ))}
            </div>

            <div className="dept-cards-grid">
              {visibleDepartments.map((d) => {
                const count = students.filter((s) => s.department_id === d.id).length;
                return (
                  <button
                    key={d.id}
                    type="button"
                    className="dept-card"
                    onClick={() => {
                      setDeptFilter(d.code);
                      setActiveTab('students');
                    }}
                  >
                    <div className="dept-card__badges">
                      <span className="dept-card__prog">{d.program_name || 'B.Tech'}</span>
                      <span className="dept-card__code">{d.code}</span>
                    </div>
                    <strong>{d.name}</strong>
                    <small>{count} students enrolled</small>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="charts-grid">
            <HorizontalBarChart
              title="Course-Wise Student Distribution"
              subtitle="B.Tech, Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma & Nursing"
              items={programCounts}
              valueSuffix=" students"
            />
            <HorizontalBarChart
              title="Branch-Wise Attendance %"
              subtitle="Live lecture attendance rate across departments"
              items={deptAttendanceBars}
              valueSuffix="%"
            />
          </div>

          <AttendanceTrendChart
            title="Weekly Campus Attendance"
            subtitle="Daily attendance consistency across MGIMT Banthara-Lucknow"
            points={WEEKLY_ATTENDANCE}
          />
        </>
      )}

      {activeTab === 'departments' && (
        <>
          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Departments by Course ({visibleDepartments.length})</h2>
                <p className="panel__sub">Add branches under B.Tech, Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma, or Nursing</p>
              </div>
              <div className="filter-pills">
                {PROGRAMS.map((prog) => (
                  <button
                    key={prog}
                    type="button"
                    className={`filter-pill ${selectedProgram === prog ? 'filter-pill--active' : ''}`}
                    onClick={() => setSelectedProgram(prog)}
                  >
                    {prog}
                  </button>
                ))}
              </div>
            </div>

            <form
              className="inline-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await runMutation('/academic/departments', 'POST', deptForm, 'Department created.')) {
                  setDeptForm((p) => ({ ...p, name: '', code: '' }));
                }
              }}
            >
              <select
                value={deptForm.programName}
                onChange={(e) => setDeptForm((p) => ({ ...p, programName: e.target.value }))}
              >
                {PROGRAMS.filter((p) => p !== 'ALL').map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <input
                placeholder="Branch / Department Name"
                required
                value={deptForm.name}
                onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                placeholder="Code (e.g. BTECH-IOT)"
                required
                value={deptForm.code}
                onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary">Add Department</button>
            </form>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course / Program</th>
                    <th>Code</th>
                    <th>Department Name</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDepartments.map((d) => (
                    <tr key={d.id}>
                      <td><span className="dept-card__prog">{d.program_name}</span></td>
                      <td><code>{d.code}</code></td>
                      <td><strong>{d.name}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Courses ({visibleCourses.length}) &amp; Sections ({visibleSections.length})</h2>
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
                  <option key={d.id} value={d.id}>{d.program_name} · {d.code}</option>
                ))}
              </select>
              <input
                placeholder="Course Name"
                required
                value={courseForm.name}
                onChange={(e) => setCourseForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                placeholder="Course Code"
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
                placeholder="Subject Code"
                required
                value={subjectForm.code}
                onChange={(e) => setSubjectForm((p) => ({ ...p, code: e.target.value }))}
              />
              <button type="submit" className="btn btn--secondary">Add Subject</button>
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
                  <option key={f.id} value={f.id}>{f.name}</option>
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
              <button type="submit" className="btn btn--secondary">Allocate Subject</button>
            </form>
          </section>
        </>
      )}

      {activeTab === 'students' && (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h2>Students Directory ({filteredStudents.length})</h2>
              <p className="panel__sub">Click any student row to open their Photo Digital ID Card</p>
            </div>
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              onClick={() =>
                downloadCsv(
                  `${activeSlug}-students.csv`,
                  ['Name', 'Enrollment #', 'Course', 'Department', 'Email', 'Status'],
                  filteredStudents.map((s) => [
                    s.name,
                    s.enrollment_number,
                    s.program_name || 'B.Tech',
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
              {PROGRAMS.map((prog) => (
                <button
                  key={prog}
                  type="button"
                  className={`filter-pill ${selectedProgram === prog ? 'filter-pill--active' : ''}`}
                  onClick={() => {
                    setSelectedProgram(prog);
                    setDeptFilter('ALL');
                  }}
                >
                  {prog === 'ALL' ? 'All Courses' : prog}
                </button>
              ))}
            </div>
            <input
              className="search-input"
              placeholder="Search student or enrollment no..."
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
                  {
                    ...studentForm,
                    departmentId: studentForm.departmentId || null,
                    admissionDate: studentForm.admissionDate || null,
                  },
                  'Student enrolled.'
                )
              ) {
                setStudentForm({
                  name: '',
                  email: '',
                  password: '',
                  departmentId: '',
                  enrollmentNumber: '',
                  admissionDate: '',
                });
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
              <option value="">Select Course &amp; Branch</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.program_name} · {d.code} — {d.name}</option>
              ))}
            </select>
            <input
              placeholder="Enrollment / Roll No."
              required
              value={studentForm.enrollmentNumber}
              onChange={(e) => setStudentForm((p) => ({ ...p, enrollmentNumber: e.target.value }))}
            />
            <input
              type="date"
              title="Admission Date (optional)"
              value={studentForm.admissionDate}
              onChange={(e) => setStudentForm((p) => ({ ...p, admissionDate: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Password (8+ chars)"
              required
              minLength={8}
              value={studentForm.password}
              onChange={(e) => setStudentForm((p) => ({ ...p, password: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Enroll Student</button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setBulkOpen((prev) => !prev)}
            >
              <FileSpreadsheet size={15} /> {bulkOpen ? 'Hide Bulk CSV' : 'Bulk CSV Import'}
            </button>
          </form>

          {bulkOpen && (
            <form className="bulk-csv-box" onSubmit={handleBulkImportSubmit}>
              <div className="bulk-csv-box__head">
                <div>
                  <h4>Bulk Import Students via CSV</h4>
                  <p className="subtitle">
                    Columns: <code>name,email,enrollmentNumber,departmentCode,password,admissionDate</code>
                  </p>
                </div>
                <div className="filter-pills">
                  <label className="btn btn--sm btn--secondary" style={{ cursor: 'pointer' }}>
                    Choose .CSV File
                    <input type="file" accept=".csv,text/csv" hidden onChange={handleBulkCsvFile} />
                  </label>
                  <button
                    type="button"
                    className="btn btn--sm btn--secondary"
                    onClick={() =>
                      downloadCsv(
                        'edutrack-students-template.csv',
                        ['name', 'email', 'enrollmentNumber', 'departmentCode', 'password', 'admissionDate'],
                        [['Riya Verma', 'riya.verma@college.edu.in', '2306490100045', 'CSE-AI', 'Student@123', '2023-08-14']]
                      )
                    }
                  >
                    <Download size={14} /> Sample CSV
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                className="bulk-csv-textarea"
                value={bulkCsvText}
                onChange={(e) => setBulkCsvText(e.target.value)}
              />
              <div className="bulk-csv-box__foot">
                <span className="subtitle">
                  Ready rows detected: <strong>{parseCsvStudents(bulkCsvText).length}</strong>
                </span>
                <button type="submit" className="btn btn--primary btn--sm" disabled={bulkLoading}>
                  {bulkLoading ? 'Importing...' : 'Import Students Now'}
                </button>
              </div>
              {bulkReport && bulkReport.errors?.length > 0 && (
                <div className="alert alert--error" style={{ marginTop: 8 }}>
                  Skipped {bulkReport.failedCount} row(s):{' '}
                  {bulkReport.errors.map((err) => `Row ${err.row} (${err.email}: ${err.error})`).join(' · ')}
                </div>
              )}
            </form>
          )}

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student (Click for ID)</th>
                  <th>Enrollment #</th>
                  <th>Course</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((st) => (
                  <tr
                    key={st.id}
                    className="clickable-row"
                    onClick={() => {
                      setSelectedPerson(st);
                      setSelectedPersonRole('STUDENT');
                    }}
                  >
                    <td>
                      <div className="inst-cell">
                        <img src={getAvatarDataUrl(st.name, st.photo_url)} alt={st.name} className="avatar-thumb" />
                        <div>
                          <strong>{st.name}</strong>
                          <div className="inst-cell__sub">{st.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><code>{st.enrollment_number}</code></td>
                    <td><span className="dept-card__prog">{st.program_name || 'B.Tech'}</span></td>
                    <td>{st.department_name || 'General'}</td>
                    <td><span className={`pill pill--${st.status}`}>{st.status}</span></td>
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() => {
                          setSelectedPerson(st);
                          setSelectedPersonRole('STUDENT');
                        }}
                      >
                        <IdCard size={13} /> ID Card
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
            <div>
              <h2>Faculty Directory ({faculty.length})</h2>
              <p className="panel__sub">Click any faculty member to open their Digital Faculty ID Card</p>
            </div>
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
              <option value="">Select Course &amp; Branch</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.program_name} · {d.code}</option>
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
              placeholder="Password (8+ chars)"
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
                  <th>Faculty (Click for ID)</th>
                  <th>Employee Code</th>
                  <th>Course / Dept</th>
                  <th>Designation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr
                    key={f.id}
                    className="clickable-row"
                    onClick={() => {
                      setSelectedPerson(f);
                      setSelectedPersonRole('FACULTY');
                    }}
                  >
                    <td>
                      <div className="inst-cell">
                        <img src={getAvatarDataUrl(f.name, f.photo_url)} alt={f.name} className="avatar-thumb" />
                        <div>
                          <strong>{f.name}</strong>
                          <div className="inst-cell__sub">{f.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><code>{f.employee_code}</code></td>
                    <td>{f.program_name || 'B.Tech'} · {f.department_name || 'General'}</td>
                    <td>{f.designation}</td>
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() => {
                          setSelectedPerson(f);
                          setSelectedPersonRole('FACULTY');
                        }}
                      >
                        <IdCard size={13} /> ID Card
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

      {activeTab === 'timetable' && (
        <section className="panel">
          <ClassTimetableMatrix entries={timetable} sections={sections} />

          <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Add / Update Lecture Slot</h3>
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
                  <option key={sec.section_id} value={sec.section_id}>
                    {sec.program_name} — {sec.section_name}
                  </option>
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
                  <th>Enrollment #</th>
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
                placeholder="Exam Title"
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
              placeholder="Fee Title"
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

      <PersonIdCardModal
        person={selectedPerson}
        roleLabel={selectedPersonRole}
        institutionSlug={activeSlug}
        onClose={() => setSelectedPerson(null)}
      />
    </DashboardLayout>
  );
}

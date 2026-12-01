import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function InstitutionAdminDashboard() {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [exams, setExams] = useState([]);
  const [fees, setFees] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');

  const [deptForm, setDeptForm] = useState({ name: '', code: '' });
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    password: '',
    enrollmentNumber: '',
  });
  const [facultyForm, setFacultyForm] = useState({
    name: '',
    email: '',
    password: '',
    employeeCode: '',
    designation: 'Assistant Professor',
  });
  const [noticeForm, setNoticeForm] = useState({ title: '', message: '' });

  const loadAll = async () => {
    try {
      const [ov, dept, stu, fac, ex, fe, tt, notif] = await Promise.all([
        apiRequest('/analytics/overview', { token: accessToken }),
        apiRequest('/academic/departments', { token: accessToken }),
        apiRequest('/students', { token: accessToken }),
        apiRequest('/faculty', { token: accessToken }),
        apiRequest('/exams', { token: accessToken }),
        apiRequest('/fees/student-fees', { token: accessToken }),
        apiRequest('/timetable', { token: accessToken }),
        apiRequest('/notifications', { token: accessToken }),
      ]);
      setOverview(ov.overview);
      setDepartments(dept.departments || []);
      setStudents(stu.students || []);
      setFaculty(fac.faculty || []);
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
  }, []);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/academic/departments', {
        method: 'POST',
        token: accessToken,
        body: deptForm,
      });
      setDeptForm({ name: '', code: '' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/students', {
        method: 'POST',
        token: accessToken,
        body: studentForm,
      });
      setStudentForm({ name: '', email: '', password: '', enrollmentNumber: '' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateFaculty = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/faculty', {
        method: 'POST',
        token: accessToken,
        body: facultyForm,
      });
      setFacultyForm({
        name: '',
        email: '',
        password: '',
        employeeCode: '',
        designation: 'Assistant Professor',
      });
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
        body: { isPublished: !exam.is_published },
      });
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
        body: noticeForm,
      });
      setNoticeForm({ title: '', message: '' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Institution Admin Dashboard"
      subtitle="Manage departments, students, faculty, exams, fees, and announcements"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
        { id: 'departments', label: 'Departments', icon: <BookOpen size={16} /> },
        { id: 'students', label: 'Students', icon: <GraduationCap size={16} /> },
        { id: 'faculty', label: 'Faculty', icon: <Users size={16} /> },
        { id: 'exams', label: 'Exams', icon: <FileSpreadsheet size={16} /> },
        { id: 'timetable', label: 'Timetable', icon: <Calendar size={16} /> },
        { id: 'fees', label: 'Fee Records', icon: <CreditCard size={16} /> },
        { id: 'notifications', label: 'Announcements', icon: <Bell size={16} /> },
      ]}
    >
      {error && <div className="alert alert--error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Departments</span>
          <strong>{overview?.departmentsCount ?? departments.length}</strong>
        </div>
        <div className="stat-card">
          <span>Students</span>
          <strong>{overview?.studentsCount ?? students.length}</strong>
        </div>
        <div className="stat-card">
          <span>Faculty</span>
          <strong>{overview?.facultyCount ?? faculty.length}</strong>
        </div>
        <div className="stat-card">
          <span>Avg Attendance</span>
          <strong>{overview?.averageAttendancePct ?? 0}%</strong>
        </div>
      </div>

      {activeTab === 'departments' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Departments</h2>
          </div>
          <form className="inline-form" onSubmit={handleCreateDepartment}>
            <input
              placeholder="Department Name (e.g. Computer Science)"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              placeholder="Code (e.g. CSE)"
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
            />
            <button type="submit" className="btn btn--primary">Add Department</button>
          </form>
          <ul className="simple-list">
            {departments.map((d) => (
              <li key={d.id}>
                <strong>{d.name}</strong> <code>{d.code}</code>
              </li>
            ))}
          </ul>
        </section>
      )}

      {activeTab === 'students' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Students Directory</h2>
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
            <input
              placeholder="Enrollment No."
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
                  <th>Enrollment #</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => (
                  <tr key={st.id}>
                    <td>{st.name}</td>
                    <td><code>{st.enrollment_number}</code></td>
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
            <h2>Faculty Directory</h2>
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
                  <th>Designation</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td><code>{f.employee_code}</code></td>
                    <td>{f.designation}</td>
                    <td>{f.email}</td>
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
            <h2>Examinations</h2>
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
                    <td>{ex.name}</td>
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
                {exams.length === 0 && (
                  <tr><td colSpan="5" className="empty-cell">No exams scheduled yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'timetable' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Timetable Schedule</h2>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Section</th>
                  <th>Faculty</th>
                  <th>Room</th>
                </tr>
              </thead>
              <tbody>
                {timetable.map((t) => (
                  <tr key={t.id}>
                    <td>Day {t.day_of_week}</td>
                    <td>{t.start_time} - {t.end_time}</td>
                    <td>{t.subject_name}</td>
                    <td>{t.section_name}</td>
                    <td>{t.faculty_name}</td>
                    <td>{t.room_number || '-'}</td>
                  </tr>
                ))}
                {timetable.length === 0 && (
                  <tr><td colSpan="6" className="empty-cell">No timetable entries configured yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'fees' && (
        <section className="panel">
          <div className="panel__header">
            <h2>Student Fee Records</h2>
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
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f.id}>
                    <td>{f.student_name}</td>
                    <td>{f.fee_title}</td>
                    <td>₹{f.amount_due}</td>
                    <td>₹{f.amount_paid}</td>
                    <td><span className={`pill pill--${f.status === 'paid' ? 'active' : 'pending'}`}>{f.status}</span></td>
                  </tr>
                ))}
                {fees.length === 0 && (
                  <tr><td colSpan="5" className="empty-cell">No fee records found.</td></tr>
                )}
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

      {activeTab === 'overview' && (
        <section className="panel">
          <h2>Tenant Isolation Active</h2>
          <p className="subtitle">
            All departments, students, faculty, attendance, exams, fees, and announcements execute
            inside PostgreSQL Row-Level Security (`app.current_institution_id`) scoped strictly to
            your institution.
          </p>
        </section>
      )}
    </DashboardLayout>
  );
}

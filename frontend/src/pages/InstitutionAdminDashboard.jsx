import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, LayoutDashboard, Users } from 'lucide-react';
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

  const loadAll = async () => {
    try {
      const [ov, dept, stu, fac] = await Promise.all([
        apiRequest('/analytics/overview', { token: accessToken }),
        apiRequest('/academic/departments', { token: accessToken }),
        apiRequest('/students', { token: accessToken }),
        apiRequest('/faculty', { token: accessToken }),
      ]);
      setOverview(ov.overview);
      setDepartments(dept.departments || []);
      setStudents(stu.students || []);
      setFaculty(fac.faculty || []);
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

  return (
    <DashboardLayout
      title="Institution Admin Dashboard"
      subtitle="Manage departments, students, faculty, and academic operations"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
        { id: 'departments', label: 'Departments', icon: <BookOpen size={16} /> },
        { id: 'students', label: 'Students', icon: <GraduationCap size={16} /> },
        { id: 'faculty', label: 'Faculty', icon: <Users size={16} /> },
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

      {activeTab === 'overview' && (
        <section className="panel">
          <h2>Tenant Isolation Active</h2>
          <p className="subtitle">
            All departments, students, faculty, and attendance queries execute inside PostgreSQL
            Row-Level Security (`app.current_institution_id`) scoped strictly to your institution.
          </p>
        </section>
      )}
    </DashboardLayout>
  );
}

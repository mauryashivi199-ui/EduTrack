import RoleCard from '../components/RoleCard.jsx';

const ROLES = [
  {
    title: 'Super Admin',
    scope: 'Platform-Wide',
    modules: [
      'Institution registration & approval',
      'Subscription plans & tenant limits',
      'Platform-wide analytics & audit logs',
    ],
  },
  {
    title: 'Institution Admin',
    scope: 'Tenant Isolated',
    modules: [
      'Students, Faculty, Departments & Courses',
      'Timetables, Exams & Fee Management',
      'Attendance Reports & Exports',
    ],
  },
  {
    title: 'Faculty',
    scope: 'Assigned Classes',
    modules: [
      'Daily attendance marking',
      'Marks entry & assignments',
      'Student performance & announcements',
    ],
  },
  {
    title: 'Student',
    scope: 'Personal Portal',
    modules: [
      'Attendance percentage & timetable',
      'Subject-wise marks & exam results',
      'Assignments, fee status & reports',
    ],
  },
];

export default function LandingDashboard() {
  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Multi-Tenant Cloud ERP</p>
        <h1>EduTrack SaaS Platform</h1>
        <p className="subtitle">
          Centralized multi-institution management powered by React, Node.js, PostgreSQL RLS, and
          AWS.
        </p>
      </header>
      <section className="grid">
        {ROLES.map((role) => (
          <RoleCard key={role.title} {...role} />
        ))}
      </section>
    </main>
  );
}

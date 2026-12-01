import { Link } from 'react-router-dom';
import RoleCard from '../components/RoleCard.jsx';
import InstitutionCrest from '../components/InstitutionCrest.jsx';
import { AKTU_INSTITUTIONS_META } from '../data/aktuInstitutions.js';

const ROLES = [
  {
    title: 'Super Admin',
    scope: 'Platform-Wide',
    modules: [
      'AKTU college registration & approval',
      'Subscription plans & tenant limits',
      'Cross-campus analytics & audit logs',
    ],
  },
  {
    title: 'Institution Admin',
    scope: 'Tenant Isolated',
    modules: [
      'Students, Faculty, Departments & Courses',
      'Timetables, Exams & Fee Management',
      'Attendance Reports & Announcements',
    ],
  },
  {
    title: 'Faculty',
    scope: 'Assigned Classes',
    modules: [
      'Daily attendance & 75% threshold alerts',
      'Marks entry & assignments',
      'Student performance & announcements',
    ],
  },
  {
    title: 'Student',
    scope: 'Personal Portal',
    modules: [
      'Attendance percentage & timetable',
      'Subject-wise marks & AKTU results',
      'Assignments, fee status & notifications',
    ],
  },
];

export default function LandingDashboard() {
  const colleges = Object.entries(AKTU_INSTITUTIONS_META);

  return (
    <main className="page">
      <header className="hero hero--featured">
        <div className="hero__brand">
          <InstitutionCrest slug="mgimt" name="MGIMT College, Lucknow" size={64} />
          <div>
            <p className="eyebrow">Multi-Tenant Cloud ERP · AKTU Lucknow</p>
            <h1>EduTrack SaaS Platform</h1>
            <p className="subtitle">
              Centralized multi-institution management for MGIMT Lucknow and partner AKTU colleges —
              powered by React, Node.js, PostgreSQL Row-Level Security, Docker, and AWS.
            </p>
          </div>
        </div>
        <div className="hero__actions">
          <Link to="/login" className="btn btn--primary">
            Sign In / Launch All Dashboards
          </Link>
          <Link to="/register" className="btn btn--secondary">
            Register New College
          </Link>
        </div>
      </header>

      <section className="campus-strip">
        <p className="campus-strip__title">Featured AKTU Lucknow Partner Institutions</p>
        <div className="campus-strip__grid">
          {colleges.map(([slug, meta]) => (
            <div key={slug} className="campus-chip">
              <InstitutionCrest slug={slug} name={meta.fullName} size={36} />
              <div>
                <strong>{meta.shortName} Lucknow</strong>
                <span>{meta.aktuCode}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid">
        {ROLES.map((role) => (
          <RoleCard key={role.title} {...role} />
        ))}
      </section>
    </main>
  );
}

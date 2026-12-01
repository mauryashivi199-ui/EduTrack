import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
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
      'CSE, IT, CE, ME, EE, MBA & BTE departments',
      'Sections, Timetables, Exams & Fee Management',
      'Attendance Reports & Announcements',
    ],
  },
  {
    title: 'Faculty',
    scope: 'Assigned Classes',
    modules: [
      'Interactive daily attendance marking',
      'Marks entry & assignments creation',
      'Student 75% threshold alerts & notices',
    ],
  },
  {
    title: 'Student',
    scope: 'Personal Portal',
    modules: [
      'Attendance percentage & weekly timetable',
      'Subject-wise marks & AKTU results',
      'Assignment submission, fees & notifications',
    ],
  },
];

export default function LandingDashboard() {
  const colleges = Object.entries(AKTU_INSTITUTIONS_META);

  return (
    <main className="page">
      <header className="hero hero--featured">
        <div className="hero__brand">
          <div className="edutrack-logo-mark">
            <GraduationCap size={32} />
          </div>
          <div>
            <p className="eyebrow">Multi-Tenant Cloud ERP Platform</p>
            <h1>EduTrack SaaS</h1>
            <p className="subtitle">
              Centralized multi-institution management built with React, Node.js, PostgreSQL
              Row-Level Security, Docker, and AWS — serving M.G. Institute of Management &amp;
              Technology (MGIMT) and AKTU Lucknow campuses.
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
        <p className="campus-strip__title">Onboarded AKTU Lucknow Partner Colleges</p>
        <div className="campus-strip__grid">
          {colleges.map(([slug, meta]) => (
            <div key={slug} className="campus-chip">
              <InstitutionCrest slug={slug} name={meta.fullName} size={42} />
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

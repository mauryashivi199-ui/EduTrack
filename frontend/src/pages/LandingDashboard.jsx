import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  Cloud,
  Database,
  GraduationCap,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import RoleCard from '../components/RoleCard.jsx';
import InstitutionCrest from '../components/InstitutionCrest.jsx';
import { AKTU_INSTITUTIONS_META } from '../data/aktuInstitutions.js';

const ROLES = [
  {
    title: 'Super Admin',
    scope: 'Platform-Wide',
    icon: <ShieldCheck size={17} />,
    modules: [
      'AKTU college registration & approval',
      'Subscription plans & tenant limits',
      'Cross-campus analytics & audit logs',
    ],
  },
  {
    title: 'Institution Admin',
    scope: 'Tenant Isolated',
    icon: <Building2 size={17} />,
    modules: [
      'CSE, IT, CE, ME, EE, MBA & BTE branches',
      'Sections, Timetables, Exams & Fees',
      'Attendance Reports & Announcements',
    ],
  },
  {
    title: 'Faculty',
    scope: 'Assigned Classes',
    icon: <Users size={17} />,
    modules: [
      'Interactive daily attendance marking',
      'Marks entry & assignments creation',
      'Student 75% threshold alerts & notices',
    ],
  },
  {
    title: 'Student',
    scope: 'Personal Portal',
    icon: <GraduationCap size={17} />,
    modules: [
      'Attendance percentage & timetable',
      'Subject-wise marks & AKTU results',
      'Assignment submission, fees & alerts',
    ],
  },
];

const ARCH_FEATURES = [
  {
    icon: <Lock size={18} />,
    title: 'PostgreSQL Row-Level Security',
    desc: 'Enforced via non-superuser edutrack_api role so no college can ever read sibling tenant rows.',
  },
  {
    icon: <Cloud size={18} />,
    title: 'AWS + Terraform IaC',
    desc: 'Private RDS & EC2 Auto Scaling behind ALB, S3 + CloudFront CDN, Secrets Manager & CloudWatch.',
  },
  {
    icon: <Database size={18} />,
    title: 'CI/CD Automated Delivery',
    desc: 'GitHub Actions OIDC builds & Trivy scans to ECR, paired with Jenkins SSM staging & prod gates.',
  },
  {
    icon: <Bot size={18} />,
    title: 'EduBot AI Copilot',
    desc: 'Role-scoped AI assistant answering live campus attendance, fee, result, and architecture queries.',
  },
];

export default function LandingDashboard() {
  const colleges = Object.entries(AKTU_INSTITUTIONS_META);

  return (
    <div className="landing-wrapper">
      <nav className="top-navbar">
        <div className="top-navbar__inner">
          <Link to="/" className="nav-brand">
            <span className="nav-brand__icon">
              <GraduationCap size={20} />
            </span>
            <div>
              <strong>EduTrack</strong>
              <span>Cloud SaaS ERP</span>
            </div>
          </Link>

          <div className="nav-links">
            <a href="#campuses">AKTU Campuses</a>
            <a href="#portals">Role Portals</a>
            <a href="#architecture">Cloud &amp; AI</a>
          </div>

          <div className="nav-actions">
            <Link to="/login" className="btn btn--secondary btn--sm">
              Sign In
            </Link>
            <Link to="/register" className="btn btn--primary btn--sm">
              Register College
            </Link>
          </div>
        </div>
      </nav>

      <main className="page">
        <header className="hero-split">
          <div className="hero-split__left">
            <span className="hero-pill">
              <span className="live-dot" /> Production Multi-Tenant SaaS · PostgreSQL RLS + AWS
            </span>
            <h1>
              Enterprise Campus ERP Built for{' '}
              <span className="text-gradient">Multiple Institutions</span>
            </h1>
            <p className="hero-split__lead">
              A unified cloud platform where AKTU &amp; BTE institutions like{' '}
              <strong>M.G. Institute of Management &amp; Technology (MGIMT), Lucknow</strong>{' '}
              manage departments, attendance, exams, fees, and AI-powered insights inside strictly
              isolated tenant workspaces.
            </p>

            <div className="hero__actions">
              <Link to="/login" className="btn btn--primary btn--lg">
                Launch Live Dashboards <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="btn btn--secondary btn--lg">
                Onboard Your Institution
              </Link>
            </div>

            <div className="hero-metrics">
              <div>
                <strong>13+</strong>
                <span>Academic Branches</span>
              </div>
              <div>
                <strong>6</strong>
                <span>AKTU Lucknow Campuses</span>
              </div>
              <div>
                <strong>4</strong>
                <span>Isolated Role Portals</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>PostgreSQL RLS Guarded</span>
              </div>
            </div>
          </div>

          <aside className="hero-preview" aria-label="Live Campus Preview">
            <div className="hero-preview__header">
              <div className="hero-preview__inst">
                <InstitutionCrest slug="mgimt" name="MGIMT Lucknow" size={44} />
                <div>
                  <strong>MGIMT College, Lucknow</strong>
                  <span>AKTU Code: 649 · BTE Code: 2288</span>
                </div>
              </div>
              <span className="preview-badge">RLS Active</span>
            </div>

            <div className="hero-preview__kpis">
              <div className="preview-kpi">
                <span>Departments</span>
                <strong>13</strong>
              </div>
              <div className="preview-kpi">
                <span>Attendance</span>
                <strong>87.4%</strong>
              </div>
              <div className="preview-kpi">
                <span>Active Sections</span>
                <strong>13</strong>
              </div>
            </div>

            <div className="hero-preview__branches">
              {['CSE', 'IT', 'CE', 'ME', 'EE', 'ECE', 'AIML', 'DS', 'MBA', 'MCA', 'POLY'].map(
                (b) => (
                  <span key={b} className="preview-branch-tag">
                    {b}
                  </span>
                )
              )}
            </div>

            <div className="hero-preview__bot">
              <Bot size={16} />
              <p>
                <strong>EduBot AI:</strong> &ldquo;2 low-attendance alerts (&lt;75%) detected in
                Section A — ready to notify.&rdquo;
              </p>
            </div>
          </aside>
        </header>

        <section id="campuses" className="section-block">
          <div className="section-head">
            <p className="eyebrow">Multi-Tenant Network</p>
            <h2>Onboarded AKTU Lucknow Partner Institutions</h2>
            <p className="subtitle">
              Each institution operates inside an isolated database tenant with custom branding and
              independent academic workflows.
            </p>
          </div>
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

        <section id="portals" className="section-block">
          <div className="section-head">
            <p className="eyebrow">Role-Based Access Control</p>
            <h2>Four Dedicated Portals, Zero Data Overlap</h2>
          </div>
          <div className="grid">
            {ROLES.map((role) => (
              <RoleCard key={role.title} {...role} />
            ))}
          </div>
        </section>

        <section id="architecture" className="section-block">
          <div className="section-head">
            <p className="eyebrow">Production Engineering</p>
            <h2>Built for Cloud Security, Scale &amp; Intelligence</h2>
          </div>
          <div className="arch-grid">
            {ARCH_FEATURES.map((feat) => (
              <div key={feat.title} className="arch-card">
                <span className="arch-card__icon">{feat.icon}</span>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="saas-footer">
        <p>
          EduTrack Multi-Institution SaaS Platform · React + Node.js + PostgreSQL RLS + Docker +
          Terraform + AWS
        </p>
      </footer>
    </div>
  );
}

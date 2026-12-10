import { useState } from 'react';
import { GraduationCap, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_PERSONAS, getInstitutionMeta } from '../data/aktuInstitutions.js';
import { getAvatarDataUrl } from '../utils/avatar.js';
import InstitutionCrest from './InstitutionCrest.jsx';

export default function DashboardLayout({
  title,
  subtitle,
  institutionSlug = null,
  institutionName = '',
  navItems = [],
  activeTab,
  onTabChange,
  children,
}) {
  const { user, logout, switchDemoPersona } = useAuth();
  const navigate = useNavigate();
  const [switchingId, setSwitchingId] = useState('');

  const meta = institutionSlug ? getInstitutionMeta(institutionSlug, institutionName) : null;
  const userAvatar = getAvatarDataUrl(user?.name || user?.email || 'User');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handlePersonaSwitch = async (personaId) => {
    setSwitchingId(personaId);
    try {
      const { route } = await switchDemoPersona(personaId);
      navigate(route);
    } finally {
      setSwitchingId('');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <strong>EduTrack</strong>
            <span>Multi-Tenant ERP</span>
          </div>
        </div>

        <div className="sidebar__user sidebar__user--row">
          <img src={userAvatar} alt={user?.name || 'User'} className="avatar-thumb avatar-thumb--lg" />
          <div style={{ minWidth: 0 }}>
            <div className="sidebar__role">
              <ShieldCheck size={13} />
              <span>{user?.role?.replace('_', ' ')}</span>
            </div>
            <p className="sidebar__name">{user?.name || 'Authenticated User'}</p>
            <p className="sidebar__email">{user?.email}</p>
          </div>
        </div>

        <nav className="sidebar__nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activeTab === item.id ? 'nav-btn--active' : ''}`}
              onClick={() => onTabChange?.(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {user?.role === 'super_admin' && (
          <div className="portal-switcher">
            <p className="portal-switcher__title">
              <Sparkles size={13} /> Switch Demo Portal
            </p>
            <div className="portal-switcher__grid">
              {DEMO_PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={switchingId === p.id}
                  className={`portal-chip ${user?.role === p.id ? 'portal-chip--active' : ''}`}
                  onClick={() => handlePersonaSwitch(p.id)}
                >
                  {switchingId === p.id ? '...' : p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <button type="button" className="btn-logout" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar__left">
            {meta && <InstitutionCrest slug={institutionSlug} name={institutionName} size={54} />}
            <div>
              <div className="topbar__title-row">
                <h1>{title}</h1>
                {meta && <span className="aktu-badge">{meta.aktuCode}</span>}
                {meta?.bteCode && <span className="bte-badge">{meta.bteCode}</span>}
              </div>
              {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
              {meta && (
                <p className="topbar__affiliation">
                  {meta.city} · {meta.affiliation}
                </p>
              )}
            </div>
          </div>
          <div className="topbar__status">
            <span className="live-dot" />
            <span>PostgreSQL RLS Active</span>
          </div>
        </header>

        <section className="content-area">{children}</section>
      </main>
    </div>
  );
}

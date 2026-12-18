import { useState } from 'react';
import { GraduationCap, KeyRound, LogOut, MoreVertical, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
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
  const { user, accessToken, logout, switchDemoPersona } = useAuth();
  const navigate = useNavigate();
  const [switchingId, setSwitchingId] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const meta = institutionSlug ? getInstitutionMeta(institutionSlug, institutionName) : null;
  const userAvatar = getAvatarDataUrl(user?.name || user?.email || 'User');

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const handleSelectTab = (id) => {
    onTabChange?.(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePersonaSwitch = async (personaId) => {
    setSwitchingId(personaId);
    try {
      const { route } = await switchDemoPersona(personaId);
      setMobileMenuOpen(false);
      navigate(route);
    } finally {
      setSwitchingId('');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    setPwdSaving(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        token: accessToken,
        body: {
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        },
      });
      setPwdMsg({ type: 'success', text: 'Password updated cleanly!' });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.message || 'Could not update password' });
    } finally {
      setPwdSaving(false);
    }
  };

  const openPwdModal = () => {
    setMobileMenuOpen(false);
    setPwdMsg({ type: '', text: '' });
    setPwdModalOpen(true);
  };

  return (
    <div className="app-shell">
      {/* Mobile Compact Header with 3-Dot Menu */}
      <header className="mobile-header">
        <div className="mobile-header__brand">
          <div className="brand-icon brand-icon--sm">
            <GraduationCap size={18} />
          </div>
          <div>
            <strong>EduTrack</strong>
            <span>{navItems.find((i) => i.id === activeTab)?.label || title}</span>
          </div>
        </div>

        <button
          type="button"
          className="mobile-dots-btn"
          aria-label="Open Navigation Menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X size={20} /> : <MoreVertical size={20} />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-menu-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-menu-drawer" onClick={(e) => e.stopPropagation()}>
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

            <p className="mobile-menu-label">All Sections</p>
            <nav className="mobile-menu-nav">
              {navItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-btn ${activeTab === item.id ? 'nav-btn--active' : ''}`}
                  onClick={() => handleSelectTab(item.id)}
                >
                  <span className="nav-seq">{idx + 1}.</span>
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {user?.role === 'super_admin' && (
              <div className="portal-switcher" style={{ marginTop: 10 }}>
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

            <div className="sidebar__actions-stack">
              <button type="button" className="btn-logout" style={{ width: '100%' }} onClick={openPwdModal}>
                <KeyRound size={16} />
                <span>Change Password</span>
              </button>
              <button type="button" className="btn-logout" style={{ width: '100%' }} onClick={handleLogout}>
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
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
          {navItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activeTab === item.id ? 'nav-btn--active' : ''}`}
              onClick={() => handleSelectTab(item.id)}
            >
              <span className="nav-seq">{idx + 1}.</span>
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

        <div className="sidebar__actions-stack">
          <button type="button" className="btn-logout" onClick={openPwdModal}>
            <KeyRound size={16} />
            <span>Change Password</span>
          </button>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar__left">
            {meta && <InstitutionCrest slug={institutionSlug} name={institutionName} size={50} />}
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

      {pwdModalOpen && (
        <div className="modal-backdrop" onClick={() => setPwdModalOpen(false)}>
          <div className="modal-card password-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card__head">
              <h3>
                <KeyRound size={17} /> Change Account Password
              </h3>
              <button type="button" className="btn btn--sm btn--secondary" onClick={() => setPwdModalOpen(false)}>
                Close
              </button>
            </div>
            <p className="subtitle" style={{ marginBottom: 12 }}>
              Account: <strong>{user?.email}</strong>
            </p>
            {pwdMsg.text && (
              <div className={`alert ${pwdMsg.type === 'success' ? 'alert--success' : 'alert--error'}`}>
                {pwdMsg.text}
              </div>
            )}
            <form className="form" onSubmit={handlePasswordChange}>
              <label className="field">
                <span>Current Password</span>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                />
              </label>
              <label className="field">
                <span>New Password (min 8 chars)</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                />
              </label>
              <label className="field">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                />
              </label>
              <button type="submit" className="btn btn--primary" disabled={pwdSaving}>
                {pwdSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

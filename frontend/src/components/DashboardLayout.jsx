import { GraduationCap, LogOut, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardLayout({ title, subtitle, navItems = [], activeTab, onTabChange, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <GraduationCap size={24} />
          <span>EduTrack</span>
        </div>

        <div className="sidebar__user">
          <div className="sidebar__role">
            <ShieldCheck size={14} />
            <span>{user?.role?.replace('_', ' ')}</span>
          </div>
          <p className="sidebar__email">{user?.email}</p>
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

        <button type="button" className="btn-logout" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
          </div>
        </header>
        <section className="content-area">{children}</section>
      </main>
    </div>
  );
}

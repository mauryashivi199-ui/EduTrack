import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, Sparkles } from 'lucide-react';
import InstitutionCrest from '../components/InstitutionCrest.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_PERSONAS } from '../data/aktuInstitutions.js';

const ROLE_ROUTE = {
  super_admin: '/super-admin',
  institution_admin: '/admin',
  faculty: '/faculty',
  student: '/student',
};

export default function LoginPage() {
  const { login, switchDemoPersona } = useAuth();
  const navigate = useNavigate();

  const [institutionSlug, setInstitutionSlug] = useState('mgimt');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ institutionSlug, email, password });
      navigate(ROLE_ROUTE[user.role] || '/');
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (personaId) => {
    setError('');
    setLoading(true);
    try {
      const { route } = await switchDemoPersona(personaId);
      navigate(route);
    } catch (err) {
      setError(err.message || 'Demo sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card auth-card--wide">
        <div className="auth-brand-row">
          <InstitutionCrest slug="mgimt" name="MGIMT College, Lucknow" size={52} />
          <div>
            <p className="eyebrow">AKTU Lucknow · Multi-Tenant SaaS</p>
            <h1>Sign in to EduTrack</h1>
            <p className="subtitle">Use your college slug (e.g. <code>mgimt</code>) or leave blank for Super Admin.</p>
          </div>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <div className="demo-box">
          <p className="demo-box__title">
            <Sparkles size={14} /> 1-Click Demo Dashboards (MGIMT Lucknow & AKTU)
          </p>
          <div className="demo-grid">
            {DEMO_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                type="button"
                disabled={loading}
                className="demo-btn"
                onClick={() => handleDemoLogin(persona.id)}
              >
                <strong>{persona.label}</strong>
                <span>{persona.roleTitle}</span>
              </button>
            ))}
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>
              <Building2 size={14} /> Institution Slug
            </span>
            <input
              type="text"
              placeholder="e.g. mgimt, iet-lucknow (optional for Super Admin)"
              value={institutionSlug}
              onChange={(e) => setInstitutionSlug(e.target.value)}
            />
          </label>

          <label className="field">
            <span>
              <Mail size={14} /> Email Address
            </span>
            <input
              type="email"
              required
              placeholder="admin@mgimt.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field">
            <span>
              <Lock size={14} /> Password
            </span>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="btn btn--primary" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-card__footer">
          New AKTU school or college? <Link to="/register">Register your institution</Link>
        </p>
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_ROUTE = {
  super_admin: '/super-admin',
  institution_admin: '/admin',
  faculty: '/faculty',
  student: '/student',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [institutionSlug, setInstitutionSlug] = useState('');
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

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <p className="eyebrow">Multi-Tenant Access</p>
          <h1>Sign in to EduTrack</h1>
          <p className="subtitle">Enter your institution slug (leave blank for Super Admin).</p>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>
              <Building2 size={14} /> Institution Slug
            </span>
            <input
              type="text"
              placeholder="e.g. mgimt (optional for Super Admin)"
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
          New school or college? <Link to="/register">Register your institution</Link>
        </p>
      </div>
    </main>
  );
}

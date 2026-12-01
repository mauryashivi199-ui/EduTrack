import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';

export default function RegisterInstitutionPage() {
  const [form, setForm] = useState({
    institutionName: '',
    slug: '',
    contactEmail: '',
    adminName: '',
    adminEmail: '',
    password: '',
    planCode: 'starter',
  });
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/institutions/register', {
        method: 'POST',
        body: form,
      });
      setStatusMessage(
        `Registered "${res.institution.name}" (slug: ${res.institution.slug}). Status: ${res.institution.status} — awaiting Super Admin approval.`
      );
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card auth-card--wide">
        <div className="auth-card__header">
          <p className="eyebrow">Tenant Onboarding</p>
          <h1>Register Your Institution</h1>
          <p className="subtitle">Create an isolated workspace for your school or college.</p>
        </div>

        {error && <div className="alert alert--error">{error}</div>}
        {statusMessage && <div className="alert alert--success">{statusMessage}</div>}

        <form className="form form--grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Institution Name</span>
            <input required value={form.institutionName} onChange={updateField('institutionName')} placeholder="MGIMT College" />
          </label>

          <label className="field">
            <span>Institution Slug</span>
            <input required value={form.slug} onChange={updateField('slug')} placeholder="mgimt-college" />
          </label>

          <label className="field">
            <span>Official Contact Email</span>
            <input type="email" required value={form.contactEmail} onChange={updateField('contactEmail')} placeholder="info@mgimt.edu.in" />
          </label>

          <label className="field">
            <span>Subscription Plan</span>
            <select value={form.planCode} onChange={updateField('planCode')}>
              <option value="starter">Starter Campus (500 students)</option>
              <option value="growth">Growth Campus (2,500 students)</option>
              <option value="enterprise">Enterprise University (20,000 students)</option>
            </select>
          </label>

          <label className="field">
            <span>Admin Full Name</span>
            <input required value={form.adminName} onChange={updateField('adminName')} placeholder="Dr. R. Sharma" />
          </label>

          <label className="field">
            <span>Admin Login Email</span>
            <input type="email" required value={form.adminEmail} onChange={updateField('adminEmail')} placeholder="admin@mgimt.edu.in" />
          </label>

          <label className="field field--full">
            <span>Admin Password (min 8 chars)</span>
            <input type="password" required minLength={8} value={form.password} onChange={updateField('password')} />
          </label>

          <button className="btn btn--primary field--full" type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Create Institution Workspace'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already onboarded? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

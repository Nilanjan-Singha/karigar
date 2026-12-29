import React, { useState } from 'react';
import { ChevronRight, Eye, EyeOff, Hammer, ShoppingBag, Store } from 'lucide-react';
import { loginApi, signupApi } from '../lib/authApi.js';

const ROLES = [
  {
    id: 'buyer',
    label: 'Buyer',
    desc: 'Shop verified crafts, save wishlists, and track orders worldwide.',
    icon: ShoppingBag,
  },
  {
    id: 'artisan',
    label: 'Artisan',
    desc: 'Get a reusable Karigar ID, list products, and access schemes.',
    icon: Hammer,
  },
  {
    id: 'trader',
    label: 'Trader',
    desc: 'Source craft clusters in bulk and receive new batch alerts.',
    icon: Store,
  },
];

export default function AuthPage({ user, initialMode = 'login', onModeChange, onAuthSuccess, onLogout, onGoHome }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('buyer');

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    if (onModeChange) onModeChange(nextMode);
  };
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    const cleanPw = password.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanPw.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name or studio name.');
      return;
    }

    setSubmitting(true);
    try {
      const data =
        mode === 'signup'
          ? await signupApi({ name: name.trim(), email: cleanEmail, password: cleanPw, role })
          : await loginApi({ email: cleanEmail, password: cleanPw });
      if (data.needsEmailConfirmation) {
        setError('Account created! Please confirm your email from your inbox, then log in.');
        return;
      }
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Could not reach the authentication server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    const activeRole = ROLES.find((r) => r.id === user.role) || ROLES[0];
    const RoleIcon = activeRole.icon;
    return (
      <div className="auth-shell">
        <main className="wrap authpage">
          <nav className="catpage-crumbs" aria-label="Breadcrumb">
            <button type="button" onClick={onGoHome}>Home</button>
            <ChevronRight size={13} />
            <span className="crumb-active">Account</span>
          </nav>

          <section className="auth-card auth-profile">
            <div className="auth-avatar">
              <RoleIcon size={24} />
            </div>
            <span className="auth-role-pill">{activeRole.label}</span>
            <h1>{user.name}</h1>
            <p className="auth-sub">{user.email}</p>
            <p className="auth-desc">{activeRole.desc}</p>
            <div className="auth-profile-actions">
              <button type="button" className="pill-btn solid" onClick={onGoHome}>
                Explore Marketplace
              </button>
              <button type="button" className="pill-btn outline" onClick={onLogout}>
                Log out
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <main className="wrap authpage">
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">{mode === 'login' ? 'Log in' : 'Create account'}</span>
      </nav>

      <section className="auth-card">
        <div className="auth-header">
          <img src="/karigar-logo.png" alt="karigar" className="auth-logo" />
          <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Sign in to your buyer, artisan, or trader account.'
              : 'Choose your role and join the Karigar marketplace.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="auth-field">
                <label className="auth-label">Account Role</label>
                <div className="role-grid" role="radiogroup" aria-label="Account role">
                  {ROLES.map((r) => {
                    const Icon = r.icon;
                    const active = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`role-card ${active ? 'active' : ''}`}
                        onClick={() => setRole(r.id)}
                      >
                        <Icon size={18} />
                        <span className="role-name">{r.label}</span>
                        <span className="role-desc">{r.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="auth-field">
                <span className="auth-label">
                  {role === 'artisan'
                    ? 'Artisan / Workshop Name'
                    : role === 'trader'
                    ? 'Business / Trader Name'
                    : 'Full Name'}
                </span>
                <input
                  type="text"
                  className="auth-input"
                  placeholder={
                    role === 'artisan'
                      ? 'e.g. Meera & Bagru Collective'
                      : role === 'trader'
                      ? 'e.g. Jaipur Craft Exports'
                      : 'e.g. Ananya Sharma'
                  }
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            </>
          )}

          <label className="auth-field">
            <span className="auth-label">Email</span>
            <input
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-field">
            <span className="auth-label">Password</span>
            <div className="auth-pw-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                className="auth-input"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <button
                type="button"
                className="auth-pw-toggle"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowPw((s) => !s)}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button type="submit" className="pill-btn solid auth-submit" disabled={submitting}>
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
              ? 'Log in'
              : `Create ${ROLES.find((r) => r.id === role)?.label} account`}
          </button>
        </form>

        {mode === 'login' && (
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                border: '1px solid rgba(23, 23, 22, 0.12)',
                fontSize: 12.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ lineHeight: 1.5 }}>
                <strong style={{ display: 'block', fontSize: 12, color: 'var(--fg)' }}>Demo Artisan Studio</strong>
                <span style={{ display: 'block', color: 'var(--muted)' }}>karigar.studio@gmail.com</span>
                <span style={{ display: 'block', color: 'var(--muted)' }}>Password: <strong>Karigar@123</strong></span>
              </div>
              <button
                type="button"
                className="pill-btn outline acct-sm-btn"
                onClick={() => {
                  setEmail('karigar.studio@gmail.com');
                  setPassword('Karigar@123');
                  setError('');
                }}
              >
                Fill
              </button>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                border: '1px solid rgba(23, 23, 22, 0.12)',
                fontSize: 12.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ lineHeight: 1.5 }}>
                <strong style={{ display: 'block', fontSize: 12, color: 'var(--fg)' }}>Demo Trader Account</strong>
                <span style={{ display: 'block', color: 'var(--muted)' }}>karigar.trader@gmail.com</span>
                <span style={{ display: 'block', color: 'var(--muted)' }}>Password: <strong>Karigar@123</strong></span>
              </div>
              <button
                type="button"
                className="pill-btn outline acct-sm-btn"
                onClick={() => {
                  setEmail('karigar.trader@gmail.com');
                  setPassword('Karigar@123');
                  setError('');
                }}
              >
                Fill
              </button>
            </div>
          </div>
        )}

        <p className="auth-switch">
          {mode === 'login' ? 'New to Karigar? ' : 'Already have an account? '}
          <button
            type="button"
            onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
          >
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
      </main>
    </div>
  );
}

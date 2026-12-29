import React, { useState } from 'react';
import { ChevronRight, Eye, EyeOff, Hammer, ShoppingBag, Store } from 'lucide-react';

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

const USERS_KEY = 'karigar_users';

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export default function AuthPage({ user, onAuthSuccess, onLogout, onGoHome }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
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

    const users = loadUsers();

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your name or studio name.');
        return;
      }
      if (users.some((u) => u.email === cleanEmail)) {
        setError('An account with this email already exists. Log in instead.');
        return;
      }
      const newUser = {
        id: 'U-' + Date.now().toString(36).toUpperCase(),
        name: name.trim(),
        email: cleanEmail,
        role,
        password: cleanPw,
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, newUser]);
      onAuthSuccess({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });
      return;
    }

    const match = users.find((u) => u.email === cleanEmail && u.password === cleanPw);
    if (!match) {
      setError('Wrong email or password. Create an account first if you are new.');
      return;
    }
    onAuthSuccess({ id: match.id, name: match.name, email: match.email, role: match.role });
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
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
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

          <button type="submit" className="pill-btn solid auth-submit">
            {mode === 'login' ? 'Log in' : `Create ${ROLES.find((r) => r.id === role)?.label} account`}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? 'New to Karigar? ' : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
      </main>
    </div>
  );
}

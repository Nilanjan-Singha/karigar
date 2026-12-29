import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Bell,
  Check,
  ChevronRight,
  Camera,
  Hammer,
  Heart,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  QrCode,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatPrice } from '../lib/mockData.js';
import { fetchOrdersApi } from '../lib/orderApi.js';
import { updateProfileApi } from '../lib/authApi.js';

const ROLE_META = {
  buyer: { label: 'Buyer', icon: ShoppingBag, sub: 'Personal marketplace account' },
  artisan: { label: 'Artisan', icon: Hammer, sub: 'Maker studio & Karigar ID' },
  trader: { label: 'Trader', icon: Store, sub: 'Bulk sourcing & cluster alerts' },
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function AccountPage({
  user,
  currency,
  onChangeCurrency,
  onUpdateUser,
  wishlist,
  cart,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onLogout,
  onGoHome,
  onGoCategories,
}) {
  const role = ROLE_META[user.role] ? user.role : 'buyer';
  const meta = ROLE_META[role];
  const RoleIcon = meta.icon;

  const defaultTab = role === 'artisan' ? 'studio' : role === 'trader' ? 'alerts' : 'overview';
  const [tab, setTab] = useState(defaultTab);
  const [savedMsg, setSavedMsg] = useState('');

  const flash = (msg) => {
    setSavedMsg(msg);
    window.clearTimeout(window.__karigarAcctMsg);
    window.__karigarAcctMsg = window.setTimeout(() => setSavedMsg(''), 2400);
  };

  // Profile details
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState(() =>
    readStorage(`karigar_profile_${user.id}`, {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      altPhone: user.altPhone || '',
      bio: user.bio || '',
      avatarUrl: user.avatarUrl || '',
    })
  );

  // Saved addresses (pre-seeded with Jadavpur, Kolkata, WB)
  const [addresses, setAddresses] = useState(() => {
    const saved = readStorage(`karigar_addresses_${user.id}`, []);
    if (saved.length > 0) return saved;
    const seed = [
      {
        id: 'addr-jadavpur',
        label: 'Home',
        recipient: user.name || 'Karigar Buyer',
        phone: user.phone || '+91 98300 00032',
        line1: 'Jadavpur University Main Road, Jadavpur',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700032',
        country: 'India',
        isDefault: true,
      },
    ];
    localStorage.setItem(`karigar_addresses_${user.id}`, JSON.stringify(seed));
    return seed;
  });
  const [addrOpen, setAddrOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrDraft, setAddrDraft] = useState({
    label: 'Home',
    recipient: user.name || '',
    phone: profile.phone || '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });

  // Preferences / Settings
  const [prefs, setPrefs] = useState(() =>
    readStorage(`karigar_prefs_${user.id}`, {
      orderUpdates: true,
      newBatches: true,
      promotions: false,
      smsAlerts: false,
      giFirst: true,
    })
  );

  // Artisan studio
  const [studio, setStudio] = useState(() =>
    readStorage(`karigar_studio_${user.id}`, {
      id: 'KAR-' + (1100 + (user.id.charCodeAt(user.id.length - 1) % 890)),
      craft: 'Blue pottery',
      state: 'Rajasthan',
      place: 'Jaipur',
      years: '8',
      story: 'Small-batch handmade craft studio focused on traditional tools and natural finishes.',
    })
  );

  const [alertCats, setAlertCats] = useState(['Sarees & Ethnic Wear', 'Blue Pottery & Ceramics']);

  const wishedProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      setProfile((p) => ({ ...p, avatarUrl: dataUrl }));
      localStorage.setItem(`karigar_profile_${user.id}`, JSON.stringify({ ...profile, avatarUrl: dataUrl }));
      try {
        const updated = await updateProfileApi({ avatarUrl: dataUrl });
        if (onUpdateUser) onUpdateUser(updated);
      } catch {
        if (onUpdateUser) onUpdateUser({ ...user, avatarUrl: dataUrl });
      }
      flash('Profile photo updated');
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    localStorage.setItem(`karigar_profile_${user.id}`, JSON.stringify(profile));
    try {
      const updated = await updateProfileApi({
        name: profile.name.trim() || user.name,
        phone: profile.phone,
        altPhone: profile.altPhone,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl || '',
      });
      if (onUpdateUser) onUpdateUser(updated);
    } catch {
      if (onUpdateUser) {
        onUpdateUser({ ...user, name: profile.name.trim() || user.name, email: profile.email.trim() || user.email, phone: profile.phone });
      }
    }
    setEditingProfile(false);
    flash('Profile details saved');
  };

  const persistAddresses = (next) => {
    setAddresses(next);
    localStorage.setItem(`karigar_addresses_${user.id}`, JSON.stringify(next));
  };

  const saveAddress = (e) => {
    e.preventDefault();
    if (!addrDraft.line1.trim() || !addrDraft.city.trim()) return;
    if (editingAddrId) {
      persistAddresses(
        addresses.map((a) => (a.id === editingAddrId ? { ...a, ...addrDraft } : a))
      );
      flash('Address updated');
    } else {
      const nextItem = {
        ...addrDraft,
        id: 'ADDR-' + Date.now().toString(36),
        isDefault: addresses.length === 0,
      };
      persistAddresses([nextItem, ...addresses]);
      flash('Address added');
    }
    setAddrOpen(false);
    setEditingAddrId(null);
    setAddrDraft({
      label: 'Home',
      recipient: profile.name || user.name,
      phone: profile.phone || '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    });
  };

  const editAddress = (a) => {
    setEditingAddrId(a.id);
    setAddrDraft({
      label: a.label,
      recipient: a.recipient,
      phone: a.phone || '',
      line1: a.line1,
      city: a.city,
      state: a.state || '',
      pincode: a.pincode || '',
      country: a.country || 'India',
    });
    setAddrOpen(true);
  };

  const deleteAddress = (id) => {
    const rest = addresses.filter((a) => a.id !== id);
    if (rest.length && !rest.some((a) => a.isDefault)) {
      rest[0].isDefault = true;
    }
    persistAddresses(rest);
    flash('Address removed');
  };

  const setDefaultAddress = (id) => {
    persistAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    flash('Default address updated');
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem(`karigar_prefs_${user.id}`, JSON.stringify(next));
  };

  const saveStudio = (e) => {
    e.preventDefault();
    localStorage.setItem(`karigar_studio_${user.id}`, JSON.stringify(studio));
    flash('Workshop profile saved');
  };

  const toggleAlertCat = (cat) => {
    setAlertCats((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const [realOrders, setRealOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  React.useEffect(() => {
    let active = true;
    setOrdersLoading(true);
    fetchOrdersApi()
      .then((rows) => {
        if (active) setRealOrders(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const tabs = [
    ...(role === 'artisan'
      ? [
          { id: 'studio', label: 'Karigar ID & Studio' },
          { id: 'schemes', label: 'Schemes' },
        ]
      : role === 'trader'
      ? [{ id: 'alerts', label: 'Cluster Alerts' }]
      : [{ id: 'overview', label: 'Profile' }]),
    { id: 'addresses', label: `Addresses (${addresses.length})` },
    { id: 'orders', label: role === 'trader' ? 'Enquiries' : `Orders (${realOrders.length})` },
    { id: 'wishlist', label: `Wishlist (${wishedProducts.length})` },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <main className="wrap acctpage">
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">My Account</span>
      </nav>

      <div className="acct-layout">
        <aside className="acct-sidebar">
          <div className="acct-user">
            <label
              className="acct-avatar"
              title="Change profile photo"
              style={{ position: 'relative', cursor: 'pointer', overflow: 'hidden' }}
            >
              {profile.avatarUrl || user.avatarUrl ? (
                <img
                  src={profile.avatarUrl || user.avatarUrl}
                  alt={user.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <RoleIcon size={22} />
              )}
              <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
            </label>
            <div>
              <h1 className="acct-name">{profile.name || user.name}</h1>
              <p className="acct-email">{profile.email || user.email}</p>
            </div>
          </div>

          <span className="auth-role-pill">{meta.label}</span>
          <p className="acct-role-sub">{meta.sub}</p>

          <div className="acct-nav" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`acct-nav-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button type="button" className="acct-logout-btn" onClick={onLogout}>
            <LogOut size={15} /> Log out
          </button>
        </aside>

        <section className="acct-main">
          {savedMsg && (
            <div className="acct-banner-msg" role="status">
              <Check size={15} /> {savedMsg}
            </div>
          )}

          {tab === 'overview' && (
            <div className="acct-stack">
              <div className="acct-stats">
                <div className="acct-stat-card">
                  <Package size={18} />
                  <strong>{cart.reduce((s, i) => s + i.qty, 0)}</strong>
                  <span>Items in Cart</span>
                </div>
                <div className="acct-stat-card">
                  <Heart size={18} />
                  <strong>{wishedProducts.length}</strong>
                  <span>Saved Wishlist</span>
                </div>
                <div className="acct-stat-card">
                  <MapPin size={18} />
                  <strong>{addresses.length}</strong>
                  <span>Saved Addresses</span>
                </div>
              </div>

              <form className="acct-panel acct-form" onSubmit={saveProfile}>
                <div className="acct-panel-head">
                  <h2>Profile Details</h2>
                  {!editingProfile ? (
                    <button
                      type="button"
                      className="pill-btn outline acct-sm-btn"
                      onClick={() => setEditingProfile(true)}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setEditingProfile(false)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <div className="acct-form-grid">
                  <label className="auth-field">
                    <span className="auth-label">Full Name</span>
                    <input
                      className="auth-input"
                      value={profile.name}
                      disabled={!editingProfile}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      required
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Email Address</span>
                    <input
                      type="email"
                      className="auth-input"
                      value={profile.email}
                      disabled={!editingProfile}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      required
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Phone Number</span>
                    <input
                      type="tel"
                      className="auth-input"
                      placeholder="+91 98XXX XXXXX"
                      value={profile.phone}
                      disabled={!editingProfile}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Alternate Phone</span>
                    <input
                      type="tel"
                      className="auth-input"
                      placeholder="Optional"
                      value={profile.altPhone}
                      disabled={!editingProfile}
                      onChange={(e) => setProfile({ ...profile, altPhone: e.target.value })}
                    />
                  </label>
                </div>
                <label className="auth-field" style={{ width: '100%' }}>
                  <span className="auth-label">Short Bio / Note</span>
                  <textarea
                    className="acct-textarea"
                    rows="3"
                    disabled={!editingProfile}
                    placeholder="Optional note about your craft interests or delivery preferences…"
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  />
                </label>
                {editingProfile && (
                  <div className="acct-form-foot" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="submit" className="pill-btn solid">
                      Save Changes
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="acct-panel">
              <div className="acct-panel-head">
                <div>
                  <h2>Saved Addresses</h2>
                  <p className="acct-id-note">Add your home, office, or studio address for faster checkout.</p>
                </div>
                <button
                  type="button"
                  className="pill-btn solid acct-sm-btn"
                  onClick={() => {
                    setEditingAddrId(null);
                    setAddrOpen((o) => !o);
                  }}
                >
                  <Plus size={14} /> {addrOpen ? 'Close Form' : 'Add Address'}
                </button>
              </div>

              {addrOpen && (
                <form className="acct-addr-form" onSubmit={saveAddress}>
                  <div className="acct-form-grid">
                    <label className="auth-field">
                      <span className="auth-label">Label</span>
                      <select
                        className="auth-input"
                        value={addrDraft.label}
                        onChange={(e) => setAddrDraft({ ...addrDraft, label: e.target.value })}
                      >
                        <option>Home</option>
                        <option>Work</option>
                        <option>Studio</option>
                        <option>Other</option>
                      </select>
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">Recipient Name</span>
                      <input
                        className="auth-input"
                        value={addrDraft.recipient}
                        onChange={(e) => setAddrDraft({ ...addrDraft, recipient: e.target.value })}
                        required
                      />
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">Phone Number</span>
                      <input
                        type="tel"
                        className="auth-input"
                        placeholder="+91 98XXX XXXXX"
                        value={addrDraft.phone}
                        onChange={(e) => setAddrDraft({ ...addrDraft, phone: e.target.value })}
                      />
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">PIN / Postal Code</span>
                      <input
                        className="auth-input"
                        value={addrDraft.pincode}
                        onChange={(e) => setAddrDraft({ ...addrDraft, pincode: e.target.value })}
                        required
                      />
                    </label>
                  </div>
                  <label className="auth-field">
                    <span className="auth-label">Street Address / House No.</span>
                    <input
                      className="auth-input"
                      placeholder="12 Heritage Lane, Sector 4"
                      value={addrDraft.line1}
                      onChange={(e) => setAddrDraft({ ...addrDraft, line1: e.target.value })}
                      required
                    />
                  </label>
                  <div className="acct-form-grid">
                    <label className="auth-field">
                      <span className="auth-label">City</span>
                      <input
                        className="auth-input"
                        value={addrDraft.city}
                        onChange={(e) => setAddrDraft({ ...addrDraft, city: e.target.value })}
                        required
                      />
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">State</span>
                      <input
                        className="auth-input"
                        value={addrDraft.state}
                        onChange={(e) => setAddrDraft({ ...addrDraft, state: e.target.value })}
                        required
                      />
                    </label>
                  </div>
                  <div className="acct-form-foot">
                    <button type="submit" className="pill-btn solid">
                      {editingAddrId ? 'Update Address' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="acct-empty">
                  <p>No saved addresses yet. Add your home address to speed up future orders.</p>
                </div>
              ) : (
                <div className="acct-addr-grid">
                  {addresses.map((a) => (
                    <div key={a.id} className={`acct-addr-card ${a.isDefault ? 'is-default' : ''}`}>
                      <div className="acct-addr-top">
                        <span className="acct-addr-label">{a.label}</span>
                        {a.isDefault && <span className="acct-default-pill">Default</span>}
                      </div>
                      <strong>{a.recipient}</strong>
                      <p>
                        {a.line1}, {a.city}, {a.state} {a.pincode}
                        <br />
                        {a.country}
                        {a.phone ? ` · ${a.phone}` : ''}
                      </p>
                      <div className="acct-addr-actions">
                        {!a.isDefault && (
                          <button type="button" onClick={() => setDefaultAddress(a.id)}>
                            Set default
                          </button>
                        )}
                        <button type="button" onClick={() => editAddress(a)}>
                          <Pencil size={12} /> Edit
                        </button>
                        <button type="button" className="danger" onClick={() => deleteAddress(a.id)}>
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="acct-panel">
              <div className="acct-panel-head">
                <div>
                  <h2>
                    <Settings size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                    Account Settings
                  </h2>
                  <p className="acct-id-note">Manage your notifications, currency, and browsing preferences.</p>
                </div>
              </div>

              <div className="acct-setting-row">
                <div>
                  <strong>Default Currency</strong>
                  <span>Applied across marketplace listings and product modals.</span>
                </div>
                <select
                  className="catpage-sort-select"
                  value={currency}
                  onChange={(e) => {
                    if (onChangeCurrency) onChangeCurrency(e.target.value);
                    flash(`Default currency set to ${e.target.value}`);
                  }}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>

              <div className="acct-setting-list">
                {[
                  ['orderUpdates', 'Order & dispatch updates', 'Email notifications when an order stage changes.'],
                  ['newBatches', 'New artisan batch alerts', 'Get notified when fresh handcrafted batches drop.'],
                  ['smsAlerts', 'SMS & phone alerts', 'Receive delivery OTP and shipment updates on your phone.'],
                  ['promotions', 'Stories & seasonal offers', 'Occasional notes from Karigar craft clusters.'],
                  ['giFirst', 'Prioritise GI-tagged crafts', 'Highlight Geographical Indication crafts first while browsing.'],
                ].map(([key, title, desc]) => (
                  <label className="acct-toggle-row" key={key}>
                    <div>
                      <strong>{title}</strong>
                      <span>{desc}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[key])}
                      onChange={() => togglePref(key)}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {tab === 'studio' && (
            <div className="acct-stack">
              <div className="acct-id-card">
                <div>
                  <span className="auth-role-pill">Reusable Karigar ID</span>
                  <h2>{studio.id}</h2>
                  <p className="acct-id-meta">
                    <MapPin size={14} /> {studio.place}, {studio.state} · {studio.craft}
                  </p>
                  <p className="acct-id-note">
                    Share this QR code with buyers or verification desks to prove your workshop identity.
                  </p>
                </div>
                <div className="acct-qr-box">
                  <QRCodeSVG value={`https://karigar.local/artisan/${studio.id}`} size={96} />
                  <span>
                    <QrCode size={12} /> {studio.id}
                  </span>
                </div>
              </div>

              <form className="acct-panel acct-form" onSubmit={saveStudio}>
                <h2>Workshop Profile</h2>
                <div className="acct-form-grid">
                  <label className="auth-field">
                    <span className="auth-label">Primary Craft</span>
                    <input
                      className="auth-input"
                      value={studio.craft}
                      onChange={(e) => setStudio({ ...studio, craft: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">State</span>
                    <input
                      className="auth-input"
                      value={studio.state}
                      onChange={(e) => setStudio({ ...studio, state: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Town / Cluster</span>
                    <input
                      className="auth-input"
                      value={studio.place}
                      onChange={(e) => setStudio({ ...studio, place: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Years of Practice</span>
                    <input
                      className="auth-input"
                      type="number"
                      min="0"
                      max="80"
                      value={studio.years}
                      onChange={(e) => setStudio({ ...studio, years: e.target.value })}
                    />
                  </label>
                </div>
                <label className="auth-field" style={{ width: '100%' }}>
                  <span className="auth-label">Workshop Story</span>
                  <textarea
                    className="acct-textarea"
                    rows="3"
                    value={studio.story}
                    onChange={(e) => setStudio({ ...studio, story: e.target.value })}
                  />
                </label>
                <div className="acct-form-foot">
                  <button type="submit" className="pill-btn solid">
                    Save Workshop Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'schemes' && (
            <div className="acct-panel">
              <h2>Government Schemes for Artisans</h2>
              <p className="acct-id-note">
                Key central schemes you can review before visiting your nearest Common Service Centre (CSC).
              </p>
              <div className="acct-scheme-list">
                <div className="acct-scheme-item">
                  <strong>PM Vishwakarma</strong>
                  <p>Certificate & ID, ₹500/day training stipend, ₹15,000 toolkit grant, and collateral-free loans at 5%.</p>
                </div>
                <div className="acct-scheme-item">
                  <strong>Pehchan Artisan ID</strong>
                  <p>Official handicraft artisan identification linked to fairs, training workshops, and credit programmes.</p>
                </div>
                <div className="acct-scheme-item">
                  <strong>GI Tag & ODOP</strong>
                  <p>Protects regional craft authenticity and helps verified makers stand out in global markets.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'alerts' && (
            <div className="acct-panel">
              <h2>
                <Bell size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                New Batch & Cluster Alerts
              </h2>
              <p className="acct-id-note">
                Choose the categories you want to monitor for new artisan releases and bulk availability.
              </p>
              <div className="acct-alert-grid">
                {CATEGORIES.map((cat) => {
                  const active = alertCats.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`acct-alert-chip ${active ? 'active' : ''}`}
                      onClick={() => toggleAlertCat(cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="acct-panel">
              <h2>{role === 'trader' ? 'Recent Enquiries' : 'Your Orders'}</h2>
              {ordersLoading ? (
                <p className="acct-id-note">Loading orders…</p>
              ) : realOrders.length === 0 ? (
                <>
                  <p className="acct-id-note">
                    {cart.length > 0
                      ? `No orders placed yet. You have ${cart.reduce((s, i) => s + i.qty, 0)} item(s) waiting in your cart.`
                      : 'No orders placed yet.'}
                  </p>
                  <button type="button" className="pill-btn solid" onClick={onGoCategories}>
                    Explore Categories
                  </button>
                </>
              ) : (
                <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
                  {realOrders.map((o) => (
                    <div
                      key={o.id}
                      style={{
                        border: '1px solid rgba(23,23,22,0.12)',
                        borderRadius: 12,
                        padding: '14px 16px',
                        display: 'grid',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                        <div>
                          <strong style={{ fontSize: 14 }}>{o.id}</strong>
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                            {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ''}
                            {o.trackingCode ? ` · Payment ${o.trackingCode}` : ''}
                          </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ display: 'block', fontSize: 14 }}>{formatPrice(o.totalInr, currency)}</strong>
                          <span className="seller-status-pill" style={{ position: 'static', textTransform: 'capitalize' }}>
                            {o.status}
                          </span>
                        </div>
                      </div>
                      {o.items?.length > 0 && (
                        <div style={{ fontSize: 12.5, color: 'var(--muted)', display: 'grid', gap: 8, marginTop: 4 }}>
                          {o.items.map((it) => {
                            const img = it.image || PRODUCTS.find((p) => p.id === it.productId)?.image || '';
                            return (
                              <div key={it.id || it.title} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                {img && (
                                  <img src={img} alt={it.title} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                                )}
                                <span>
                                  {it.title} × {it.quantity} — {formatPrice(it.unitPriceInr * it.quantity, currency)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="acct-panel">
              <h2>Saved Items ({wishedProducts.length})</h2>
              {wishedProducts.length === 0 ? (
                <div className="acct-empty">
                  <p>No saved crafts yet. Tap the heart icon on any product to save it here.</p>
                  <button type="button" className="pill-btn solid" onClick={onGoCategories}>
                    Browse Crafts
                  </button>
                </div>
              ) : (
                <div className="acct-wish-grid">
                  {wishedProducts.map((p) => (
                    <article
                      className="product-card"
                      key={p.id}
                      onClick={() => (onSelectProduct ? onSelectProduct(p) : onAddToCart(p))}
                    >
                      <div className="product-media">
                        <img src={p.image} alt={p.title} className="product-photo" />
                        <button
                          type="button"
                          className="media-wish"
                          aria-label={`Remove ${p.title} from wishlist`}
                          onClick={(e) => onToggleWishlist(p, e)}
                        >
                          <Heart size={14} fill="currentColor" />
                        </button>
                      </div>
                      <div className="card-info">
                        <div className="card-row">
                          <span className="card-title">{p.title}</span>
                          <span className="card-price">{formatPrice(p, currency)}</span>
                        </div>
                        <span className="card-meta">{p.maker} · {p.place}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

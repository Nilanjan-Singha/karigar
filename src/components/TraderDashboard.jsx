import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  Check,
  ChevronRight,
  Globe,
  Inbox,
  LogOut,
  MapPin,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatPrice } from '../lib/mockData.js';

const ENQUIRY_STAGES = ['Sent', 'Quoted', 'Sample Sent', 'Confirmed', 'Shipped', 'Delivered'];

const MONTHLY_SPEND = [
  { month: 'Jul', inr: 62000 },
  { month: 'Aug', inr: 78500 },
  { month: 'Sep', inr: 69000 },
  { month: 'Oct', inr: 94200 },
  { month: 'Nov', inr: 112000 },
  { month: 'Dec', inr: 128400 },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function TraderDashboard({
  user,
  currency,
  onLogout,
  onGoHome,
  onSelectProduct,
}) {
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [giOnly, setGiOnly] = useState(false);

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__karigarTraderMsg);
    window.__karigarTraderMsg = window.setTimeout(() => setToast(''), 2400);
  };

  const enqKey = `karigar_trader_enq_${user.id}`;
  const alertsKey = `karigar_trader_alerts_${user.id}`;
  const bizKey = `karigar_trader_biz_${user.id}`;
  const prefsKey = `karigar_trader_prefs_${user.id}`;

  const [prefs, setPrefs] = useState(() =>
    readJson(prefsKey, {
      autoCurrencyInr: true,
      giOnlyDefault: false,
      quoteReplies: true,
      weeklyReport: true,
      exportDocsReminder: true,
    })
  );

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem(prefsKey, JSON.stringify(next));
    notify('Settings updated');
  };

  const [enquiries, setEnquiries] = useState(() =>
    readJson(enqKey, [
      {
        id: 'RFQ-501',
        productId: 'KR-0013',
        productTitle: 'Kantha & Canvas Duffle Bag (Mulberry Deer)',
        maker: 'Birbhum Kantha Collective',
        qty: 25,
        unitInr: 2950,
        destination: 'United States',
        stage: 2,
        note: 'Need woven hangtags with QR Origin Passport.',
        date: '2026-12-26',
      },
      {
        id: 'RFQ-502',
        productId: 'KR-0047',
        productTitle: 'Jaipur Blue Pottery Wall Plates (2)',
        maker: 'Arjun Kumar Ceramics',
        qty: 18,
        unitInr: 1899,
        destination: 'France',
        stage: 1,
        note: 'Export foam crating required.',
        date: '2026-12-28',
      },
      {
        id: 'RFQ-503',
        productId: 'KR-0051',
        productTitle: 'Handwoven Golden Tussar Silk Saree',
        maker: 'Bhagalpur Silk Guild',
        qty: 10,
        unitInr: 4950,
        destination: 'India',
        stage: 4,
        note: 'Silk mark verification certificate attached.',
        date: '2026-12-22',
      },
    ])
  );

  const [alerts, setAlerts] = useState(() =>
    readJson(alertsKey, {
      categories: ['Sarees & Ethnic Wear', 'Blue Pottery & Ceramics', 'Bags & Accessories'],
      states: ['Rajasthan', 'West Bengal'],
      email: true,
      whatsapp: true,
      telegram: false,
    })
  );

  const [biz, setBiz] = useState(() =>
    readJson(bizKey, {
      company: user.name,
      email: user.email,
      phone: '',
      gstOrIec: '',
      markets: 'India, United States, France',
      notes: 'Curating GI-tagged handicrafts for boutique retail and hospitality.',
    })
  );

  const [rfqProduct, setRfqProduct] = useState(null);
  const [rfqDraft, setRfqDraft] = useState({ qty: '15', destination: 'India', note: '' });

  const persistEnquiries = (next) => {
    setEnquiries(next);
    localStorage.setItem(enqKey, JSON.stringify(next));
  };

  const persistAlerts = (next) => {
    setAlerts(next);
    localStorage.setItem(alertsKey, JSON.stringify(next));
  };

  const states = useMemo(
    () => [...new Set(PRODUCTS.map((p) => p.state).filter(Boolean))].sort(),
    []
  );

  const sourceList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (catFilter !== 'All' && p.category !== catFilter) return false;
      if (giOnly && !p.giTag) return false;
      if (q && !`${p.title} ${p.craft} ${p.maker} ${p.place} ${p.state}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    }).slice(0, 12);
  }, [search, catFilter, giOnly]);

  const openRfq = (product) => {
    setRfqProduct(product);
    setRfqDraft({ qty: '15', destination: 'India', note: '' });
  };

  const submitRfq = (e) => {
    e.preventDefault();
    if (!rfqProduct) return;
    const qty = Math.max(1, parseInt(rfqDraft.qty, 10) || 10);
    const baseInr = rfqProduct.priceInr || Math.round((rfqProduct.priceUsd || 20) * 84);
    const wholesaleInr = Math.round(baseInr * 0.85);
    const next = {
      id: 'RFQ-' + String(Math.floor(600 + Math.random() * 390)),
      productId: rfqProduct.id,
      productTitle: rfqProduct.title,
      maker: rfqProduct.maker,
      qty,
      unitInr: wholesaleInr,
      destination: rfqDraft.destination,
      stage: 0,
      note: rfqDraft.note.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    persistEnquiries([next, ...enquiries]);
    setRfqProduct(null);
    setTab('enquiries');
    notify(`Bulk quote request ${next.id} sent`);
  };

  const advanceStage = (id) => {
    persistEnquiries(
      enquiries.map((e) =>
        e.id === id && e.stage < ENQUIRY_STAGES.length - 1
          ? { ...e, stage: e.stage + 1 }
          : e
      )
    );
    notify('Enquiry stage updated');
  };

  const toggleAlertList = (field, value) => {
    const list = alerts[field] || [];
    const nextList = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    persistAlerts({ ...alerts, [field]: nextList });
  };

  const saveBiz = (e) => {
    e.preventDefault();
    localStorage.setItem(bizKey, JSON.stringify(biz));
    notify('Business profile saved');
  };

  const totalSpendInr = MONTHLY_SPEND.reduce((s, m) => s + m.inr, 0);
  const maxSpendInr = Math.max(...MONTHLY_SPEND.map((m) => m.inr), 1);
  const activeEnquiries = enquiries.filter((e) => e.stage < 5).length;
  const totalUnits = enquiries.reduce((s, e) => s + (e.qty || 0), 0);

  const navTabs = [
    { id: 'overview', label: 'Sourcing Overview', icon: BarChart3 },
    { id: 'source', label: 'Bulk Catalog', icon: Package },
    { id: 'enquiries', label: `Enquiries (${activeEnquiries})`, icon: Inbox },
    { id: 'alerts', label: 'Cluster Alerts', icon: Bell },
    { id: 'business', label: 'Business Profile', icon: Building2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <main className="wrap sellerpage">
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">Trader Sourcing Dashboard</span>
      </nav>

      <div className="seller-layout">
        <aside className="acct-sidebar">
          <div className="acct-user">
            <div className="acct-avatar">
              <Store size={22} />
            </div>
            <div>
              <h1 className="acct-name">{biz.company || user.name}</h1>
              <p className="acct-email">{user.email}</p>
            </div>
          </div>

          <span className="auth-role-pill">Trader</span>
          <p className="acct-role-sub">Bulk sourcing & cluster monitoring</p>

          <button type="button" className="pill-btn solid seller-create-btn" onClick={() => setTab('source')}>
            <Plus size={16} /> New Bulk Enquiry
          </button>

          <div className="acct-nav" role="tablist">
            {navTabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`acct-nav-btn seller-nav-btn ${tab === t.id ? 'active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </div>

          <button type="button" className="acct-logout-btn" onClick={onLogout}>
            <LogOut size={15} /> Log out
          </button>
        </aside>

        <section className="acct-main">
          {toast && (
            <div className="acct-banner-msg" role="status">
              <Check size={15} /> {toast}
            </div>
          )}

          {tab === 'overview' && (
            <div className="acct-stack">
              <div className="seller-head">
                <div>
                  <h2>Sourcing Overview</h2>
                  <p className="acct-id-note">Monitor wholesale spend, cluster alerts, and active RFQs.</p>
                </div>
                <button type="button" className="pill-btn solid" onClick={() => setTab('source')}>
                  Browse Bulk Catalog
                </button>
              </div>

              <div className="seller-kpis">
                <div className="acct-stat-card">
                  <TrendingUp size={18} />
                  <strong>{formatPrice(totalSpendInr, currency)}</strong>
                  <span>6-Mo Spend (Demo)</span>
                </div>
                <div className="acct-stat-card">
                  <Inbox size={18} />
                  <strong>{activeEnquiries}</strong>
                  <span>Active Enquiries</span>
                </div>
                <div className="acct-stat-card">
                  <MapPin size={18} />
                  <strong>{alerts.states.length}</strong>
                  <span>Watched States</span>
                </div>
                <div className="acct-stat-card">
                  <Package size={18} />
                  <strong>{totalUnits}</strong>
                  <span>Units Requested</span>
                </div>
              </div>

              <div className="seller-analytics-grid">
                <div className="acct-panel seller-chart-card">
                  <h3>Monthly Sourcing Spend</h3>
                  <div className="seller-bars">
                    {MONTHLY_SPEND.map((m) => (
                      <div className="seller-bar-col" key={m.month}>
                        <span className="seller-bar-val">{Math.round(m.inr / 1000)}k</span>
                        <div className="seller-bar-track">
                          <div
                            className="seller-bar-fill"
                            style={{ height: `${Math.round((m.inr / maxSpendInr) * 100)}%` }}
                            title={`${m.month}: ${formatPrice(m.inr, currency)}`}
                          />
                        </div>
                        <span className="seller-bar-label">{m.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="acct-panel seller-breakdown-card">
                  <h3>Alert Channels</h3>
                  <div className="seller-cat-bars">
                    <div className="acct-setting-row">
                      <div>
                        <strong>Email Alerts</strong>
                        <span>{alerts.email ? 'Active' : 'Paused'}</span>
                      </div>
                      <span className={`seller-status-pill ${alerts.email ? '' : 'draft'}`} style={{ position: 'static' }}>
                        {alerts.email ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div className="acct-setting-row">
                      <div>
                        <strong>WhatsApp Alerts</strong>
                        <span>{alerts.whatsapp ? 'Active' : 'Paused'}</span>
                      </div>
                      <span className={`seller-status-pill ${alerts.whatsapp ? '' : 'draft'}`} style={{ position: 'static' }}>
                        {alerts.whatsapp ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div className="acct-setting-row">
                      <div>
                        <strong>Watched Categories</strong>
                        <span>{alerts.categories.length} selected</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'source' && (
            <div className="acct-panel">
              <div className="acct-panel-head">
                <div>
                  <h2>Wholesale Sourcing Catalog</h2>
                  <p className="acct-id-note">Estimated 15% bulk margin shown on MOQ enquiries of 10+ units.</p>
                </div>
              </div>

              <div className="seller-filter-bar">
                <label className="side-search" style={{ flex: 1, minWidth: 200 }}>
                  <Search size={14} color="var(--subtle)" />
                  <input
                    type="search"
                    placeholder="Search craft, workshop, state…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
                <select
                  className="catpage-sort-select"
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <label className="side-option" style={{ padding: '0 8px' }}>
                  <input type="checkbox" checked={giOnly} onChange={(e) => setGiOnly(e.target.checked)} />
                  <span>GI-Tag only</span>
                </label>
              </div>

              <div className="seller-listings-grid">
                {sourceList.map((p) => {
                  const baseInr = p.priceInr || Math.round((p.priceUsd || 20) * 84);
                  const wholesaleInr = Math.round(baseInr * 0.85);
                  return (
                    <article className="seller-item-card" key={p.id}>
                      <div className="seller-item-media" onClick={() => onSelectProduct && onSelectProduct(p)}>
                        <img src={p.image} alt={p.title} />
                        {p.giTag && <span className="seller-status-pill">GI Tag</span>}
                      </div>
                      <div className="seller-item-body">
                        <div className="seller-item-top">
                          <strong>{p.title}</strong>
                          <span>{formatPrice(wholesaleInr, currency)}</span>
                        </div>
                        <p className="seller-item-meta">
                          {p.maker} · {p.place}, {p.state} · Retail {formatPrice(baseInr, currency)}
                        </p>
                        <div className="seller-item-actions">
                          <button type="button" onClick={() => openRfq(p)}>
                            Request Bulk Quote
                          </button>
                          <button type="button" onClick={() => onSelectProduct && onSelectProduct(p)}>
                            View Details
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="acct-panel">
              <div className="acct-panel-head">
                <div>
                  <h2>Bulk Enquiries & RFQs</h2>
                  <p className="acct-id-note">Track wholesale orders from enquiry to international delivery.</p>
                </div>
                <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => setTab('source')}>
                  <Plus size={14} /> New Quote
                </button>
              </div>

              <div className="seller-requests-list">
                {enquiries.map((r) => (
                  <div className="seller-req-card" key={r.id}>
                    <div className="seller-req-top">
                      <div>
                        <span className="seller-req-id">{r.id} · {r.date}</span>
                        <h3>{r.productTitle}</h3>
                        <p className="seller-req-buyer">
                          {r.maker} · <Globe size={12} style={{ verticalAlign: '-2px' }} /> {r.destination} · Qty {r.qty} ·{' '}
                          <strong>{formatPrice(r.unitInr * r.qty, currency)}</strong>
                        </p>
                      </div>
                      <span className={`seller-stage-pill stage-${r.stage}`}>
                        {ENQUIRY_STAGES[r.stage]}
                      </span>
                    </div>
                    {r.note && <p className="seller-req-note">“{r.note}”</p>}
                    <div className="seller-req-foot">
                      <div className="seller-stage-dots">
                        {ENQUIRY_STAGES.map((st, idx) => (
                          <span
                            key={st}
                            className={`seller-stage-dot ${idx <= r.stage ? 'done' : ''}`}
                            title={st}
                          />
                        ))}
                      </div>
                      {r.stage < ENQUIRY_STAGES.length - 1 ? (
                        <button
                          type="button"
                          className="pill-btn solid acct-sm-btn"
                          onClick={() => advanceStage(r.id)}
                        >
                          Simulate: {ENQUIRY_STAGES[r.stage + 1]}
                        </button>
                      ) : (
                        <span className="seller-done-label">
                          <ShieldCheck size={14} /> Delivered
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'alerts' && (
            <div className="acct-panel">
              <h2>Cluster & Batch Alerts</h2>
              <p className="acct-id-note">Get notified whenever artisans publish new batches in your chosen crafts or states.</p>

              <div style={{ width: '100%' }}>
                <h4 style={{ marginBottom: 10, fontSize: 13 }}>Watched Categories</h4>
                <div className="acct-alert-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`acct-alert-chip ${alerts.categories.includes(cat) ? 'active' : ''}`}
                      onClick={() => toggleAlertList('categories', cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ width: '100%' }}>
                <h4 style={{ marginBottom: 10, fontSize: 13 }}>Watched States</h4>
                <div className="acct-alert-grid">
                  {states.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`acct-alert-chip ${alerts.states.includes(st) ? 'active' : ''}`}
                      onClick={() => toggleAlertList('states', st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="acct-setting-list">
                {[
                  ['email', 'Email Digest', 'Daily summary of matching new batches.'],
                  ['whatsapp', 'WhatsApp Alerts', 'Instant ping for GI-tagged drops.'],
                  ['telegram', 'Telegram Bot', 'Real-time batch feed inside Telegram.'],
                ].map(([key, title, desc]) => (
                  <label className="acct-toggle-row" key={key}>
                    <div>
                      <strong>{title}</strong>
                      <span>{desc}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(alerts[key])}
                      onChange={() => {
                        persistAlerts({ ...alerts, [key]: !alerts[key] });
                        notify('Alert preferences saved');
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {tab === 'business' && (
            <form className="acct-panel acct-form" onSubmit={saveBiz}>
              <h2>Business & Export Profile</h2>
              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Company / Trading Name</span>
                  <input
                    className="auth-input"
                    value={biz.company}
                    onChange={(e) => setBiz({ ...biz, company: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Business Email</span>
                  <input
                    type="email"
                    className="auth-input"
                    value={biz.email}
                    onChange={(e) => setBiz({ ...biz, email: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Phone / WhatsApp</span>
                  <input
                    type="tel"
                    className="auth-input"
                    placeholder="+91 98XXX XXXXX"
                    value={biz.phone}
                    onChange={(e) => setBiz({ ...biz, phone: e.target.value })}
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">GST / IEC Code (Optional)</span>
                  <input
                    className="auth-input"
                    placeholder="e.g. 08ABCDE1234F1Z5"
                    value={biz.gstOrIec}
                    onChange={(e) => setBiz({ ...biz, gstOrIec: e.target.value })}
                  />
                </label>
              </div>
              <label className="auth-field" style={{ width: '100%' }}>
                <span className="auth-label">Target Markets</span>
                <input
                  className="auth-input"
                  value={biz.markets}
                  onChange={(e) => setBiz({ ...biz, markets: e.target.value })}
                />
              </label>
              <label className="auth-field" style={{ width: '100%' }}>
                <span className="auth-label">Sourcing Focus</span>
                <textarea
                  className="acct-textarea"
                  rows="3"
                  value={biz.notes}
                  onChange={(e) => setBiz({ ...biz, notes: e.target.value })}
                />
              </label>
              <button type="submit" className="pill-btn solid">
                Save Business Profile
              </button>
            </form>
          )}

          {tab === 'settings' && (
            <div className="acct-panel">
              <h2>
                <Settings size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                Trader Account Settings
              </h2>
              <p className="acct-id-note">Manage sourcing defaults, RFQ alerts, and export documentation preferences.</p>
              <div className="acct-setting-list">
                {[
                  ['quoteReplies', 'RFQ quote reply alerts', 'Notify instantly when an artisan responds to a bulk request.'],
                  ['giOnlyDefault', 'Prefer GI-tagged crafts', 'Highlight GI-authorised clusters first in the bulk catalog.'],
                  ['weeklyReport', 'Weekly sourcing summary', 'Receive a summary of spend, RFQs, and new cluster drops.'],
                  ['exportDocsReminder', 'Export compliance reminders', 'Prompt for GST/IEC & packing checklists on international orders.'],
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
        </section>
      </div>

      {rfqProduct && (
        <div className="pdp-backdrop" role="dialog" aria-modal="true" onClick={() => setRfqProduct(null)}>
          <div className="seller-modal" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <h2>Request Bulk Quote</h2>
              <button type="button" className="cart-close-btn" onClick={() => setRfqProduct(null)}>
                <X size={18} />
              </button>
            </div>
            <form className="seller-modal-body" onSubmit={submitRfq}>
              <div className="seller-photo-row">
                <img src={rfqProduct.image} alt={rfqProduct.title} className="seller-photo-preview" />
                <div>
                  <strong style={{ fontSize: 15 }}>{rfqProduct.title}</strong>
                  <p className="acct-id-note" style={{ marginTop: 4 }}>
                    {rfqProduct.maker} · {rfqProduct.place}
                    <br />
                    Est. Wholesale: <strong>{formatPrice(Math.round((rfqProduct.priceInr || 1000) * 0.85), currency)}</strong> / unit
                  </p>
                </div>
              </div>
              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Quantity (Units)</span>
                  <input
                    type="number"
                    min="5"
                    max="1000"
                    className="auth-input"
                    value={rfqDraft.qty}
                    onChange={(e) => setRfqDraft({ ...rfqDraft, qty: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Destination Country</span>
                  <select
                    className="auth-input"
                    value={rfqDraft.destination}
                    onChange={(e) => setRfqDraft({ ...rfqDraft, destination: e.target.value })}
                  >
                    <option>India</option>
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>France</option>
                    <option>Germany</option>
                    <option>Japan</option>
                    <option>Australia</option>
                    <option>United Arab Emirates</option>
                  </select>
                </label>
              </div>
              <label className="auth-field">
                <span className="auth-label">Packaging / Custom Requirements</span>
                <textarea
                  className="acct-textarea"
                  rows="3"
                  placeholder="e.g. Individual QR origin tags, export crating, custom sizes…"
                  value={rfqDraft.note}
                  onChange={(e) => setRfqDraft({ ...rfqDraft, note: e.target.value })}
                />
              </label>
              <div className="seller-modal-foot">
                <button type="button" className="pill-btn outline" onClick={() => setRfqProduct(null)}>
                  Cancel
                </button>
                <button type="submit" className="pill-btn solid">
                  Send Bulk Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

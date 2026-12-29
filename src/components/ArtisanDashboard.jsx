import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  BarChart3,
  Check,
  ChevronRight,
  Eye,
  Hammer,
  ImagePlus,
  Inbox,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  QrCode,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatPrice } from '../lib/mockData.js';

const REQUEST_STAGES = ['Enquiry', 'Accepted', 'Crafting', 'Packed', 'Shipped', 'Delivered'];

const MONTHLY_REVENUE = [
  { month: 'Jul', inr: 18400 },
  { month: 'Aug', inr: 24200 },
  { month: 'Sep', inr: 21800 },
  { month: 'Oct', inr: 36500 },
  { month: 'Nov', inr: 42900 },
  { month: 'Dec', inr: 48600 },
];

const SAMPLE_PHOTOS = [
  '/images/painted-pots.jpg',
  '/images/saffron-wall-platter.jpg',
  '/images/kantha-duffle.jpg',
  '/images/blue-camel.jpg',
  '/images/vermilion-tussar-saree.jpg',
  '/images/brass-peacock-diya.jpg',
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function ArtisanDashboard({
  user,
  currency,
  onLogout,
  onGoHome,
  onSelectProduct,
}) {
  const [tab, setTab] = useState('analytics');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedIds, setSelectedIds] = useState([]);
  const [listPage, setListPage] = useState(1);
  const LIST_PAGE_SIZE = 6;

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__karigarSellerMsg);
    window.__karigarSellerMsg = window.setTimeout(() => setToast(''), 2400);
  };

  const listingsKey = `karigar_seller_listings_${user.id}`;
  const requestsKey = `karigar_seller_requests_${user.id}`;
  const studioKey = `karigar_studio_${user.id}`;
  const prefsKey = `karigar_seller_prefs_${user.id}`;

  const [prefs, setPrefs] = useState(() =>
    readJson(prefsKey, {
      orderAlerts: true,
      lowStockAlerts: true,
      schemeUpdates: true,
      acceptCustom: true,
      vacationMode: false,
    })
  );

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem(prefsKey, JSON.stringify(next));
    notify('Settings updated');
  };

  const [studio, setStudio] = useState(() =>
    readJson(studioKey, {
      id: 'KAR-' + (1100 + (user.id.charCodeAt(user.id.length - 1) % 890)),
      craft: 'Blue pottery',
      state: 'Rajasthan',
      place: 'Jaipur',
      years: '12',
      story: 'Family-run craft studio specialising in handmade, small-batch heritage objects.',
    })
  );

  const [listings, setListings] = useState(() => {
    const stored = readJson(listingsKey, null);
    if (stored) return stored;
    return PRODUCTS.slice(0, 8).map((p, idx) => ({
      ...p,
      status: idx < 5 ? 'active' : idx < 7 ? 'pending' : 'draft',
      views: 420 + idx * 185,
      saves: 24 + idx * 13,
      offers: idx % 3 === 0 ? 3 : idx % 2 === 0 ? 1 : 0,
      featured: idx === 0 || idx === 1,
    }));
  });

  const [requests, setRequests] = useState(() =>
    readJson(requestsKey, [
      {
        id: 'REQ-301',
        buyer: 'Maison Claire Home',
        country: 'France',
        productTitle: 'Kantha & Canvas Duffle Bag (Mulberry Deer)',
        qty: 8,
        totalInr: 26392,
        stage: 1,
        note: 'Please attach individual QR origin tags for retail display.',
        date: '2026-12-27',
      },
      {
        id: 'REQ-302',
        buyer: 'Soho Table Goods',
        country: 'United States',
        productTitle: 'Blue Pottery Wall Plates (2)',
        qty: 6,
        totalInr: 13194,
        stage: 0,
        note: 'Custom cobalt border preferred. Confirm lead time.',
        date: '2026-12-28',
      },
      {
        id: 'REQ-303',
        buyer: 'Ananya Mehta',
        country: 'India',
        productTitle: 'Saffron & Cobalt Floral Wall Platter',
        qty: 2,
        totalInr: 5798,
        stage: 3,
        note: 'Gift wrap requested.',
        date: '2026-12-26',
      },
    ])
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({
    title: '',
    category: CATEGORIES[0],
    craft: studio.craft || 'Blue pottery',
    priceInr: '1499',
    stock: '15',
    leadTimeDays: '5',
    materials: '',
    notes: '',
    image: SAMPLE_PHOTOS[0],
    giTag: false,
  });

  const persistListings = (next) => {
    setListings(next);
    localStorage.setItem(listingsKey, JSON.stringify(next));
  };

  const persistRequests = (next) => {
    setRequests(next);
    localStorage.setItem(requestsKey, JSON.stringify(next));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setDraft({
      title: '',
      category: CATEGORIES[0],
      craft: studio.craft || 'Blue pottery',
      priceInr: '1499',
      stock: '15',
      leadTimeDays: '5',
      materials: '',
      notes: '',
      image: SAMPLE_PHOTOS[0],
      giTag: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setDraft({
      title: item.title,
      category: item.category,
      craft: item.craft,
      priceInr: String(item.priceInr || Math.round((item.priceUsd || 20) * 84)),
      stock: String(item.stock || 10),
      leadTimeDays: String(item.leadTimeDays || 5),
      materials: item.materials || '',
      notes: item.notes || '',
      image: item.image || SAMPLE_PHOTOS[0],
      giTag: Boolean(item.giTag),
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveListing = (e) => {
    e.preventDefault();
    const inr = Math.max(99, parseInt(draft.priceInr, 10) || 999);
    const usd = Math.max(1, Math.round(inr / 84));
    const stock = Math.max(0, parseInt(draft.stock, 10) || 0);
    const lead = Math.max(1, parseInt(draft.leadTimeDays, 10) || 5);

    if (editingId) {
      persistListings(
        listings.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: draft.title.trim(),
                category: draft.category,
                craft: draft.craft.trim(),
                priceInr: inr,
                priceUsd: usd,
                stock,
                leadTimeDays: lead,
                materials: draft.materials.trim(),
                notes: draft.notes.trim(),
                image: draft.image,
                giTag: draft.giTag,
              }
            : item
        )
      );
      notify('Listing updated');
    } else {
      const nextId = 'KR-' + String(Math.floor(2000 + Math.random() * 7999));
      const newItem = {
        id: nextId,
        title: draft.title.trim(),
        category: draft.category,
        craft: draft.craft.trim(),
        artisanId: studio.id,
        maker: user.name,
        state: studio.state,
        place: studio.place,
        priceInr: inr,
        priceUsd: usd,
        stock,
        leadTimeDays: lead,
        materials: draft.materials.trim() || 'Handmade traditional materials',
        notes: draft.notes.trim() || 'Small-batch handcrafted item awaiting verification.',
        image: draft.image,
        giTag: draft.giTag,
        date: new Date().toISOString().slice(0, 10),
        checks: { visited: false, recorded: false, gi: false, quality: false },
        steps: ['Material sourcing', 'Handcrafting', 'Finishing', 'Quality check'],
        status: 'pending',
        views: 1,
        ordersCount: 0,
      };
      persistListings([newItem, ...listings]);
      notify(`Created listing ${nextId} (Pending verification)`);
      setTab('listings');
    }
    setModalOpen(false);
  };

  const toggleListingStatus = (id) => {
    persistListings(
      listings.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'draft' : 'active' }
          : item
      )
    );
    notify('Listing status updated');
  };

  const deleteListing = (id) => {
    persistListings(listings.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    notify('Listing deleted');
  };

  const toggleFeatured = (id) => {
    persistListings(
      listings.map((item) =>
        item.id === id ? { ...item, featured: !item.featured } : item
      )
    );
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const bulkAction = (action) => {
    if (!selectedIds.length) return;
    if (action === 'delete') {
      persistListings(listings.filter((l) => !selectedIds.includes(l.id)));
      notify(`Deleted ${selectedIds.length} listing(s)`);
    } else if (action === 'pause') {
      persistListings(
        listings.map((l) => (selectedIds.includes(l.id) ? { ...l, status: 'draft' } : l))
      );
      notify(`Paused ${selectedIds.length} listing(s)`);
    } else if (action === 'activate') {
      persistListings(
        listings.map((l) => (selectedIds.includes(l.id) ? { ...l, status: 'active' } : l))
      );
      notify(`Activated ${selectedIds.length} listing(s)`);
    }
    setSelectedIds([]);
  };

  const advanceRequest = (id) => {
    persistRequests(
      requests.map((r) =>
        r.id === id && r.stage < REQUEST_STAGES.length - 1
          ? { ...r, stage: r.stage + 1 }
          : r
      )
    );
    notify('Order stage updated');
  };

  const saveStudio = (e) => {
    e.preventDefault();
    localStorage.setItem(studioKey, JSON.stringify(studio));
    notify('Workshop profile saved');
  };

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q && !`${item.id} ${item.title} ${item.category} ${item.craft}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => (a.priceInr || 0) - (b.priceInr || 0));
    if (sortBy === 'price-desc') sorted.sort((a, b) => (b.priceInr || 0) - (a.priceInr || 0));
    if (sortBy === 'views') sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
    return sorted;
  }, [listings, search, statusFilter, sortBy]);

  const activeCount = listings.filter((l) => l.status === 'active').length;
  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const draftCount = listings.filter((l) => l.status === 'draft').length;
  const listTotalPages = Math.max(1, Math.ceil(filteredListings.length / LIST_PAGE_SIZE));
  const safeListPage = Math.min(listPage, listTotalPages);
  const pagedListings = filteredListings.slice(
    (safeListPage - 1) * LIST_PAGE_SIZE,
    safeListPage * LIST_PAGE_SIZE
  );
  const allVisibleSelected =
    pagedListings.length > 0 && pagedListings.every((l) => selectedIds.includes(l.id));

  const totalRevenueInr = MONTHLY_REVENUE.reduce((s, m) => s + m.inr, 0);
  const maxMonthInr = Math.max(...MONTHLY_REVENUE.map((m) => m.inr), 1);
  const totalViews = listings.reduce((s, l) => s + (l.views || 0), 0);
  const openRequestsCount = requests.filter((r) => r.stage < 5).length;

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    for (const l of listings) counts[l.category] = (counts[l.category] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [listings]);

  const navTabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'listings', label: `My Listings (${listings.length})`, icon: Package },
    { id: 'requests', label: `Requests (${openRequestsCount})`, icon: Inbox },
    { id: 'studio', label: 'Karigar ID & Studio', icon: QrCode },
    { id: 'schemes', label: 'Schemes', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <main className="wrap sellerpage">
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">Artisan Studio Dashboard</span>
      </nav>

      <div className="seller-layout">
        <aside className="acct-sidebar">
          <div className="acct-user">
            <div className="acct-avatar">
              <Hammer size={22} />
            </div>
            <div>
              <h1 className="acct-name">{user.name}</h1>
              <p className="acct-email">{studio.id}</p>
            </div>
          </div>

          <span className="auth-role-pill">Artisan Seller</span>
          <p className="acct-role-sub">
            {studio.place}, {studio.state}
          </p>

          <button type="button" className="pill-btn solid seller-create-btn" onClick={openCreateModal}>
            <Plus size={16} /> New Listing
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

          {tab === 'analytics' && (
            <div className="acct-stack">
              <div className="seller-head">
                <div>
                  <h2>Studio Performance</h2>
                  <p className="acct-id-note">Track sales, listing views, and buyer enquiries in real time.</p>
                </div>
                <button type="button" className="pill-btn solid" onClick={openCreateModal}>
                  <Plus size={15} /> Create Listing
                </button>
              </div>

              <div className="seller-kpis">
                <div className="acct-stat-card">
                  <TrendingUp size={18} />
                  <strong>{formatPrice(totalRevenueInr, currency)}</strong>
                  <span>6-Month Sales (Demo)</span>
                </div>
                <div className="acct-stat-card">
                  <Package size={18} />
                  <strong>{listings.length}</strong>
                  <span>Total Listings</span>
                </div>
                <div className="acct-stat-card">
                  <Inbox size={18} />
                  <strong>{openRequestsCount}</strong>
                  <span>Open Requests</span>
                </div>
                <div className="acct-stat-card">
                  <Eye size={18} />
                  <strong>{totalViews.toLocaleString()}</strong>
                  <span>Listing Views</span>
                </div>
              </div>

              <div className="seller-analytics-grid">
                <div className="acct-panel seller-chart-card">
                  <h3>Monthly Sales Trend</h3>
                  <div className="seller-bars">
                    {MONTHLY_REVENUE.map((m) => (
                      <div className="seller-bar-col" key={m.month}>
                        <span className="seller-bar-val">{Math.round(m.inr / 1000)}k</span>
                        <div className="seller-bar-track">
                          <div
                            className="seller-bar-fill"
                            style={{ height: `${Math.round((m.inr / maxMonthInr) * 100)}%` }}
                            title={`${m.month}: ${formatPrice(m.inr, currency)}`}
                          />
                        </div>
                        <span className="seller-bar-label">{m.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="acct-panel seller-breakdown-card">
                  <h3>Listings by Category</h3>
                  <div className="seller-cat-bars">
                    {categoryBreakdown.map(([cat, count]) => (
                      <div className="seller-cat-row" key={cat}>
                        <div className="seller-cat-meta">
                          <span>{cat}</span>
                          <strong>{count}</strong>
                        </div>
                        <div className="seller-progress-track">
                          <div
                            className="seller-progress-fill"
                            style={{ width: `${Math.round((count / Math.max(listings.length, 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'listings' && (
            <div className="acct-stack">
              <div className="pro-hero">
                <div className="pro-hero-left">
                  <span className="pro-hero-sub">Manage, feature and track everything you craft</span>
                  <h2>My listings</h2>
                  <div className="pro-hero-actions">
                    <button type="button" className="pro-btn-light" onClick={openCreateModal}>
                      <Plus size={15} /> New listing
                    </button>
                    <button
                      type="button"
                      className="pro-btn-ghost"
                      onClick={() => setStatusFilter('pending')}
                    >
                      <Pencil size={14} /> Review pending ({pendingCount})
                    </button>
                  </div>
                </div>
                <div className="pro-hero-kpis">
                  <div className="pro-kpi">
                    <span>Active</span>
                    <strong>{activeCount}</strong>
                  </div>
                  <div className="pro-kpi">
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                  </div>
                  <div className="pro-kpi">
                    <span>Paused</span>
                    <strong>{draftCount}</strong>
                  </div>
                  <div className="pro-kpi">
                    <span>Total views</span>
                    <strong>{totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}k` : totalViews}</strong>
                  </div>
                </div>
              </div>

              <div className="pro-assistant-strip">
                <div className="pro-assistant-copy">
                  <span className="pro-assistant-icon">
                    <Sparkles size={15} />
                  </span>
                  <div>
                    <strong>Listing assistant · {pendingCount + draftCount} listings can sell faster</strong>
                    <p>Complete workshop photos and verify GI tags to build buyer trust across global orders.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="pro-btn-light"
                  onClick={() => setStatusFilter(pendingCount ? 'pending' : 'all')}
                >
                  Review suggestions
                </button>
              </div>

              <div className="pro-table-card">
                <div className="pro-toolbar">
                  <div className="pro-status-tabs">
                    {[
                      ['all', 'All', listings.length],
                      ['active', 'Active', activeCount],
                      ['pending', 'Pending', pendingCount],
                      ['draft', 'Paused', draftCount],
                    ].map(([key, label, count]) => (
                      <button
                        key={key}
                        type="button"
                        className={`pro-tab ${statusFilter === key ? 'active' : ''}`}
                        onClick={() => {
                          setStatusFilter(key);
                          setListPage(1);
                        }}
                      >
                        {label} <span>{count}</span>
                      </button>
                    ))}
                  </div>

                  <div className="pro-toolbar-right">
                    <input
                      type="search"
                      className="pro-search"
                      placeholder="Search listings…"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setListPage(1);
                      }}
                    />
                    <select
                      className="pro-sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Sort listings"
                    >
                      <option value="newest">Sort: Newest</option>
                      <option value="views">Sort: Most viewed</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="price-asc">Price: Low to High</option>
                    </select>
                  </div>
                </div>

                {pagedListings.length === 0 ? (
                  <div className="acct-empty" style={{ padding: '40px 24px' }}>
                    <p>No listings match your current filter.</p>
                    <button type="button" className="pill-btn solid" onClick={openCreateModal}>
                      Create new listing
                    </button>
                  </div>
                ) : (
                  <div className="pro-table-scroll">
                    <table className="pro-table">
                      <thead>
                        <tr>
                          <th className="col-check">
                            <input
                              type="checkbox"
                              checked={allVisibleSelected}
                              onChange={() => {
                                if (allVisibleSelected) {
                                  setSelectedIds((prev) =>
                                    prev.filter((id) => !pagedListings.some((l) => l.id === id))
                                  );
                                } else {
                                  setSelectedIds((prev) => [
                                    ...new Set([...prev, ...pagedListings.map((l) => l.id)]),
                                  ]);
                                }
                              }}
                              aria-label="Select all listings"
                            />
                          </th>
                          <th>Listing</th>
                          <th>Price</th>
                          <th>Views</th>
                          <th>Saves</th>
                          <th>Offers</th>
                          <th>Status</th>
                          <th>Feature</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {pagedListings.map((item) => {
                          const checked = selectedIds.includes(item.id);
                          return (
                            <tr key={item.id} className={checked ? 'is-selected' : ''}>
                              <td className="col-check">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSelectRow(item.id)}
                                  aria-label={`Select ${item.title}`}
                                />
                              </td>
                              <td>
                                <div
                                  className="pro-listing-cell"
                                  onClick={() => onSelectProduct && onSelectProduct(item)}
                                >
                                  <img src={item.image} alt={item.title} className="pro-thumb" />
                                  <div>
                                    <strong>{item.title}</strong>
                                    <span>
                                      #{item.id} · Listed {item.date || '2026-12-29'}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="pro-num">{formatPrice(item, currency)}</td>
                              <td className="pro-metric">
                                <Eye size={13} /> {(item.views || 0).toLocaleString()}
                              </td>
                              <td className="pro-metric">
                                <Heart size={13} /> {item.saves || 0}
                              </td>
                              <td className="pro-metric">
                                <Tag size={13} /> {item.offers || 0}
                              </td>
                              <td>
                                <span className={`pro-status ${item.status || 'active'}`}>
                                  <i />
                                  {item.status === 'pending'
                                    ? 'Pending'
                                    : item.status === 'draft'
                                    ? 'Paused'
                                    : 'Active'}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={Boolean(item.featured)}
                                  className={`pro-switch ${item.featured ? 'on' : ''}`}
                                  onClick={() => toggleFeatured(item.id)}
                                  aria-label={`Feature ${item.title}`}
                                >
                                  <span />
                                </button>
                              </td>
                              <td>
                                <div className="pro-row-actions">
                                  <button
                                    type="button"
                                    title="Edit listing"
                                    onClick={() => openEditModal(item)}
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Delete listing"
                                    className="danger"
                                    onClick={() => deleteListing(item.id)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="pro-table-foot">
                  <div className="pro-bulk-bar">
                    <span className="pro-bulk-count">{selectedIds.length} selected</span>
                    <button
                      type="button"
                      disabled={!selectedIds.length}
                      onClick={() => bulkAction('activate')}
                    >
                      Activate
                    </button>
                    <button
                      type="button"
                      disabled={!selectedIds.length}
                      onClick={() => bulkAction('pause')}
                    >
                      Pause
                    </button>
                    <button
                      type="button"
                      className="danger"
                      disabled={!selectedIds.length}
                      onClick={() => bulkAction('delete')}
                    >
                      Delete
                    </button>
                  </div>

                  <div className="pro-pagination">
                    <span>
                      Showing {filteredListings.length ? (safeListPage - 1) * LIST_PAGE_SIZE + 1 : 0}–
                      {Math.min(safeListPage * LIST_PAGE_SIZE, filteredListings.length)} of{' '}
                      {filteredListings.length}
                    </span>
                    <div className="pro-page-btns">
                      {Array.from({ length: listTotalPages }, (_, i) => i + 1).map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={safeListPage === n ? 'active' : ''}
                          onClick={() => setListPage(n)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'requests' && (
            <div className="acct-panel">
              <div>
                <h2>Buyer Requests & Orders</h2>
                <p className="acct-id-note">Accept enquiries, update crafting stages, and track dispatches.</p>
              </div>

              <div className="seller-requests-list">
                {requests.map((r) => (
                  <div className="seller-req-card" key={r.id}>
                    <div className="seller-req-top">
                      <div>
                        <span className="seller-req-id">{r.id} · {r.date}</span>
                        <h3>{r.productTitle}</h3>
                        <p className="seller-req-buyer">
                          {r.buyer} ({r.country}) · Qty {r.qty} · <strong>{formatPrice(r.totalInr, currency)}</strong>
                        </p>
                      </div>
                      <span className={`seller-stage-pill stage-${r.stage}`}>
                        {REQUEST_STAGES[r.stage]}
                      </span>
                    </div>
                    {r.note && <p className="seller-req-note">“{r.note}”</p>}
                    <div className="seller-req-foot">
                      <div className="seller-stage-dots">
                        {REQUEST_STAGES.map((st, idx) => (
                          <span
                            key={st}
                            className={`seller-stage-dot ${idx <= r.stage ? 'done' : ''}`}
                            title={st}
                          />
                        ))}
                      </div>
                      {r.stage < REQUEST_STAGES.length - 1 ? (
                        <button
                          type="button"
                          className="pill-btn solid acct-sm-btn"
                          onClick={() => advanceRequest(r.id)}
                        >
                          Mark as {REQUEST_STAGES[r.stage + 1]}
                        </button>
                      ) : (
                        <span className="seller-done-label">
                          <ShieldCheck size={14} /> Completed
                        </span>
                      )}
                    </div>
                  </div>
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
                    Your permanent maker identity attached to every batch and QR Origin Passport.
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
                <button type="submit" className="pill-btn solid">
                  Save Workshop Profile
                </button>
              </form>
            </div>
          )}

          {tab === 'schemes' && (
            <div className="acct-panel">
              <h2>Government Schemes for Artisans</h2>
              <p className="acct-id-note">
                Key central schemes for craftspeople — confirm eligibility at your nearest Common Service Centre (CSC).
              </p>
              <div className="acct-scheme-list">
                <div className="acct-scheme-item">
                  <strong>PM Vishwakarma</strong>
                  <p>Certificate & ID, ₹500/day training stipend, ₹15,000 toolkit grant, and collateral-free loans at 5%.</p>
                </div>
                <div className="acct-scheme-item">
                  <strong>Pehchan Artisan ID</strong>
                  <p>Official handicraft artisan identity linked to fairs, training workshops, and credit support.</p>
                </div>
                <div className="acct-scheme-item">
                  <strong>NHDP & Cluster Support</strong>
                  <p>Marketing fairs, Guru-Shishya training batches, and shared craft infrastructure.</p>
                </div>
                <div className="acct-scheme-item">
                  <strong>GI Tag & ODOP</strong>
                  <p>Legal protection for regional crafts to boost authenticity and export pricing.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="acct-panel">
              <h2>
                <Settings size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                Artisan Studio Settings
              </h2>
              <p className="acct-id-note">Control notifications, custom order availability, and storefront preferences.</p>
              <div className="acct-setting-list">
                {[
                  ['orderAlerts', 'New order & request alerts', 'Notify immediately when a buyer sends an enquiry.'],
                  ['lowStockAlerts', 'Low stock reminders', 'Warn when any active listing drops below 5 units.'],
                  ['acceptCustom', 'Accept custom orders', 'Allow buyers and traders to request custom sizes or motifs.'],
                  ['schemeUpdates', 'Government scheme updates', 'Show alerts for new PM Vishwakarma & NHDP batches.'],
                  ['vacationMode', 'Pause storefront (Holiday mode)', 'Temporarily hide new orders while away from the workshop.'],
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

      {modalOpen && (
        <div
          className="pdp-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit listing' : 'Create new listing'}
          onClick={() => setModalOpen(false)}
        >
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <h2>{editingId ? 'Edit Listing' : 'Create New Listing'}</h2>
              <button type="button" className="cart-close-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form className="seller-modal-body" onSubmit={saveListing}>
              <div className="seller-photo-row">
                <img src={draft.image} alt="Listing preview" className="seller-photo-preview" />
                <div className="seller-photo-controls">
                  <label className="pill-btn outline acct-sm-btn" style={{ cursor: 'pointer' }}>
                    <ImagePlus size={14} /> Upload Photo
                    <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                  </label>
                  <div className="seller-sample-thumbs">
                    {SAMPLE_PHOTOS.map((src) => (
                      <button
                        key={src}
                        type="button"
                        className={`seller-sample-thumb ${draft.image === src ? 'active' : ''}`}
                        onClick={() => setDraft({ ...draft, image: src })}
                      >
                        <img src={src} alt="Sample" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Product Title</span>
                  <input
                    className="auth-input"
                    placeholder="e.g. Hand-Painted Indigo Vase"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Category</span>
                  <select
                    className="auth-input"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="auth-field">
                  <span className="auth-label">Craft Type</span>
                  <input
                    className="auth-input"
                    placeholder="e.g. Blue pottery"
                    value={draft.craft}
                    onChange={(e) => setDraft({ ...draft, craft: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">
                    Price (INR) · ≈ ${Math.round((parseInt(draft.priceInr, 10) || 0) / 84)} USD
                  </span>
                  <input
                    type="number"
                    min="99"
                    className="auth-input"
                    value={draft.priceInr}
                    onChange={(e) => setDraft({ ...draft, priceInr: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Stock Quantity</span>
                  <input
                    type="number"
                    min="0"
                    className="auth-input"
                    value={draft.stock}
                    onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Lead Time (Days)</span>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    className="auth-input"
                    value={draft.leadTimeDays}
                    onChange={(e) => setDraft({ ...draft, leadTimeDays: e.target.value })}
                    required
                  />
                </label>
              </div>

              <label className="auth-field">
                <span className="auth-label">Materials Used</span>
                <input
                  className="auth-input"
                  placeholder="e.g. Quartz clay, cobalt oxide, natural glaze"
                  value={draft.materials}
                  onChange={(e) => setDraft({ ...draft, materials: e.target.value })}
                  required
                />
              </label>

              <label className="auth-field">
                <span className="auth-label">Product Description</span>
                <textarea
                  className="acct-textarea"
                  rows="3"
                  placeholder="Describe technique, dimensions, finish, and care…"
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                />
              </label>

              <label className="side-option">
                <input
                  type="checkbox"
                  checked={draft.giTag}
                  onChange={(e) => setDraft({ ...draft, giTag: e.target.checked })}
                />
                <span>Claim GI-Tag authorisation (verified by Karigar desk before badge goes live)</span>
              </label>

              <div className="seller-modal-foot">
                <button type="button" className="pill-btn outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="pill-btn solid">
                  {editingId ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

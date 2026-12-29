import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ExternalLink,
  Eye,
  Heart,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  QrCode,
  Send,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
  X,
  AlertCircle,
} from 'lucide-react';
import { formatPrice } from '../lib/mockData.js';
import { createProductApi, deleteProductApi, updateProductApi } from '../lib/productApi.js';
import { fetchOrdersApi, updateOrderStatusApi } from '../lib/orderApi.js';
import { createRfqApi, fetchRfqsApi, updateRfqStatusApi } from '../lib/rfqApi.js';
import { updateProfileApi } from '../lib/authApi.js';
import { SCHEME_LOGOS, TRADES, checkVishwakarma, evaluateAllSchemes } from '../lib/schemesData.js';
import { QRCodeSVG } from 'qrcode.react';

const MONTHLY = [
  { month: 'Jul', value: 18400 },
  { month: 'Aug', value: 24200 },
  { month: 'Sep', value: 21800 },
  { month: 'Oct', value: 36500 },
  { month: 'Nov', value: 42900 },
  { month: 'Dec', value: 48600 },
];

const ORDER_STAGES = ['New', 'Confirmed', 'Crafting', 'Packed', 'Shipped', 'Delivered'];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function UnifiedDashboard({
  user,
  currency,
  onChangeCurrency,
  onLogout,
  onUpdateUser,
  products = [],
  categories = [],
  schemes = [],
  onCatalogChange,
}) {
  const PRODUCTS = products;
  const CATEGORIES = categories;
  const SCHEMES = schemes;
  const isTrader = user.role === 'trader';
  const roleLabel = isTrader ? 'Trader' : 'Artisan';

  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__karigarDashToast);
    window.__karigarDashToast = window.setTimeout(() => setToast(''), 2400);
  };

  const listingsKey = `karigar_dash_listings_${user.id}`;
  const ordersKey = `karigar_dash_orders_${user.id}`;
  const msgsKey = `karigar_dash_msgs_${user.id}`;
  const prefsKey = `karigar_dash_prefs_${user.id}`;
  const rfqsKey = `karigar_dash_rfqs_${user.id}`;
  const alertsKey = `karigar_dash_alerts_${user.id}`;

  const [listings, setListings] = useState(() => {
    const saved = readJson(listingsKey, null);
    if (saved) return saved;
    return PRODUCTS.slice(0, 10).map((p, idx) => ({
      ...p,
      status: idx < 6 ? 'active' : idx < 8 ? 'pending' : 'draft',
      views: 420 + idx * 185,
      saves: 24 + idx * 13,
      offers: idx % 3 === 0 ? 3 : idx % 2 === 0 ? 1 : 0,
      featured: idx === 0 || idx === 1,
    }));
  });

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  React.useEffect(() => {
    let active = true;
    const STATUS_TO_STAGE = { new: 0, confirmed: 1, crafting: 2, packed: 3, shipped: 4, delivered: 5 };
    fetchOrdersApi()
      .then((rows) => {
        if (!active) return;
        setOrders(
          rows.map((o) => ({
            id: o.id,
            item: o.items?.[0]?.title || 'Craft Order',
            party: o.shippingAddress?.fullName || 'Karigar Buyer',
            country: o.shippingAddress?.country || 'India',
            qty: o.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1,
            totalInr: Number(o.totalInr || 0),
            stage: STATUS_TO_STAGE[o.status] ?? 1,
            status: o.status || 'confirmed',
            date: o.createdAt ? o.createdAt.slice(0, 10) : '',
            trackingCode: o.trackingCode || '',
            shippingAddress: o.shippingAddress || null,
            items: o.items || [],
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id]);

  const [threads, setThreads] = useState(() =>
    readJson(
      msgsKey,
      isTrader
        ? [
            {
              id: 'M-1',
              name: 'Jaipur Blue Pottery Guild',
              meta: 'Rajasthan · Wall Plates & Platter',
              unread: true,
              messages: [
                { from: 'them', text: 'For 40+ units we can offer ₹1,680/unit with export foam crating.', time: '11:05 AM' },
                { from: 'me', text: 'Please include GI origin certificate tags inside each box.', time: '11:12 AM' },
              ],
            },
            {
              id: 'M-2',
              name: 'Bhagalpur Silk Collective',
              meta: 'Bihar · Tussar Silk Sarees',
              unread: true,
              messages: [
                { from: 'them', text: 'New vermilion & ochre batch of 25 sarees completes loom weaving Friday.', time: 'Yesterday' },
              ],
            },
            {
              id: 'M-3',
              name: 'Kutch Stitch Co-op',
              meta: 'Gujarat · Kantha Duffle Bags',
              unread: false,
              messages: [
                { from: 'them', text: 'Sample dispatch tracking shared for your Milan showroom review.', time: '2d ago' },
              ],
            },
          ]
        : [
            {
              id: 'M-1',
              name: 'Maison Claire Home',
              meta: 'France · Kantha Duffle Bag',
              unread: true,
              messages: [
                { from: 'them', text: 'Hello! Can you attach individual QR Origin Passport tags for all 8 duffles?', time: '10:24 AM' },
                { from: 'me', text: 'Yes, every bag includes its woven Karigar QR passport tag.', time: '10:31 AM' },
              ],
            },
            {
              id: 'M-2',
              name: 'Soho Table Goods',
              meta: 'United States · Wall Plates',
              unread: true,
              messages: [
                { from: 'them', text: 'Do you offer custom cobalt border packing for wholesale orders?', time: 'Yesterday' },
              ],
            },
            {
              id: 'M-3',
              name: 'Karigar Verification Desk',
              meta: 'Platform Support',
              unread: false,
              messages: [
                { from: 'them', text: 'Your workshop profile is verified. New batch tags are ready to print.', time: '2d ago' },
              ],
            },
          ]
    )
  );
  const [activeThreadId, setActiveThreadId] = useState('M-1');
  const [replyText, setReplyText] = useState('');
  const [msgSearch, setMsgSearch] = useState('');

  // Trader <-> Artisan Bulk RFQs (synced live with Supabase)
  const RFQ_STAGES = ['RFQ Sent', 'Quoted', 'Sampling', 'PO Issued', 'In Transit', 'Received'];
  const RFQ_KEYS = ['sent', 'quoted', 'sampling', 'po_issued', 'in_transit', 'received'];
  const [rfqs, setRfqs] = useState([]);

  React.useEffect(() => {
    let active = true;
    const mapStage = { sent: 0, quoted: 1, sampling: 2, po_issued: 3, in_transit: 4, received: 5, closed: 5 };
    fetchRfqsApi()
      .then((rows) => {
        if (!active) return;
        setRfqs(rows.map((r) => ({ ...r, stage: mapStage[r.status] ?? 0 })));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id]);
  const [alerts, setAlerts] = useState(() =>
    readJson(alertsKey, [
      { id: 'AL-1', category: 'Blue Pottery & Ceramics', state: 'Rajasthan', channel: 'WhatsApp', active: true },
      { id: 'AL-2', category: 'Sarees & Ethnic Wear', state: 'Bihar', channel: 'Email', active: true },
      { id: 'AL-3', category: 'Bags & Accessories', state: 'Gujarat', channel: 'In-app', active: false },
    ])
  );
  const [alertDraft, setAlertDraft] = useState({ category: CATEGORIES[0], state: 'Rajasthan', channel: 'Email' });
  const [catQuery, setCatQuery] = useState('');
  const [catGiOnly, setCatGiOnly] = useState(false);
  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [rfqDraft, setRfqDraft] = useState({
    item: '',
    supplier: '',
    state: 'Rajasthan',
    qty: '25',
    unitInr: '1499',
  });

  const [prefs, setPrefs] = useState(() =>
    readJson(prefsKey, {
      orderAlerts: true,
      msgAlerts: true,
      schemeAlerts: true,
      giFirst: true,
      holidayMode: false,
    })
  );

  // Listing table controls
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedIds, setSelectedIds] = useState([]);
  const [listPage, setListPage] = useState(1);
  const PAGE_SIZE = 6;

  // Create / edit modal (synced with /create route)
  const [modalOpen, setModalOpen] = useState(() => window.location.pathname === '/create');
  const [editingId, setEditingId] = useState(null);
  const [savingListing, setSavingListing] = useState(false);
  const [passportModal, setPassportModal] = useState(null);
  const [artisanModal, setArtisanModal] = useState(null);

  React.useEffect(() => {
    const onPop = () => setModalOpen(window.location.pathname === '/create');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const [draft, setDraft] = useState({
    title: '',
    category: CATEGORIES[0],
    craft: 'Blue pottery',
    priceInr: '1499',
    stock: '15',
    materials: '',
    notes: '',
    image: '',
  });

  // Profile editing state (synced to Supabase profiles)
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    altPhone: user.altPhone || '',
    studioName: user.studioName || '',
    craftSpecialty: user.craftSpecialty || '',
    state: user.state || '',
    gstNo: user.gstNo || '',
    iecCode: user.iecCode || '',
    bio: user.bio || '',
    avatarUrl: user.avatarUrl || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  React.useEffect(() => {
    setProfileForm({
      name: user.name || '',
      phone: user.phone || '',
      altPhone: user.altPhone || '',
      studioName: user.studioName || '',
      craftSpecialty: user.craftSpecialty || '',
      state: user.state || '',
      gstNo: user.gstNo || '',
      iecCode: user.iecCode || '',
      bio: user.bio || '',
      avatarUrl: user.avatarUrl || '',
    });
  }, [user]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      setProfileForm((p) => ({ ...p, avatarUrl: dataUrl }));
      try {
        const updated = await updateProfileApi({ avatarUrl: dataUrl });
        if (onUpdateUser) onUpdateUser(updated);
        notify('Profile photo updated');
      } catch (err) {
        notify(err.message || 'Could not update photo');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateProfileApi(profileForm);
      if (onUpdateUser) onUpdateUser(updated);
      setEditingProfile(false);
      notify('Profile saved to database');
    } catch (err) {
      notify(err.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Scheme eligibility checker state
  const [eligForm, setEligForm] = useState({
    age: '28',
    trade: 'potter',
    state: 'Rajasthan',
    selfEmployed: 'yes',
    govtFamily: 'no',
    priorLoan: 'no',
    familyRegistered: 'no',
    hasAadhaar: 'yes',
    hasBank: 'yes',
    hasPehchan: 'no',
    inCluster: 'no',
  });
  const schemeResults = useMemo(
    () =>
      evaluateAllSchemes(eligForm, {
        listingCount: listings.length,
        karigarId: user.karigarId,
      }),
    [eligForm, listings.length, user.karigarId]
  );
  const eligSummary = useMemo(() => {
    const vals = Object.values(schemeResults);
    return {
      eligible: vals.filter((r) => r.status === 'eligible').length,
      action: vals.filter((r) => r.status === 'action_needed').length,
      notEligible: vals.filter((r) => r.status === 'not_eligible').length,
    };
  }, [schemeResults]);

  const persistListings = (next) => {
    setListings(next);
    localStorage.setItem(listingsKey, JSON.stringify(next));
  };

  const closeModal = () => {
    setModalOpen(false);
    if (window.location.pathname === '/create') {
      window.history.pushState({}, '', '/me');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setDraft({
      title: '',
      category: CATEGORIES[0] || 'Blue Pottery & Ceramics',
      craft: 'Blue pottery',
      priceInr: '1499',
      stock: '15',
      materials: '',
      notes: '',
      image: '',
    });
    setModalOpen(true);
    if (window.location.pathname !== '/create') {
      window.history.pushState({}, '', '/create');
    }
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setDraft({
      title: item.title,
      category: item.category,
      craft: item.craft,
      priceInr: String(item.priceInr || 1499),
      stock: String(item.stock || 10),
      materials: item.materials || '',
      notes: item.notes || '',
      image: item.image || '',
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' && setDraft((p) => ({ ...p, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const saveListing = async (e) => {
    e.preventDefault();
    const inr = Math.max(99, parseInt(draft.priceInr, 10) || 999);
    const payload = {
      ...draft,
      priceInr: inr,
      stock: Math.max(0, parseInt(draft.stock, 10) || 0),
    };
    setSavingListing(true);
    try {
      if (editingId) {
        const updated = await updateProductApi(editingId, payload);
        persistListings(listings.map((l) => (l.id === editingId ? { ...l, ...updated } : l)));
        notify('Listing updated in database');
      } else {
        const created = await createProductApi(payload);
        const createdItem = { ...created, maker: user.name, views: 0, saves: 0, offers: 0 };
        persistListings([createdItem, ...listings]);
        notify(`Saved ${created.id} — QR Passport generated`);
        setTab('listings');
        if (onCatalogChange) await onCatalogChange();
        closeModal();
        setPassportModal(createdItem);
        return;
      }
      if (onCatalogChange) await onCatalogChange();
      closeModal();
    } catch (err) {
      notify(err.message || 'Could not save listing');
    } finally {
      setSavingListing(false);
    }
  };

  const toggleFeatured = (id) =>
    persistListings(listings.map((l) => (l.id === id ? { ...l, featured: !l.featured } : l)));

  const deleteListing = async (id) => {
    try {
      await deleteProductApi(id);
      persistListings(listings.filter((l) => l.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      if (onCatalogChange) await onCatalogChange();
      notify('Listing deleted from database');
    } catch (err) {
      notify(err.message || 'Could not delete listing');
    }
  };

  const bulkAction = (action) => {
    if (!selectedIds.length) return;
    if (action === 'delete') persistListings(listings.filter((l) => !selectedIds.includes(l.id)));
    if (action === 'pause') persistListings(listings.map((l) => (selectedIds.includes(l.id) ? { ...l, status: 'draft' } : l)));
    if (action === 'activate') persistListings(listings.map((l) => (selectedIds.includes(l.id) ? { ...l, status: 'active' } : l)));
    notify(`Updated ${selectedIds.length} listing(s)`);
    setSelectedIds([]);
  };

  const advanceOrder = async (id) => {
    const STAGE_KEYS = ['new', 'confirmed', 'crafting', 'packed', 'shipped', 'delivered'];
    const target = orders.find((o) => o.id === id);
    if (!target || target.stage >= 5) return;
    const nextStage = target.stage + 1;
    try {
      await updateOrderStatusApi(id, STAGE_KEYS[nextStage]);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, stage: nextStage, status: STAGE_KEYS[nextStage] } : o)));
      setSelectedOrder((prev) => (prev && prev.id === id ? { ...prev, stage: nextStage, status: STAGE_KEYS[nextStage] } : prev));
      notify(`Order marked ${ORDER_STAGES[nextStage]}`);
    } catch (err) {
      notify(err.message || 'Could not update order status');
    }
  };

  const sendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const next = threads.map((t) =>
      t.id === activeThreadId
        ? {
            ...t,
            unread: false,
            messages: [...t.messages, { from: 'me', text: replyText.trim(), time: 'Just now' }],
          }
        : t
    );
    setThreads(next);
    localStorage.setItem(msgsKey, JSON.stringify(next));
    setReplyText('');
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem(prefsKey, JSON.stringify(next));
    notify('Settings saved');
  };

  const openArtisanProfile = (p) => {
    const makerName = p.maker || (p.place ? `${p.place} Studio` : 'Verified Karigar Studio');
    const items = PRODUCTS.filter(
      (x) => (p.sellerId && x.sellerId === p.sellerId) || x.maker === makerName
    );
    setArtisanModal({
      name: makerName,
      karigarId: p.artisanId || 'KAR-VERIFIED',
      state: p.state || 'India',
      craft: p.craft || p.category || '',
      image: p.image || '',
      items: items.length > 0 ? items : [p],
    });
  };

  const startChatWithArtisan = (artisan) => {
    const existing = threads.find(
      (t) => t.name.toLowerCase() === String(artisan.name || '').toLowerCase()
    );
    if (existing) {
      setActiveThreadId(existing.id);
    } else {
      const newId = 'M-' + Date.now();
      const newThread = {
        id: newId,
        name: artisan.name,
        meta: `${artisan.state || 'India'} · ${artisan.karigarId || 'Verified Maker'}`,
        unread: false,
        messages: [
          {
            from: 'me',
            text: `Hi ${artisan.name}, I'd like to discuss wholesale pricing and lead times for your collection.`,
            time: 'Just now',
          },
        ],
      };
      const next = [newThread, ...threads];
      setThreads(next);
      localStorage.setItem(msgsKey, JSON.stringify(next));
      setActiveThreadId(newId);
    }
    setArtisanModal(null);
    setTab('messages');
    notify(`Opened chat with ${artisan.name}`);
  };

  const openRfqForProduct = (p) => {
    setRfqDraft({
      productId: p.id,
      supplierId: p.sellerId || null,
      item: p.title,
      supplier: p.maker || 'Verified Craft Cluster',
      state: p.state || 'Rajasthan',
      qty: '25',
      unitInr: String(Math.round((p.priceInr || 1200) * 0.85)),
    });
    setRfqModalOpen(true);
  };

  const createRfq = async (e) => {
    e.preventDefault();
    try {
      const created = await createRfqApi({
        productId: rfqDraft.productId || null,
        supplierId: rfqDraft.supplierId || null,
        item: rfqDraft.item,
        supplier: rfqDraft.supplier,
        state: rfqDraft.state,
        qty: Math.max(5, parseInt(rfqDraft.qty, 10) || 20),
        unitInr: Math.max(99, parseInt(rfqDraft.unitInr, 10) || 999),
      });
      setRfqs((prev) => [{ ...created, stage: 0 }, ...prev]);
      setRfqModalOpen(false);
      notify(`Sent ${created.id} to artisan`);
      setTab('rfqs');
    } catch (err) {
      notify(err.message || 'Could not send RFQ');
    }
  };

  const advanceRfq = async (id) => {
    const target = rfqs.find((r) => r.id === id);
    if (!target || target.stage >= 5) return;
    const nextStage = target.stage + 1;
    try {
      await updateRfqStatusApi(id, RFQ_KEYS[nextStage]);
      setRfqs((prev) => prev.map((r) => (r.id === id ? { ...r, stage: nextStage, status: RFQ_KEYS[nextStage] } : r)));
      notify(`RFQ marked ${RFQ_STAGES[nextStage]}`);
    } catch (err) {
      notify(err.message || 'Could not update RFQ');
    }
  };

  const addAlert = (e) => {
    e.preventDefault();
    const next = [{ id: 'AL-' + Date.now(), ...alertDraft, active: true }, ...alerts];
    setAlerts(next);
    localStorage.setItem(alertsKey, JSON.stringify(next));
    notify('Cluster alert added');
  };

  const toggleAlert = (id) => {
    const next = alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
    setAlerts(next);
    localStorage.setItem(alertsKey, JSON.stringify(next));
  };

  const deleteAlert = (id) => {
    const next = alerts.filter((a) => a.id !== id);
    setAlerts(next);
    localStorage.setItem(alertsKey, JSON.stringify(next));
    notify('Alert removed');
  };

  const activeCount = listings.filter((l) => l.status === 'active').length;
  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const draftCount = listings.filter((l) => l.status === 'draft').length;
  const totalViews = listings.reduce((s, l) => s + (l.views || 0), 0);
  const unreadMsgs = threads.filter((t) => t.unread).length;
  const openOrders = orders.filter((o) => o.stage < 5).length;
  const openRfqs = rfqs.filter((r) => r.stage < 5).length;
  const activeAlertsCount = alerts.filter((a) => a.active).length;
  const traderSpendTotal = rfqs.reduce((s, r) => s + r.qty * r.unitInr, 0);

  const catalogItems = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (catGiOnly && !p.giTag) return false;
      if (q && !`${p.title} ${p.category} ${p.craft} ${p.state}`.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 12);
  }, [catQuery, catGiOnly]);

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = listings.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (q && !`${l.id} ${l.title} ${l.category} ${l.craft}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => (a.priceInr || 0) - (b.priceInr || 0));
    if (sortBy === 'price-desc') sorted.sort((a, b) => (b.priceInr || 0) - (a.priceInr || 0));
    if (sortBy === 'views') sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
    return sorted;
  }, [listings, statusFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / PAGE_SIZE));
  const safePage = Math.min(listPage, totalPages);
  const pagedListings = filteredListings.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const allChecked = pagedListings.length > 0 && pagedListings.every((l) => selectedIds.includes(l.id));
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const maxMonth = Math.max(...MONTHLY.map((m) => m.value));

  const navItems = isTrader
    ? [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'catalog', label: 'Sourcing Catalog', icon: Package, badge: PRODUCTS.length },
        { id: 'rfqs', label: 'Bulk RFQs', icon: ShoppingBag, badge: openRfqs },
        { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgs || null },
        { id: 'alerts', label: 'Cluster Alerts', icon: Bell, badge: activeAlertsCount || null },
        { id: 'analytics', label: 'Spend Analytics', icon: BarChart3 },
        { id: 'settings', label: 'Settings', icon: Settings },
      ]
    : [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'listings', label: 'Listings', icon: Package, badge: listings.length },
        { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: openOrders },
        { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgs || null },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'schemes', label: 'Schemes', icon: Sparkles },
        { id: 'settings', label: 'Settings', icon: Settings },
      ];

  return (
    <div className={`ud-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <aside className="ud-sidebar">
        <div className="ud-brand-row">
          {!collapsed && <img src="/karigar-logo.png" alt="karigar" className="ud-logo" />}
          <button
            type="button"
            className="ud-collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav className="ud-nav" aria-label="Dashboard sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                className={`ud-nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={18} />
                {!collapsed && <span className="ud-nav-label">{item.label}</span>}
                {!collapsed && item.badge > 0 && <span className="ud-nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="ud-sidebar-foot">
          <button
            type="button"
            className={`ud-user-chip ${tab === 'profile' ? 'is-active' : ''}`}
            title="Edit profile"
            onClick={() => setTab('profile')}
            style={{
              width: '100%',
              border: 0,
              background: tab === 'profile' ? 'rgba(23,23,22,0.06)' : 'transparent',
              borderRadius: 12,
              cursor: 'pointer',
              textAlign: 'left',
              padding: 6,
            }}
          >
            <span className="ud-avatar" style={{ overflow: 'hidden' }}>
              {profileForm.avatarUrl || user.avatarUrl ? (
                <img
                  src={profileForm.avatarUrl || user.avatarUrl}
                  alt={user.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </span>
            {!collapsed && (
              <div className="ud-user-meta">
                <strong>{user.name}</strong>
                <span>{user.karigarId || `${roleLabel} Account`}</span>
              </div>
            )}
          </button>
          <button type="button" className="ud-logout-btn" title="Log out" onClick={onLogout}>
            <LogOut size={16} />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </aside>

      <div className="ud-main">
        <header className="ud-topbar">
          <div>
            <span className="ud-topbar-role">{roleLabel} Workspace</span>
            <h1>{tab === 'profile' ? 'Profile' : navItems.find((n) => n.id === tab)?.label}</h1>
          </div>
          <div className="ud-topbar-actions">
            <select
              className="catpage-sort-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value)}
              aria-label="Currency"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
            <button type="button" className="nav-icon-btn" aria-label="Alerts" onClick={() => setTab('messages')}>
              <Bell size={18} />
              {unreadMsgs > 0 && <span className="nav-notif-dot" />}
            </button>
            {isTrader ? (
              <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => setRfqModalOpen(true)}>
                <Plus size={14} /> New RFQ
              </button>
            ) : (
              <button type="button" className="pill-btn solid acct-sm-btn" onClick={openCreateModal}>
                <Plus size={14} /> New listing
              </button>
            )}
          </div>
        </header>

        <div className="ud-content">
          {toast && (
            <div className="acct-banner-msg" role="status">
              <CheckCircle2 size={15} /> {toast}
            </div>
          )}

          {tab === 'overview' && (
            <div className="acct-stack">
              <div className="seller-kpis">
                {isTrader ? (
                  <>
                    <div className="acct-stat-card">
                      <span>Active RFQs</span>
                      <strong>{openRfqs}</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Sourcing Spend (6M)</span>
                      <strong>{formatPrice(traderSpendTotal, currency)}</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Verified Suppliers</span>
                      <strong>14</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Active Alerts</span>
                      <strong>{activeAlertsCount}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="acct-stat-card">
                      <span>Active Listings</span>
                      <strong>{activeCount}</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Pending Review</span>
                      <strong>{pendingCount}</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Open Orders</span>
                      <strong>{openOrders}</strong>
                    </div>
                    <div className="acct-stat-card">
                      <span>Total Views</span>
                      <strong>{totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}k` : totalViews}</strong>
                    </div>
                  </>
                )}
              </div>

              <div className="ud-ov-grid">
                <div className="acct-panel seller-chart-card">
                  <div className="acct-panel-head">
                    <h3>{isTrader ? 'Monthly Sourcing Spend' : 'Monthly Performance'}</h3>
                    <button type="button" className="text-link" onClick={() => setTab('analytics')}>
                      Full analytics
                    </button>
                  </div>
                  <div className="chart-frame">
                    <div className="chart-y-axis" aria-hidden="true">
                      <span>{Math.round(maxMonth / 1000)}k</span>
                      <span>{Math.round(maxMonth / 2000)}k</span>
                      <span>0</span>
                    </div>
                    <div className="chart-plot">
                      <div className="chart-gridlines" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="chart-bars">
                        {MONTHLY.map((m, idx) => {
                          const isCurrent = idx === MONTHLY.length - 1;
                          return (
                            <div className="chart-col" key={m.month}>
                              <div className="chart-bar-wrap">
                                <div
                                  className={`chart-bar ${isCurrent ? 'current' : ''}`}
                                  style={{ height: `${Math.round((m.value / maxMonth) * 100)}%` }}
                                >
                                  <span className="chart-tooltip">{formatPrice(m.value, currency)}</span>
                                </div>
                              </div>
                              <span className={`chart-x-label ${isCurrent ? 'current' : ''}`}>{m.month}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="acct-panel seller-breakdown-card">
                  <div className="acct-panel-head">
                    <h3>{isTrader ? 'Recent Bulk RFQs' : 'Recent Orders'}</h3>
                    <button type="button" className="text-link" onClick={() => setTab(isTrader ? 'rfqs' : 'orders')}>
                      Manage all
                    </button>
                  </div>
                  <div className="ud-ov-orders">
                    {isTrader
                      ? rfqs.slice(0, 4).map((r) => (
                          <div className="ud-ov-order-row" key={r.id}>
                            <div>
                              <strong>{r.supplier}</strong>
                              <span>{r.item} · Qty {r.qty}</span>
                            </div>
                            <div className="ud-ov-order-right">
                              <strong>{formatPrice(r.qty * r.unitInr, currency)}</strong>
                              <span className={`seller-stage-pill stage-${r.stage}`}>{RFQ_STAGES[r.stage]}</span>
                            </div>
                          </div>
                        ))
                      : orders.length === 0
                      ? <p style={{ fontSize: 13, color: 'var(--muted)', padding: '12px 0' }}>No orders placed yet.</p>
                      : orders.slice(0, 4).map((o) => {
                          const thumb = o.items?.[0]?.image || PRODUCTS.find((p) => p.id === o.items?.[0]?.productId)?.image || '';
                          return (
                          <div className="ud-ov-order-row" key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedOrder(o)}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                              {thumb && (
                                <img src={thumb} alt={o.item} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                              )}
                              <div style={{ minWidth: 0 }}>
                                <strong>{o.party}</strong>
                                <span>{o.item}</span>
                              </div>
                            </div>
                            <div className="ud-ov-order-right">
                              <strong>{formatPrice(o.totalInr, currency)}</strong>
                              <span className={`seller-stage-pill stage-${o.stage}`}>{ORDER_STAGES[o.stage]}</span>
                            </div>
                          </div>
                          );
                        })}
                  </div>
                </div>
              </div>

              <div className="acct-panel">
                <div className="acct-panel-head">
                  <h3>{isTrader ? 'Recommended Wholesale Lots' : 'Top Performing Listings'}</h3>
                  <button type="button" className="text-link" onClick={() => setTab(isTrader ? 'catalog' : 'listings')}>
                    {isTrader ? 'Open catalog' : 'Open all listings'}
                  </button>
                </div>
                <div className="ud-ov-top-grid">
                  {isTrader
                    ? PRODUCTS.slice(0, 4).map((item) => (
                        <div className="ud-ov-top-card" key={item.id} onClick={() => openRfqForProduct(item)}>
                          <img src={item.image} alt={item.title} />
                          <div>
                            <strong>{item.title}</strong>
                            <span>{formatPrice(Math.round(item.priceInr * 0.85), currency)}/unit · MOQ 20</span>
                          </div>
                        </div>
                      ))
                    : [...listings]
                        .sort((a, b) => (b.views || 0) - (a.views || 0))
                        .slice(0, 4)
                        .map((item) => (
                          <div className="ud-ov-top-card" key={item.id} onClick={() => setTab('listings')}>
                            <img src={item.image} alt={item.title} />
                            <div>
                              <strong>{item.title}</strong>
                              <span>{formatPrice(item, currency)} · {(item.views || 0).toLocaleString()} views</span>
                            </div>
                          </div>
                        ))}
                </div>
              </div>
            </div>
          )}

          {isTrader && tab === 'catalog' && (
            <div className="pro-table-card">
              <div className="pro-toolbar">
                <div className="pro-toolbar-right" style={{ marginLeft: 0, width: '100%', justifyContent: 'space-between' }}>
                  <input
                    type="search"
                    className="pro-search"
                    placeholder="Search craft, state, category…"
                    value={catQuery}
                    onChange={(e) => setCatQuery(e.target.value)}
                  />
                  <label className="pro-tab" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={catGiOnly} onChange={(e) => setCatGiOnly(e.target.checked)} />
                    GI-Tagged only
                  </label>
                </div>
              </div>
              <div className="pro-table-scroll">
                <table className="pro-table">
                  <thead>
                    <tr>
                      <th>Lot</th>
                      <th>Origin</th>
                      <th>Retail</th>
                      <th>Wholesale (-15%)</th>
                      <th>MOQ</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {catalogItems.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="pro-listing-cell">
                            <img src={p.image} alt={p.title} className="pro-thumb" />
                            <div>
                              <strong>{p.title}</strong>
                              <span>{p.category}{p.giTag ? ' · GI Verified' : ''}</span>
                            </div>
                          </div>
                        </td>
                        <td>{p.state}</td>
                        <td className="pro-num" style={{ opacity: 0.65 }}>{formatPrice(p, currency)}</td>
                        <td className="pro-num">{formatPrice(Math.round(p.priceInr * 0.85), currency)}</td>
                        <td className="pro-metric">20 pcs</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" className="pill-btn outline acct-sm-btn" onClick={() => openArtisanProfile(p)}>
                              View Artisan
                            </button>
                            <button
                              type="button"
                              className="nav-icon-btn"
                              title="Message Artisan"
                              aria-label={`Message ${p.maker || 'artisan'}`}
                              onClick={() =>
                                startChatWithArtisan({
                                  name: p.maker || (p.place ? `${p.place} Studio` : 'Verified Karigar Studio'),
                                  karigarId: p.artisanId || 'KAR-VERIFIED',
                                  state: p.state || 'India',
                                })
                              }
                            >
                              <MessageSquare size={15} />
                            </button>
                            <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => openRfqForProduct(p)}>
                              Request Quote
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {isTrader && tab === 'rfqs' && (
            <div className="acct-panel">
              <h2>Bulk RFQs & Purchase Orders</h2>
              <div className="seller-requests-list">
                {rfqs.map((r) => (
                  <div className="seller-req-card" key={r.id}>
                    <div className="seller-req-top">
                      <div>
                        <span className="seller-req-id">{r.id} · {r.date}</span>
                        <h3>{r.item}</h3>
                        <p className="seller-req-buyer">
                          {r.supplier} ({r.state}) · Qty {r.qty} · <strong>{formatPrice(r.qty * r.unitInr, currency)}</strong>
                        </p>
                      </div>
                      <span className={`seller-stage-pill stage-${r.stage}`}>{RFQ_STAGES[r.stage]}</span>
                    </div>
                    <div className="seller-req-foot">
                      <div className="seller-stage-dots">
                        {RFQ_STAGES.map((st, idx) => (
                          <span key={st} className={`seller-stage-dot ${idx <= r.stage ? 'done' : ''}`} />
                        ))}
                      </div>
                      {r.stage < 5 ? (
                        <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => advanceRfq(r.id)}>
                          Mark {RFQ_STAGES[r.stage + 1]}
                        </button>
                      ) : (
                        <span className="seller-done-label"><ShieldCheck size={14} /> Received</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isTrader && tab === 'alerts' && (
            <div className="acct-stack">
              <form className="acct-panel" onSubmit={addAlert}>
                <h2>New Cluster Alert</h2>
                <div className="acct-form-grid">
                  <label className="auth-field">
                    <span className="auth-label">Category</span>
                    <select className="auth-input" value={alertDraft.category} onChange={(e) => setAlertDraft({ ...alertDraft, category: e.target.value })}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">State Cluster</span>
                    <select className="auth-input" value={alertDraft.state} onChange={(e) => setAlertDraft({ ...alertDraft, state: e.target.value })}>
                      {['Rajasthan', 'Gujarat', 'Bihar', 'Uttar Pradesh', 'West Bengal', 'Kashmir', 'Tamil Nadu'].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Channel</span>
                    <select className="auth-input" value={alertDraft.channel} onChange={(e) => setAlertDraft({ ...alertDraft, channel: e.target.value })}>
                      {['Email', 'WhatsApp', 'In-app'].map((ch) => <option key={ch}>{ch}</option>)}
                    </select>
                  </label>
                </div>
                <button type="submit" className="pill-btn solid acct-sm-btn">
                  <Plus size={14} /> Add Alert
                </button>
              </form>

              <div className="acct-panel">
                <h2>Subscribed Clusters</h2>
                <div className="acct-setting-list">
                  {alerts.map((a) => (
                    <div className="acct-toggle-row" key={a.id}>
                      <div>
                        <strong>{a.category}</strong>
                        <span>{a.state} · {a.channel}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <input type="checkbox" checked={a.active} onChange={() => toggleAlert(a.id)} />
                        <button type="button" className="text-link" onClick={() => deleteAlert(a.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'listings' && (
            <div className="pro-table-card">
              <div className="pro-toolbar">
                <div className="pro-status-tabs">
                  {[
                    ['all', 'All', listings.length],
                    ['active', 'Active', activeCount],
                    ['pending', 'Pending', pendingCount],
                    ['draft', 'Paused', draftCount],
                  ].map(([k, lbl, cnt]) => (
                    <button
                      key={k}
                      type="button"
                      className={`pro-tab ${statusFilter === k ? 'active' : ''}`}
                      onClick={() => {
                        setStatusFilter(k);
                        setListPage(1);
                      }}
                    >
                      {lbl} <span>{cnt}</span>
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
                  <select className="pro-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="newest">Sort: Newest</option>
                    <option value="views">Most viewed</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="price-asc">Price: Low to High</option>
                  </select>
                </div>
              </div>

              <div className="pro-table-scroll">
                <table className="pro-table">
                  <thead>
                    <tr>
                      <th className="col-check">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={() =>
                            setSelectedIds(
                              allChecked
                                ? selectedIds.filter((id) => !pagedListings.some((l) => l.id === id))
                                : [...new Set([...selectedIds, ...pagedListings.map((l) => l.id)])]
                            )
                          }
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
                    {pagedListings.map((item) => (
                      <tr key={item.id} className={selectedIds.includes(item.id) ? 'is-selected' : ''}>
                        <td className="col-check">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() =>
                              setSelectedIds((prev) =>
                                prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                              )
                            }
                          />
                        </td>
                        <td>
                          <div className="pro-listing-cell">
                            <img src={item.image} alt={item.title} className="pro-thumb" />
                            <div>
                              <strong>{item.title}</strong>
                              <span>#{item.id} · {item.category}</span>
                            </div>
                          </div>
                        </td>
                        <td className="pro-num">{formatPrice(item, currency)}</td>
                        <td className="pro-metric"><Eye size={13} /> {(item.views || 0).toLocaleString()}</td>
                        <td className="pro-metric"><Heart size={13} /> {item.saves || 0}</td>
                        <td className="pro-metric"><Tag size={13} /> {item.offers || 0}</td>
                        <td>
                          <span className={`pro-status ${item.status}`}>
                            <i />
                            {item.status === 'pending' ? 'Pending' : item.status === 'draft' ? 'Paused' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={Boolean(item.featured)}
                            className={`pro-switch ${item.featured ? 'on' : ''}`}
                            onClick={() => toggleFeatured(item.id)}
                          >
                            <span />
                          </button>
                        </td>
                        <td>
                          <div className="pro-row-actions">
                            <button
                              type="button"
                              title="QR Origin Passport"
                              onClick={() => setPassportModal(item)}
                            >
                              <QrCode size={14} />
                            </button>
                            <button type="button" title="Edit" onClick={() => openEditModal(item)}>
                              <Pencil size={14} />
                            </button>
                            <button type="button" title="Delete" className="danger" onClick={() => deleteListing(item.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pro-table-foot">
                <div className="pro-bulk-bar">
                  <span className="pro-bulk-count">{selectedIds.length} selected</span>
                  <button type="button" disabled={!selectedIds.length} onClick={() => bulkAction('activate')}>Activate</button>
                  <button type="button" disabled={!selectedIds.length} onClick={() => bulkAction('pause')}>Pause</button>
                  <button type="button" className="danger" disabled={!selectedIds.length} onClick={() => bulkAction('delete')}>Delete</button>
                </div>
                <div className="pro-pagination">
                  <span>Page {safePage} of {totalPages}</span>
                  <div className="pro-page-btns">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button key={n} type="button" className={safePage === n ? 'active' : ''} onClick={() => setListPage(n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <>
            <div className="acct-panel">
              <h2>Orders & Wholesale Fulfillment</h2>
              <div className="seller-requests-list">
                {orders.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', padding: '16px 0' }}>No orders placed yet.</p>
                ) : (
                  orders.map((o) => {
                    const thumb = o.items?.[0]?.image || PRODUCTS.find((p) => p.id === o.items?.[0]?.productId)?.image || '';
                    return (
                  <div className="seller-req-card" key={o.id}>
                    <div className="seller-req-top">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                        {thumb && (
                          <img src={thumb} alt={o.item} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                        )}
                        <div>
                          <span className="seller-req-id">{o.id} · {o.date}</span>
                          <h3>{o.item}</h3>
                          <p className="seller-req-buyer">
                            {o.party} ({o.country}) · Qty {o.qty} · <strong>{formatPrice(o.totalInr, currency)}</strong>
                          </p>
                        </div>
                      </div>
                      <span className={`seller-stage-pill stage-${o.stage}`}>{ORDER_STAGES[o.stage]}</span>
                    </div>
                    <div className="seller-req-foot">
                      <div className="seller-stage-dots">
                        {ORDER_STAGES.map((st, idx) => (
                          <span key={st} className={`seller-stage-dot ${idx <= o.stage ? 'done' : ''}`} />
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <button type="button" className="pill-btn outline acct-sm-btn" onClick={() => setSelectedOrder(o)}>
                          View Details
                        </button>
                        {o.stage < 5 ? (
                          <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => advanceOrder(o.id)}>
                            Mark {ORDER_STAGES[o.stage + 1]}
                          </button>
                        ) : (
                          <span className="seller-done-label"><ShieldCheck size={14} /> Delivered</span>
                        )}
                      </div>
                    </div>
                  </div>
                    );
                  })
                )}
              </div>
            </div>
            {!isTrader && (
              <div className="acct-panel" style={{ marginTop: 20 }}>
                <h2>Incoming Wholesale RFQs from Traders ({rfqs.length})</h2>
                {rfqs.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', padding: '12px 0' }}>
                    No wholesale quote requests yet.
                  </p>
                ) : (
                  <div className="seller-requests-list">
                    {rfqs.map((r) => {
                      const thumb = r.image || PRODUCTS.find((p) => p.id === r.productId)?.image || '';
                      return (
                        <div className="seller-req-card" key={r.id}>
                          <div className="seller-req-top">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                              {thumb && (
                                <img src={thumb} alt={r.item} style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                              )}
                              <div>
                                <span className="seller-req-id">{r.id} · {r.date}</span>
                                <h3>{r.item}</h3>
                                <p className="seller-req-buyer">
                                  Qty {r.qty} · Target {formatPrice(r.unitInr, currency)}/unit · <strong>{formatPrice(r.qty * r.unitInr, currency)}</strong>
                                </p>
                              </div>
                            </div>
                            <span className={`seller-stage-pill stage-${r.stage}`}>{RFQ_STAGES[r.stage]}</span>
                          </div>
                          <div className="seller-req-foot">
                            <div className="seller-stage-dots">
                              {RFQ_STAGES.map((st, idx) => (
                                <span key={st} className={`seller-stage-dot ${idx <= r.stage ? 'done' : ''}`} />
                              ))}
                            </div>
                            {r.stage < 5 ? (
                              <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => advanceRfq(r.id)}>
                                Mark {RFQ_STAGES[r.stage + 1]}
                              </button>
                            ) : (
                              <span className="seller-done-label"><ShieldCheck size={14} /> Completed</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </>
          )}

          {tab === 'messages' && (
            <div className="ud-messages">
              <div className="ud-threads">
                <div className="ud-threads-head">
                  <input
                    type="search"
                    className="pro-search"
                    style={{ width: '100%' }}
                    placeholder="Search conversations…"
                    value={msgSearch}
                    onChange={(e) => setMsgSearch(e.target.value)}
                  />
                </div>
                {threads
                  .filter((t) =>
                    `${t.name} ${t.meta}`.toLowerCase().includes(msgSearch.trim().toLowerCase())
                  )
                  .map((t) => {
                    const lastMsg = t.messages[t.messages.length - 1];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`ud-thread-item ${activeThreadId === t.id ? 'active' : ''}`}
                        onClick={() => {
                          setActiveThreadId(t.id);
                          setThreads((prev) =>
                            prev.map((x) => (x.id === t.id ? { ...x, unread: false } : x))
                          );
                        }}
                      >
                        <span className="ud-thread-avatar">{t.name.charAt(0).toUpperCase()}</span>
                        <div className="ud-thread-copy">
                          <div className="ud-thread-top">
                            <strong>{t.name}</strong>
                            <span className="ud-thread-time">{lastMsg?.time || ''}</span>
                          </div>
                          <span className="ud-thread-sub">{t.meta}</span>
                          <p className="ud-thread-preview">{lastMsg?.text || ''}</p>
                        </div>
                        {t.unread && <span className="notif-unread-dot" />}
                      </button>
                    );
                  })}
              </div>

              <div className="ud-chat">
                <div className="ud-chat-head">
                  <div className="ud-chat-head-left">
                    <span className="ud-thread-avatar">
                      {activeThread?.name?.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <strong>{activeThread?.name}</strong>
                      <span>{activeThread?.meta}</span>
                    </div>
                  </div>
                  <span className="ud-chat-status">Active thread</span>
                </div>
                <div className="ud-chat-body">
                  {(activeThread?.messages || []).map((m, i) => (
                    <div key={i} className={`ud-bubble ${m.from === 'me' ? 'me' : ''}`}>
                      <p>{m.text}</p>
                      <span>{m.time}</span>
                    </div>
                  ))}
                </div>
                <form className="ud-chat-form" onSubmit={sendReply}>
                  <input
                    className="auth-input ud-chat-input"
                    placeholder="Type a message…"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button type="submit" className="pill-btn solid acct-sm-btn">
                    <Send size={14} /> Send
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'analytics' && (
            <div className="acct-stack">
              <div className="seller-kpis">
                {isTrader ? (
                  <>
                    <div className="acct-stat-card">
                      <TrendingUp size={18} />
                      <strong>{formatPrice(traderSpendTotal, currency)}</strong>
                      <span>6-Month Spend</span>
                    </div>
                    <div className="acct-stat-card">
                      <Package size={18} />
                      <strong>{rfqs.reduce((s, r) => s + r.qty, 0)}</strong>
                      <span>Units Sourced</span>
                    </div>
                    <div className="acct-stat-card">
                      <Tag size={18} />
                      <strong>15%</strong>
                      <span>Avg. Bulk Margin</span>
                    </div>
                    <div className="acct-stat-card">
                      <ShieldCheck size={18} />
                      <strong>72%</strong>
                      <span>GI-Tagged Share</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="acct-stat-card">
                      <TrendingUp size={18} />
                      <strong>{formatPrice(MONTHLY.reduce((s, m) => s + m.value, 0), currency)}</strong>
                      <span>6-Month Volume</span>
                    </div>
                    <div className="acct-stat-card">
                      <Eye size={18} />
                      <strong>{totalViews.toLocaleString()}</strong>
                      <span>Total Listing Views</span>
                    </div>
                    <div className="acct-stat-card">
                      <Heart size={18} />
                      <strong>{listings.reduce((s, l) => s + (l.saves || 0), 0)}</strong>
                      <span>Total Saves</span>
                    </div>
                    <div className="acct-stat-card">
                      <Tag size={18} />
                      <strong>{listings.reduce((s, l) => s + (l.offers || 0), 0)}</strong>
                      <span>Buyer Offers</span>
                    </div>
                  </>
                )}
              </div>

              <div className="acct-panel seller-chart-card">
                <h3>{isTrader ? 'Monthly Sourcing Spend' : 'Monthly Performance'}</h3>
                <div className="chart-frame">
                  <div className="chart-y-axis" aria-hidden="true">
                    <span>{Math.round(maxMonth / 1000)}k</span>
                    <span>{Math.round(maxMonth / 2000)}k</span>
                    <span>0</span>
                  </div>
                  <div className="chart-plot">
                    <div className="chart-gridlines" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="chart-bars">
                      {MONTHLY.map((m, idx) => {
                        const isCurrent = idx === MONTHLY.length - 1;
                        return (
                          <div className="chart-col" key={m.month}>
                            <div className="chart-bar-wrap">
                              <div
                                className={`chart-bar ${isCurrent ? 'current' : ''}`}
                                style={{ height: `${Math.round((m.value / maxMonth) * 100)}%` }}
                              >
                                <span className="chart-tooltip">{formatPrice(m.value, currency)}</span>
                              </div>
                            </div>
                            <span className={`chart-x-label ${isCurrent ? 'current' : ''}`}>{m.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'schemes' && (
            <div className="acct-stack">
              <div className="seller-kpis">
                <div className="acct-stat-card">
                  <span>Eligible Now</span>
                  <strong style={{ color: '#1f623d' }}>{eligSummary.eligible}</strong>
                </div>
                <div className="acct-stat-card">
                  <span>Action Needed</span>
                  <strong style={{ color: '#8a5a10' }}>{eligSummary.action}</strong>
                </div>
                <div className="acct-stat-card">
                  <span>Not Eligible</span>
                  <strong style={{ color: '#8f2323' }}>{eligSummary.notEligible}</strong>
                </div>
                <div className="acct-stat-card">
                  <span>Your Listings Used</span>
                  <strong>{listings.length}</strong>
                </div>
              </div>

              <div className="acct-panel">
                <div className="acct-panel-head">
                  <h2>Scheme Eligibility Checker</h2>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Karigar ID: <strong>{user.karigarId || 'Pending'}</strong>
                  </span>
                </div>
                <div className="acct-form-grid">
                  <label className="auth-field">
                    <span className="auth-label">Your Age</span>
                    <input
                      type="number"
                      className="auth-input"
                      value={eligForm.age}
                      onChange={(e) => setEligForm({ ...eligForm, age: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Trade</span>
                    <select
                      className="auth-input"
                      value={eligForm.trade}
                      onChange={(e) => setEligForm({ ...eligForm, trade: e.target.value })}
                    >
                      {TRADES.map((t) => (
                        <option key={t.id} value={t.id}>{t.en}</option>
                      ))}
                      <option value="none">Not listed (e.g. weaving / printing / embroidery)</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">State / District</span>
                    <input
                      className="auth-input"
                      placeholder="e.g. Rajasthan"
                      value={eligForm.state}
                      onChange={(e) => setEligForm({ ...eligForm, state: e.target.value })}
                    />
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Self-employed hands-and-tools artisan?</span>
                    <select className="auth-input" value={eligForm.selfEmployed} onChange={(e) => setEligForm({ ...eligForm, selfEmployed: e.target.value })}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Family member in government service?</span>
                    <select className="auth-input" value={eligForm.govtFamily} onChange={(e) => setEligForm({ ...eligForm, govtFamily: e.target.value })}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">PMEGP / SVANidhi / Mudra loan in last 5 yrs?</span>
                    <select className="auth-input" value={eligForm.priorLoan} onChange={(e) => setEligForm({ ...eligForm, priorLoan: e.target.value })}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Another family member already registered?</span>
                    <select className="auth-input" value={eligForm.familyRegistered} onChange={(e) => setEligForm({ ...eligForm, familyRegistered: e.target.value })}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Aadhaar linked to mobile?</span>
                    <select className="auth-input" value={eligForm.hasAadhaar} onChange={(e) => setEligForm({ ...eligForm, hasAadhaar: e.target.value })}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Active bank account?</span>
                    <select className="auth-input" value={eligForm.hasBank} onChange={(e) => setEligForm({ ...eligForm, hasBank: e.target.value })}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Have Pehchan Artisan ID?</span>
                    <select className="auth-input" value={eligForm.hasPehchan} onChange={(e) => setEligForm({ ...eligForm, hasPehchan: e.target.value })}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span className="auth-label">Part of SHG / craft cluster / co-op?</span>
                    <select className="auth-input" value={eligForm.inCluster} onChange={(e) => setEligForm({ ...eligForm, inCluster: e.target.value })}>
                      <option value="no">No (Solo artisan)</option>
                      <option value="yes">Yes (Cluster / SHG)</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="ud-schemes-grid">
                {SCHEMES.map((s) => {
                  const res = schemeResults[s.id];
                  const badgeStyle =
                    res?.status === 'eligible'
                      ? { background: '#e4f3ea', color: '#1f623d' }
                      : res?.status === 'action_needed'
                      ? { background: '#fbf1df', color: '#8a5a10' }
                      : { background: '#fdecec', color: '#8f2323' };
                  const badgeLabel =
                    res?.status === 'eligible'
                      ? 'Eligible'
                      : res?.status === 'action_needed'
                      ? 'Action needed'
                      : 'Not eligible';

                  return (
                    <article className="ud-scheme-card" key={s.id}>
                      <div className="ud-scheme-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="seller-status-pill" style={{ position: 'static', ...badgeStyle }}>
                          {badgeLabel} · {res ? `${res.passedCount}/${res.totalCount} checks` : s.status}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.level}</span>
                      </div>
                      {SCHEME_LOGOS[s.id] && (
                        <div style={{ margin: '10px 0 4px', display: 'flex', alignItems: 'center', minHeight: 54 }}>
                          <img
                            src={SCHEME_LOGOS[s.id]}
                            alt={s.name}
                            style={{
                              maxHeight: s.id === 'india-handmade' ? 62 : 56,
                              width: s.id === 'india-handmade' ? '100%' : 'auto',
                              maxWidth: s.id === 'india-handmade' ? '100%' : 190,
                              objectFit: s.id === 'india-handmade' ? 'cover' : 'contain',
                              borderRadius: s.id === 'india-handmade' ? 10 : 0,
                              mixBlendMode: s.id === 'india-handmade' ? 'normal' : 'multiply',
                            }}
                          />
                        </div>
                      )}
                      <h3>{s.name}</h3>
                      <span className="ud-scheme-hi" lang="hi">{s.hi}</span>
                      <p>{s.summary}</p>

                      {res && (
                        <div style={{ display: 'grid', gap: 6, marginTop: 6, fontSize: 12.5 }}>
                          {res.checks.map((c) => (
                            <div key={c.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, color: c.passed ? '#1f623d' : c.hard ? '#8f2323' : '#8a5a10' }}>
                              {c.passed ? <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 2 }} /> : <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />}
                              <div>
                                <strong style={{ fontWeight: 500 }}>{c.label}</strong>
                                {!c.passed && c.reason && (
                                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.reason}</div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {res?.nextSteps?.length > 0 && (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(23,23,22,0.08)', fontSize: 12 }}>
                          <strong style={{ display: 'block', marginBottom: 4 }}>
                            {res.status === 'eligible' ? 'Next steps to apply:' : 'How to become eligible / alternatives:'}
                          </strong>
                          <ul style={{ margin: 0, paddingLeft: 16, display: 'grid', gap: 3 }}>
                            {res.nextSteps.map((step) => <li key={step}>{step}</li>)}
                          </ul>
                        </div>
                      )}

                      <div className="ud-scheme-foot">
                        <span>Docs: {s.docs.join(', ')}</span>
                        <a href={s.applyUrl} target="_blank" rel="noreferrer" className="ud-apply-link">
                          Official Portal <ExternalLink size={12} />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form className="acct-panel" onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <label
                    className="ud-avatar"
                    title="Change profile photo"
                    style={{ width: 56, height: 56, fontSize: 22, cursor: 'pointer', overflow: 'hidden' }}
                  >
                    {profileForm.avatarUrl || user.avatarUrl ? (
                      <img
                        src={profileForm.avatarUrl || user.avatarUrl}
                        alt={user.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                    <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                  </label>
                  <div>
                    <h2 style={{ margin: 0 }}>{user.name}</h2>
                    <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {user.email} · {roleLabel}
                      {user.karigarId ? ` · ${user.karigarId}` : ''}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {user.verified && (
                    <span className="seller-status-pill" style={{ position: 'static', background: '#e4f3ea', color: '#1f623d' }}>
                      Verified Studio
                    </span>
                  )}
                  {!editingProfile ? (
                    <button type="button" className="pill-btn outline acct-sm-btn" onClick={() => setEditingProfile(true)}>
                      <Pencil size={13} /> Edit
                    </button>
                  ) : (
                    <button type="button" className="text-link" onClick={() => setEditingProfile(false)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Full Name</span>
                  <input
                    className="auth-input"
                    value={profileForm.name}
                    disabled={!editingProfile}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Email (Read-only)</span>
                  <input className="auth-input" value={user.email} disabled style={{ opacity: 0.7 }} />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Phone Number</span>
                  <input
                    className="auth-input"
                    placeholder="+91 98765 43210"
                    value={profileForm.phone}
                    disabled={!editingProfile}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Alternate Phone</span>
                  <input
                    className="auth-input"
                    placeholder="Optional"
                    value={profileForm.altPhone}
                    disabled={!editingProfile}
                    onChange={(e) => setProfileForm({ ...profileForm, altPhone: e.target.value })}
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">{isTrader ? 'Business Name' : 'Studio / Workshop Name'}</span>
                  <input
                    className="auth-input"
                    placeholder={isTrader ? 'e.g. Jaipur Craft Exports' : 'e.g. Meera Pottery Studio'}
                    value={profileForm.studioName}
                    disabled={!editingProfile}
                    onChange={(e) => setProfileForm({ ...profileForm, studioName: e.target.value })}
                  />
                </label>
                <label className="auth-field">
                  <span className="auth-label">State / Region</span>
                  <input
                    className="auth-input"
                    placeholder="e.g. Rajasthan"
                    value={profileForm.state}
                    disabled={!editingProfile}
                    onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  />
                </label>
                {isTrader ? (
                  <>
                    <label className="auth-field">
                      <span className="auth-label">GST Number</span>
                      <input
                        className="auth-input"
                        placeholder="Optional"
                        value={profileForm.gstNo}
                        disabled={!editingProfile}
                        onChange={(e) => setProfileForm({ ...profileForm, gstNo: e.target.value })}
                      />
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">IEC Code</span>
                      <input
                        className="auth-input"
                        placeholder="Optional"
                        value={profileForm.iecCode}
                        disabled={!editingProfile}
                        onChange={(e) => setProfileForm({ ...profileForm, iecCode: e.target.value })}
                      />
                    </label>
                  </>
                ) : (
                  <label className="auth-field">
                    <span className="auth-label">Craft Specialty</span>
                    <input
                      className="auth-input"
                      placeholder="e.g. Jaipur Blue Pottery, Kantha"
                      value={profileForm.craftSpecialty}
                      disabled={!editingProfile}
                      onChange={(e) => setProfileForm({ ...profileForm, craftSpecialty: e.target.value })}
                    />
                  </label>
                )}
              </div>

              <label className="auth-field">
                <span className="auth-label">{isTrader ? 'About Your Business' : 'About Your Craft & Workshop'}</span>
                <textarea
                  className="acct-textarea"
                  rows="3"
                  disabled={!editingProfile}
                  placeholder="Share your workshop story, heritage, or sourcing focus…"
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                />
              </label>

              {editingProfile && (
                <div>
                  <button type="submit" className="pill-btn solid" disabled={savingProfile}>
                    {savingProfile ? 'Saving…' : 'Save Profile'}
                  </button>
                </div>
              )}
            </form>
          )}

          {tab === 'settings' && (
            <div className="acct-panel">
              <h2>{roleLabel} Settings</h2>
              <div className="acct-setting-list">
                {(isTrader
                  ? [
                      ['orderAlerts', 'RFQ quote alerts', 'Get alerted when artisan workshops reply with wholesale pricing.'],
                      ['msgAlerts', 'Supplier message alerts', 'Show unread badge when verified clusters message you.'],
                      ['schemeAlerts', 'Cluster drop alerts', 'Notify when new GI-tagged wholesale lots are added.'],
                      ['giFirst', 'Prioritise GI-tagged lots', 'Filter sourcing catalog to Geographical Indication verified pieces first.'],
                      ['holidayMode', 'Export docs reminders', 'Remind to attach IEC and origin certificates on POs.'],
                    ]
                  : [
                      ['orderAlerts', 'Order & RFQ notifications', 'Get alerted on new buyer orders or bulk requests.'],
                      ['msgAlerts', 'Message alerts', 'Show unread badge when buyers message your workspace.'],
                      ['schemeAlerts', 'Scheme updates', 'Notify when new PM Vishwakarma or NHDP batches open.'],
                      ['giFirst', 'Highlight GI-tagged items', 'Prioritise verified Geographical Indication listings.'],
                      ['holidayMode', 'Pause new orders', 'Temporarily pause incoming orders while away.'],
                    ]
                ).map(([key, title, desc]) => (
                  <label className="acct-toggle-row" key={key}>
                    <div>
                      <strong>{title}</strong>
                      <span>{desc}</span>
                    </div>
                    <input type="checkbox" checked={Boolean(prefs[key])} onChange={() => togglePref(key)} />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {rfqModalOpen && (
        <div className="pdp-backdrop" role="dialog" aria-modal="true" onClick={() => setRfqModalOpen(false)}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <h2>Request Wholesale Quote</h2>
              <button type="button" className="cart-close-btn" onClick={() => setRfqModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="seller-modal-body" onSubmit={createRfq}>
              <label className="auth-field">
                <span className="auth-label">Item</span>
                <input className="auth-input" value={rfqDraft.item} onChange={(e) => setRfqDraft({ ...rfqDraft, item: e.target.value })} required />
              </label>
              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Supplier / Guild</span>
                  <input className="auth-input" value={rfqDraft.supplier} onChange={(e) => setRfqDraft({ ...rfqDraft, supplier: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">State</span>
                  <input className="auth-input" value={rfqDraft.state} onChange={(e) => setRfqDraft({ ...rfqDraft, state: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Quantity</span>
                  <input type="number" min="5" className="auth-input" value={rfqDraft.qty} onChange={(e) => setRfqDraft({ ...rfqDraft, qty: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Target Unit Price (INR)</span>
                  <input type="number" min="99" className="auth-input" value={rfqDraft.unitInr} onChange={(e) => setRfqDraft({ ...rfqDraft, unitInr: e.target.value })} required />
                </label>
              </div>
              <div className="seller-modal-foot">
                <button type="button" className="pill-btn outline" onClick={() => setRfqModalOpen(false)}>Cancel</button>
                <button type="submit" className="pill-btn solid">Send RFQ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {artisanModal && (
        <div className="modal-center-backdrop" role="dialog" aria-modal="true" onClick={() => setArtisanModal(null)}>
          <div className="seller-modal modal-slide-up" style={{ maxWidth: 640, borderRadius: 20 }} onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: 'var(--fg)',
                    color: 'var(--on-dark)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 18,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {artisanModal.image ? (
                    <img src={artisanModal.image} alt={artisanModal.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    artisanModal.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h2 style={{ margin: 0 }}>{artisanModal.name}</h2>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    {artisanModal.state} · Karigar ID: <strong>{artisanModal.karigarId}</strong>
                  </span>
                </div>
              </div>
              <button type="button" className="cart-close-btn" onClick={() => setArtisanModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="seller-modal-body" style={{ gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {artisanModal.items.length} wholesale lot{artisanModal.items.length === 1 ? '' : 's'} available
                </span>
                <button
                  type="button"
                  className="pill-btn solid acct-sm-btn"
                  onClick={() => startChatWithArtisan(artisanModal)}
                >
                  <MessageSquare size={14} /> Message Artisan
                </button>
              </div>

              <div style={{ display: 'grid', gap: 10, maxHeight: 360, overflowY: 'auto' }}>
                {artisanModal.items.slice(0, 12).map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      border: '1px solid rgba(23,23,22,0.1)',
                      borderRadius: 12,
                      padding: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <img src={item.image} alt={item.title} style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: 13.5 }}>{item.title}</strong>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                          Wholesale {formatPrice(Math.round((item.priceInr || 0) * 0.85), currency)}/unit · MOQ 20
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pill-btn outline acct-sm-btn"
                      onClick={() => {
                        setArtisanModal(null);
                        openRfqForProduct(item);
                      }}
                    >
                      Request Quote
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="modal-center-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedOrder(null)}>
          <div className="seller-modal modal-slide-up" style={{ maxWidth: 540, borderRadius: 20 }} onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <div>
                <h2 style={{ marginBottom: 2 }}>Order {selectedOrder.id}</h2>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Placed {selectedOrder.date || 'recently'}
                  {selectedOrder.trackingCode ? ` · Payment ${selectedOrder.trackingCode}` : ''}
                </span>
              </div>
              <button type="button" className="cart-close-btn" onClick={() => setSelectedOrder(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="seller-modal-body" style={{ gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span className={`seller-stage-pill stage-${selectedOrder.stage}`}>{ORDER_STAGES[selectedOrder.stage]}</span>
                <strong style={{ fontSize: 18 }}>{formatPrice(selectedOrder.totalInr, currency)}</strong>
              </div>

              <div style={{ border: '1px solid rgba(23,23,22,0.12)', borderRadius: 12, padding: 14, display: 'grid', gap: 4, fontSize: 13 }}>
                <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)', marginBottom: 4 }}>
                  Shipping Address
                </strong>
                <div><strong>{selectedOrder.shippingAddress?.fullName || selectedOrder.party}</strong></div>
                {selectedOrder.shippingAddress?.phone && <div>{selectedOrder.shippingAddress.phone}</div>}
                {selectedOrder.shippingAddress?.line1 && <div>{selectedOrder.shippingAddress.line1}</div>}
                <div>
                  {[
                    selectedOrder.shippingAddress?.city,
                    selectedOrder.shippingAddress?.state,
                    selectedOrder.shippingAddress?.postalCode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </div>
                <div>{selectedOrder.shippingAddress?.country || selectedOrder.country}</div>
                {selectedOrder.shippingAddress?.paymentMethod && (
                  <div style={{ marginTop: 4, fontSize: 12, color: 'var(--muted)', textTransform: 'capitalize' }}>
                    Payment method: {selectedOrder.shippingAddress.paymentMethod}
                  </div>
                )}
              </div>

              <div style={{ border: '1px solid rgba(23,23,22,0.12)', borderRadius: 12, padding: 14, display: 'grid', gap: 8, fontSize: 13 }}>
                <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)' }}>
                  Order Contents ({selectedOrder.qty})
                </strong>
                {selectedOrder.items?.length > 0 ? (
                  selectedOrder.items.map((it) => {
                    const img = it.image || PRODUCTS.find((p) => p.id === it.productId)?.image || '';
                    return (
                      <div key={it.id || it.title} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          {img && (
                            <img src={img} alt={it.title} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                          )}
                          <span>
                            {it.title} <strong>× {it.quantity}</strong>
                          </span>
                        </div>
                        <strong>{formatPrice(Number(it.unitPriceInr || 0) * Number(it.quantity || 1), currency)}</strong>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{selectedOrder.item} × {selectedOrder.qty}</span>
                    <strong>{formatPrice(selectedOrder.totalInr, currency)}</strong>
                  </div>
                )}
              </div>

              <div className="seller-modal-foot" style={{ justifyContent: 'space-between' }}>
                <button type="button" className="pill-btn outline acct-sm-btn" onClick={() => setSelectedOrder(null)}>
                  Close
                </button>
                {selectedOrder.stage < 5 ? (
                  <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => advanceOrder(selectedOrder.id)}>
                    Mark {ORDER_STAGES[selectedOrder.stage + 1]}
                  </button>
                ) : (
                  <span className="seller-done-label"><ShieldCheck size={14} /> Delivered</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {passportModal && (
        <div className="pdp-backdrop" role="dialog" aria-modal="true" onClick={() => setPassportModal(null)}>
          <div className="seller-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <h2>QR Origin Passport</h2>
              <button type="button" className="cart-close-btn" onClick={() => setPassportModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="seller-modal-body" style={{ alignItems: 'center', textAlign: 'center', gap: 14 }}>
              <QRCodeSVG
                value={`${window.location.origin}/verify/${encodeURIComponent(passportModal.passportCode || passportModal.id)}`}
                size={180}
                includeMargin
              />
              <div>
                <strong style={{ display: 'block', fontSize: 15 }}>{passportModal.title}</strong>
                <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  Serial: {passportModal.passportCode || passportModal.id}
                </span>
              </div>
              <div style={{ width: '100%', textAlign: 'left', fontSize: 12.5, border: '1px solid rgba(23,23,22,0.12)', borderRadius: 12, padding: 14, display: 'grid', gap: 6 }}>
                <div><strong>Artisan ID:</strong> {user.karigarId || 'KAR-VERIFIED'}</div>
                <div><strong>Maker:</strong> {user.name}</div>
                <div><strong>Category:</strong> {passportModal.category}</div>
                {passportModal.qrHash && (
                  <div style={{ wordBreak: 'break-all' }}><strong>Tag Hash:</strong> {passportModal.qrHash}</div>
                )}
              </div>
              <div className="seller-modal-foot" style={{ width: '100%', justifyContent: 'space-between' }}>
                <a
                  href={`/verify/${encodeURIComponent(passportModal.passportCode || passportModal.id)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-btn outline acct-sm-btn"
                >
                  Open Verify Page
                </a>
                <button type="button" className="pill-btn solid acct-sm-btn" onClick={() => window.print()}>
                  Print Tag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="pdp-backdrop" role="dialog" aria-modal="true" onClick={closeModal}>
          <div className="seller-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seller-modal-head">
              <h2>{editingId ? 'Edit listing' : 'Create new listing'}</h2>
              <button type="button" className="cart-close-btn" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <form className="seller-modal-body" onSubmit={saveListing}>
              {draft.image ? (
                <div className="ud-upload-box has-preview">
                  <img src={draft.image} alt="Preview" className="ud-upload-preview" />
                  <div className="ud-upload-actions">
                    <label className="pill-btn outline acct-sm-btn" style={{ cursor: 'pointer' }}>
                      <ImagePlus size={14} /> Change Photo
                      <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                    </label>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setDraft({ ...draft, image: '' })}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="ud-upload-box">
                  <ImagePlus size={22} />
                  <strong>Upload photo</strong>
                  <span>Click to choose an image</span>
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
              )}

              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Title</span>
                  <input className="auth-input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Category</span>
                  <select className="auth-input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="auth-field">
                  <span className="auth-label">Price (INR)</span>
                  <input type="number" min="99" className="auth-input" value={draft.priceInr} onChange={(e) => setDraft({ ...draft, priceInr: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Stock</span>
                  <input type="number" min="0" className="auth-input" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} required />
                </label>
              </div>
              <label className="auth-field">
                <span className="auth-label">Materials</span>
                <input className="auth-input" value={draft.materials} onChange={(e) => setDraft({ ...draft, materials: e.target.value })} required />
              </label>
              <label className="auth-field">
                <span className="auth-label">Description</span>
                <textarea className="acct-textarea" rows="3" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
              </label>
              <div className="seller-modal-foot">
                <button type="button" className="pill-btn outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="pill-btn solid" disabled={savingListing}>
                  {savingListing ? 'Saving…' : editingId ? 'Save changes' : 'Publish listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

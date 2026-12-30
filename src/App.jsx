import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Heart,
  Instagram,
  Mail,
  Menu,
  QrCode,
  Search,
  Share2,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import HeritageSkyline from './components/HeritageSkyline.jsx';
import CategoryPage from './components/CategoryPage.jsx';
import AuthPage from './components/AuthPage.jsx';
import AccountPage from './components/AccountPage.jsx';
import ProductDetailPage from './components/ProductDetailPage.jsx';
import CartPanel from './components/CartPanel.jsx';
import NotificationsPanel from './components/NotificationsPanel.jsx';
import UnifiedDashboard from './components/UnifiedDashboard.jsx';
import PassportVerifyPage from './components/PassportVerifyPage.jsx';
import CheckoutPage from './components/CheckoutPage.jsx';
import AboutPage from './components/AboutPage.jsx';
import ContactPage from './components/ContactPage.jsx';
import ArtisanProfilePage from './components/ArtisanProfilePage.jsx';
import { clearStoredAuth, logoutApi, meApi } from './lib/authApi.js';
import { fetchCatalog, fetchSchemes } from './lib/catalogApi.js';
import {
  BANNER_SLIDES,
  CATEGORY_META,
  CURRENCIES,
  NAV_ITEMS,
  formatPrice,
} from './lib/mockData.js';

function slugifyPath(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function routeFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/login') return { page: 'auth', authMode: 'login' };
  if (clean === '/signup') return { page: 'auth', authMode: 'signup' };
  if (clean === '/checkout') return { page: 'checkout', authMode: 'login' };
  if (clean === '/about') return { page: 'about', authMode: 'login' };
  if (clean === '/contact') return { page: 'contact', authMode: 'login' };
  if (clean === '/me' || clean === '/create') return { page: 'account', authMode: 'login' };
  const verifyMatch = clean.match(/^\/verify\/([^/]+)$/);
  if (verifyMatch) {
    return {
      page: 'verify',
      authMode: 'login',
      verifyCode: decodeURIComponent(verifyMatch[1]),
    };
  }
  const artisanMatch = clean.match(/^\/artisans\/([^/]+)$/);
  if (artisanMatch) {
    return {
      page: 'artisan',
      authMode: 'login',
      artisanSlug: decodeURIComponent(artisanMatch[1]),
    };
  }
  if (clean === '/categories') return { page: 'categories', authMode: 'login', categorySlug: '', productId: '' };
  const catMatch = clean.match(/^\/categories\/([^/]+)(?:\/([^/]+))?$/);
  if (catMatch) {
    return {
      page: 'categories',
      authMode: 'login',
      categorySlug: decodeURIComponent(catMatch[1]),
      productId: catMatch[2] ? decodeURIComponent(catMatch[2]) : '',
    };
  }
  return { page: 'home', authMode: 'login', categorySlug: '', productId: '' };
}

function pathForPage(page, authMode = 'login', categorySlug = '') {
  if (page === 'auth') return authMode === 'signup' ? '/signup' : '/login';
  if (page === 'checkout') return '/checkout';
  if (page === 'about') return '/about';
  if (page === 'contact') return '/contact';
  if (page === 'account') return '/me';
  if (page === 'categories') return categorySlug ? `/categories/${categorySlug}` : '/categories';
  return '/';
}

export default function App() {
  const initialRoute = routeFromPath(window.location.pathname);
  const [page, setPage] = useState(initialRoute.page);
  const [authMode, setAuthMode] = useState(initialRoute.authMode);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [pendingProductId, setPendingProductId] = useState(initialRoute.productId || '');
  const [pendingCatSlug, setPendingCatSlug] = useState(initialRoute.categorySlug || '');
  const [verifyCode, setVerifyCode] = useState(initialRoute.verifyCode || '');
  const [artisanSlug, setArtisanSlug] = useState(initialRoute.artisanSlug || '');
  const [catSeed, setCatSeed] = useState({ category: 'All', search: '', key: 0 });
  const [activeNav, setActiveNav] = useState(initialRoute.page === 'categories' ? 'categories' : 'explore');
  const [slideIdx, setSlideIdx] = useState(0);
  const [currency, setCurrency] = useState('INR');
  const [activeCategory, setActiveCategory] = useState('All');
  const [homePriceRange, setHomePriceRange] = useState('all');
  const [homeSort, setHomeSort] = useState('featured');
  const [catPage, setCatPage] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('karigar_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 'N-1',
      type: 'batch',
      title: 'New GI-tagged drop from Jaipur',
      text: 'Arjun Kumar Ceramics added Blue Pottery Floral Spouted Ewer & Wall Plates.',
      time: '12m ago',
      read: false,
    },
    {
      id: 'N-2',
      type: 'passport',
      title: 'QR Origin Passport verified',
      text: 'Kantha & Canvas Duffle Bag (KR-0013) passed all 4 workshop checks.',
      time: '2h ago',
      read: false,
    },
    {
      id: 'N-3',
      type: 'shipping',
      title: 'Worldwide dispatch ready',
      text: 'Insured export packaging is available across all orders in INR & USD.',
      time: 'Yesterday',
      read: true,
    },
    {
      id: 'N-4',
      type: 'scheme',
      title: 'PM Vishwakarma guide updated',
      text: 'Artisans can review toolkit grant and 5% loan details inside their dashboard.',
      time: '2d ago',
      read: true,
    },
  ]);
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState('');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('karigar_session') || 'null');
    } catch {
      return null;
    }
  });

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__karigarToast);
    window.__karigarToast = window.setTimeout(() => setToast(''), 2500);
  };

  const navigateTo = (nextPage, nextAuthMode = authMode) => {
    setPage(nextPage);
    if (nextPage === 'auth') setAuthMode(nextAuthMode);
    const nextPath = pathForPage(nextPage, nextAuthMode);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      const next = routeFromPath(window.location.pathname);
      setPage(next.page);
      setAuthMode(next.authMode);
      setActiveNav(next.page === 'categories' ? 'categories' : 'explore');
      setPendingCatSlug(next.categorySlug || '');
      setPendingProductId(next.productId || '');
      setVerifyCode(next.verifyCode || '');
      setArtisanSlug(next.artisanSlug || '');
      if (!next.productId) setSelectedProduct(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    meApi()
      .then((verifiedUser) => {
        setUser(verifiedUser);
      })
      .catch((err) => {
        if (err?.status === 401) {
          clearStoredAuth();
          setUser(null);
          if (window.location.pathname === '/me') {
            navigateTo('auth', 'login');
          }
        }
      });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % BANNER_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = BANNER_SLIDES[slideIdx];

  const toggleWishlist = (item, e) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => {
      const exists = prev.includes(item.id);
      showToast(exists ? 'Removed from wishlist' : `Saved "${item.title}" to wishlist`);
      return exists ? prev.filter((id) => id !== item.id) : [...prev, item.id];
    });
  };

  const persistCart = (next) => {
    setCart(next);
    localStorage.setItem('karigar_cart', JSON.stringify(next));
  };

  const addToCart = (item, e) => {
    if (e) e.stopPropagation();
    setCart((prev) => {
      const found = prev.find((i) => i.id === item.id);
      const next = found
        ? prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { id: item.id, title: item.title, qty: 1 }];
      localStorage.setItem('karigar_cart', JSON.stringify(next));
      return next;
    });
    showToast(`Added "${item.title}" to cart`);
  };

  const updateCartQty = (id, nextQty) => {
    if (nextQty <= 0) {
      persistCart(cart.filter((i) => i.id !== id));
      return;
    }
    persistCart(cart.map((i) => (i.id === id ? { ...i, qty: nextQty } : i)));
  };

  const removeFromCart = (id) => {
    persistCart(cart.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    persistCart([]);
    showToast('Cart cleared');
  };

  const handleCheckout = () => {
    setCartOpen(false);
    navigateTo('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const markNotifRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotifsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAllNotifs = () => {
    setNotifications([]);
  };
  const [dbProducts, setDbProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [dbSchemes, setDbSchemes] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const refreshCatalog = async () => {
    try {
      const [catalog, schemes] = await Promise.all([fetchCatalog(), fetchSchemes()]);
      setDbProducts(catalog.products);
      setDbCategories(catalog.categories);
      setDbSchemes(schemes);
      setCatalogError('');
    } catch (err) {
      setCatalogError(err.message || 'Could not load catalog from database.');
    }
  };

  useEffect(() => {
    let active = true;
    refreshCatalog().finally(() => {
      if (active) setCatalogLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const curatedRow = useMemo(() => dbProducts.slice(0, 4), [dbProducts]);

  const newArrivalsFiltered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const isDefaultView =
      activeCategory === 'All' &&
      homePriceRange === 'all' &&
      homeSort === 'featured' &&
      !q;

    if (isDefaultView) {
      return dbProducts.slice(4, 12);
    }

    const list = dbProducts.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      const inr = p.priceInr || Math.round((p.priceUsd || 0) * 84);
      if (homePriceRange === 'under-1500' && inr > 1499) return false;
      if (homePriceRange === '1500-3500' && (inr < 1500 || inr > 3500)) return false;
      if (homePriceRange === '3500-6000' && (inr < 3501 || inr > 6000)) return false;
      if (homePriceRange === 'over-6000' && inr < 6001) return false;
      if (q && !`${p.title} ${p.craft} ${p.maker} ${p.place} ${p.state} ${p.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    const sorted = [...list];
    if (homeSort === 'price-asc') sorted.sort((a, b) => (a.priceInr || 0) - (b.priceInr || 0));
    if (homeSort === 'price-desc') sorted.sort((a, b) => (b.priceInr || 0) - (a.priceInr || 0));
    if (homeSort === 'newest') sorted.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    return sorted.slice(0, 8);
  }, [dbProducts, activeCategory, homePriceRange, homeSort, searchText]);

  const bestSellersRow = useMemo(() => {
    const rest = dbProducts.slice(12);
    const giFirst = [...rest].sort((a, b) => Number(Boolean(b.giTag)) - Number(Boolean(a.giTag)));
    return giFirst.slice(0, 4);
  }, [dbProducts]);

  const topArtisans = useMemo(() => {
    const featured = [];
    const seen = new Set();

    // Prioritize real artisan accounts from live DB products
    for (const p of dbProducts) {
      const key = p.sellerId || p.maker;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      featured.push({
        id: key,
        name: p.maker || 'Verified Studio',
        sub: `${p.craft || p.category} · ${p.state || 'India'}`,
        image: p.image,
        query: p.state || p.craft || '',
        karigarId: p.artisanId || 'KAR-VERIFIED',
      });
      if (featured.length >= 6) break;
    }

    // Fill remaining slots with celebrated regional craft studios from live products
    if (featured.length < 6) {
      const stateSeen = new Set(featured.map((f) => f.sub));
      for (const p of dbProducts) {
        const label = `${p.craft || p.category} · ${p.state || 'India'}`;
        if (stateSeen.has(label) || !p.image) continue;
        stateSeen.add(label);
        featured.push({
          id: `${p.id}-cluster`,
          name: p.place ? `${p.place} Collective` : `${p.state} Guild`,
          sub: label,
          image: p.image,
          query: p.state || p.craft || '',
          karigarId: p.artisanId || 'KAR-VERIFIED',
        });
        if (featured.length >= 6) break;
      }
    }

    return featured.slice(0, 6);
  }, [dbProducts]);

  const handleAuthSuccess = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('karigar_session', JSON.stringify(nextUser));
    navigateTo('account');
    showToast(`Signed in as ${nextUser.name} (${nextUser.role})`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logoutApi();
    setUser(null);
    navigateTo('home');
    setActiveNav('explore');
    showToast('Logged out');
  };

  const openAuthPage = () => {
    navigateTo(user ? 'account' : 'auth', 'login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!dbProducts.length) return;
    if (pendingCatSlug) {
      const matchedCat = dbCategories.find((c) => slugifyPath(c) === pendingCatSlug);
      if (matchedCat) {
        setCatSeed((prev) => ({ category: matchedCat, search: '', key: prev.key + 1 }));
      }
      setPendingCatSlug('');
    }
    if (pendingProductId) {
      const matchedProd = dbProducts.find((p) => p.id.toLowerCase() === pendingProductId.toLowerCase());
      if (matchedProd) setSelectedProduct(matchedProd);
      setPendingProductId('');
    }
  }, [dbProducts, dbCategories, pendingCatSlug, pendingProductId]);

  const openProductPage = (product) => {
    setSelectedProduct(product);
    if (product?.id) {
      const catSlug = slugifyPath(product.category || 'all');
      const nextPath = `/categories/${catSlug}/${encodeURIComponent(product.id)}`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    if (/^\/categories\/[^/]+\/[^/]+/.test(window.location.pathname)) {
      const nextPath = page === 'categories'
        ? pathForPage('categories', 'login', catSeed.category && catSeed.category !== 'All' ? slugifyPath(catSeed.category) : '')
        : '/';
      window.history.pushState({}, '', nextPath);
    }
  };

  const openArtisanPage = (artisan) => {
    const slug = slugifyPath(artisan.name || artisan.id);
    setArtisanSlug(slug);
    setPage('artisan');
    setSelectedProduct(null);
    const nextPath = `/artisans/${slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeArtisan = useMemo(() => {
    if (!artisanSlug) return topArtisans[0] || null;
    return (
      topArtisans.find((a) => slugifyPath(a.name) === artisanSlug || slugifyPath(a.id) === artisanSlug) ||
      topArtisans[0] ||
      null
    );
  }, [artisanSlug, topArtisans]);

  const activeArtisanProducts = useMemo(() => {
    if (!activeArtisan) return [];
    const matched = dbProducts.filter(
      (p) =>
        (activeArtisan.id && p.sellerId === activeArtisan.id) ||
        (activeArtisan.query && (p.state === activeArtisan.query || p.craft === activeArtisan.query))
    );
    return matched.length > 0 ? matched : dbProducts.slice(0, 8);
  }, [activeArtisan, dbProducts]);

  const openCategoryPage = (category = 'All', search = '') => {
    setCatSeed((prev) => ({ category, search, key: prev.key + 1 }));
    const catSlug = category && category !== 'All' ? slugifyPath(category) : '';
    setPage('categories');
    setActiveNav('categories');
    const nextPath = pathForPage('categories', 'login', catSlug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollTo = (id) => {
    if (page !== 'home') {
      navigateTo('home');
              setSelectedProduct(null);
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderCard = (p) => {
    const wished = wishlist.includes(p.id);
    const done = Object.values(p.checks || {}).filter(Boolean).length;
    return (
      <article className="product-card" key={p.id} onClick={() => openProductPage(p)}>
        <div className="product-media">
          <img src={p.image} alt={p.title} className="product-photo" />
          <span className="media-tag">{p.giTag ? 'GI Tag' : `${done}/4 Verified`}</span>
          <button
            type="button"
            className="media-wish"
            aria-label={`Save ${p.title} to wishlist`}
            onClick={(e) => toggleWishlist(p, e)}
          >
            <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="card-info">
          <div className="card-row">
            <span className="card-title">{p.title}</span>
            <span className="card-price">{formatPrice(p, currency)}</span>
          </div>
          <span className="card-meta">
            {p.maker} · {p.place}
          </span>
        </div>
      </article>
    );
  };

  if (page !== 'verify' && user && (user.role === 'artisan' || user.role === 'trader')) {
    return (
      <UnifiedDashboard
        user={user}
        currency={currency}
        onChangeCurrency={setCurrency}
        onLogout={handleLogout}
        onUpdateUser={(nextUser) => {
          setUser(nextUser);
          localStorage.setItem('karigar_session', JSON.stringify(nextUser));
        }}
        products={dbProducts}
        categories={dbCategories}
        schemes={dbSchemes}
        onCatalogChange={refreshCatalog}
      />
    );
  }

  return (
    <div className="app">
            {page !== 'auth' && (
      <header className="navbar">
        <div className="wrap navbar-inner">
          <button
            type="button"
            className="wordmark"
            aria-label="Karigar home"
            onClick={() => {
              navigateTo('home');
              setSelectedProduct(null);
              setActiveNav('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img src="/karigar-logo.png" alt="karigar" className="wordmark-logo" />
          </button>

          <nav className="nav-center" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveNav(item.id);
                  if (item.id === 'explore') {
                    navigateTo('home');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  if (item.id === 'categories') openCategoryPage('All', '');
                  if (item.id === 'about') {
                    navigateTo('about');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  if (item.id === 'contact') {
                    navigateTo('contact');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="nav-right">
            <select
              className="nav-currency nav-currency-desktop"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency"
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <div className="notif-wrap">
              <button
                type="button"
                className={`nav-icon-btn notif-trigger ${notifOpen ? 'active' : ''}`}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                title="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
              >
                <Bell size={18} strokeWidth={1.75} />
                {unreadNotifs > 0 && <span className="nav-notif-dot" aria-hidden="true" />}
              </button>
              <NotificationsPanel
                open={notifOpen}
                notifications={notifications}
                onClose={() => setNotifOpen(false)}
                onMarkRead={markNotifRead}
                onMarkAllRead={markAllNotifsRead}
                onClearAll={clearAllNotifs}
              />
            </div>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Cart"
              title="Cart"
              onClick={() => setCartOpen((o) => !o)}
            >
              <ShoppingBag size={18} strokeWidth={1.75} />
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </button>
            <button
              type="button"
              className={`nav-icon-btn nav-profile-btn ${user ? 'signed-in' : ''}`}
              aria-label="Profile"
              title={user ? `${user.name} (${user.role})` : 'Log in / Sign up'}
              style={user?.avatarUrl ? { padding: 0, overflow: 'hidden' } : undefined}
              onClick={openAuthPage}
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                />
              ) : user ? (
                user.name.charAt(0).toUpperCase()
              ) : (
                <User size={18} strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              className="nav-icon-btn nav-mobile-toggle"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-link ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                  if (item.id === 'explore') {
                    navigateTo('home');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  if (item.id === 'categories') openCategoryPage('All', '');
                  if (item.id === 'about') {
                    navigateTo('about');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  if (item.id === 'contact') {
                    navigateTo('contact');
                    setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                {item.label}
              </button>
            ))}
            <div className="mobile-nav-currency">
              <span>Currency</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {Object.keys(CURRENCIES).map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`pill-btn acct-sm-btn ${currency === code ? 'solid' : 'outline'}`}
                    onClick={() => setCurrency(code)}
                  >
                    {code} ({CURRENCIES[code].symbol})
                  </button>
                ))}
              </div>
            </div>
          </nav>
        )}
      </header>
      )}

      {page === 'auth' || (page === 'account' && !user) ? (
        <AuthPage
          user={user}
          initialMode={page === 'account' && !user ? 'login' : authMode}
          onModeChange={(nextMode) => {
            setAuthMode(nextMode);
            const nextPath = pathForPage('auth', nextMode);
            if (window.location.pathname !== nextPath) {
              window.history.pushState({}, '', nextPath);
            }
          }}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onGoHome={() => {
            navigateTo('home');
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : page === 'account' && user ? (
        <AccountPage
          user={user}
          currency={currency}
          onChangeCurrency={setCurrency}
          onUpdateUser={(nextUser) => {
            setUser(nextUser);
            localStorage.setItem('karigar_session', JSON.stringify(nextUser));
          }}
          wishlist={wishlist}
          cart={cart}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onSelectProduct={openProductPage}
          onLogout={handleLogout}
          onGoHome={() => {
            navigateTo('home');
              setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoCategories={() => openCategoryPage('All', '')}
        />
      ) : page === 'artisan' ? (
        <ArtisanProfilePage
          artisan={activeArtisan}
          products={activeArtisanProducts}
          currency={currency}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={openProductPage}
          onGoHome={() => {
            navigateTo('home');
            setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onShare={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {});
            showToast('Artisan profile link copied');
          }}
        />
      ) : page === 'contact' ? (
        <ContactPage
          user={user}
          onGoHome={() => {
            navigateTo('home');
            setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : page === 'about' ? (
        <AboutPage
          onGoHome={() => {
            navigateTo('home');
            setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoCategories={() => openCategoryPage('All', '')}
          onGoSignup={() => {
            navigateTo('auth', 'signup');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : page === 'checkout' ? (
        <CheckoutPage
          cart={cart}
          user={user}
          currency={currency}
          onClearCart={() => persistCart([])}
          onGoHome={() => {
            navigateTo('home');
            setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoLogin={() => {
            navigateTo('auth', 'login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoOrders={() => {
            navigateTo('account');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : page === 'verify' ? (
        <PassportVerifyPage
          code={verifyCode}
          onGoHome={() => {
            navigateTo('home');
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : page === 'categories' ? (
        <CategoryPage
          key={catSeed.key}
          products={dbProducts}
          categories={dbCategories}
          loading={catalogLoading}
          error={catalogError}
          initialCategory={catSeed.category}
          initialSearch={catSeed.search}
          currency={currency}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onSelectProduct={openProductPage}
          onGoHome={() => {
            navigateTo('home');
              setSelectedProduct(null);
            setActiveNav('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
      <main>
                <section className="banner-carousel" aria-label="Promotional banners">
          <div className="wrap">
            <div
              className="banner-slider"
              style={{
                backgroundImage: `${currentSlide.bg}, url(${currentSlide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <button
                type="button"
                className="banner-arrow prev"
                aria-label="Previous banner"
                onClick={() => setSlideIdx((i) => (i - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length)}
              >
                <ChevronLeft size={20} />
              </button>

              <div className="banner-slide-content">
                <span className="banner-slide-kicker">{currentSlide.kicker}</span>
                <h1 className="banner-slide-title">{currentSlide.title}</h1>
                <p className="banner-slide-sub">{currentSlide.sub}</p>
                <div>
                  <button
                    type="button"
                    className="pill-btn light-outline"
                    onClick={() => scrollTo(currentSlide.target)}
                  >
                    {currentSlide.cta} <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              <div className="banner-deco" aria-hidden="true" />

              <button
                type="button"
                className="banner-arrow next"
                aria-label="Next banner"
                onClick={() => setSlideIdx((i) => (i + 1) % BANNER_SLIDES.length)}
              >
                <ChevronRight size={20} />
              </button>

              <div className="banner-dots" role="tablist" aria-label="Banner slides">
                {BANNER_SLIDES.map((sl, i) => (
                  <button
                    key={sl.id}
                    type="button"
                    role="tab"
                    aria-selected={slideIdx === i}
                    aria-label={sl.kicker}
                    className={`banner-dot ${slideIdx === i ? 'active' : ''}`}
                    onClick={() => setSlideIdx(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

                <section className="section" id="curated">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Curated Editions</div>
                <h2 className="section-title">Featured</h2>
                <p className="section-sub">Small-batch pieces selected directly from heritage workshops across India.</p>
              </div>
              <button type="button" className="text-link" onClick={() => openCategoryPage('All', '')}>
                View all pieces <ArrowRight size={13} />
              </button>
            </div>
            <div className="product-grid">{curatedRow.map(renderCard)}</div>
          </div>
        </section>

                <section className="section" id="categories">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Browse by Craft</div>
                <h2 className="section-title">Explore Categories</h2>
              </div>
            </div>

            <div className="cat-circle-row">
              {CATEGORY_META.slice(catPage * 6, catPage * 6 + 6).map((cat) => (
                <button
                  key={cat.short}
                  type="button"
                  className="cat-circle-item"
                  onClick={() => {
                    if (cat.query) {
                      openCategoryPage('All', cat.query);
                    } else {
                      openCategoryPage(cat.name, '');
                    }
                  }}
                >
                  <div className="cat-disc" style={{ padding: 0 }}>
                    <img src={cat.image} alt={cat.short} className="cat-disc-img" />
                  </div>
                  <span className="cat-circle-label">{cat.short}</span>
                </button>
              ))}
            </div>

            <div className="cat-pager" role="tablist" aria-label="Category pages">
              {[0, 1].map((pg) => (
                <button
                  key={pg}
                  type="button"
                  role="tab"
                  aria-selected={catPage === pg}
                  aria-label={`Category page ${pg + 1}`}
                  className={`cat-pager-dot ${catPage === pg ? 'active' : ''}`}
                  onClick={() => setCatPage(pg)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="new-arrivals">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Fresh from the Studio</div>
                <h2 className="section-title">New Arrivals</h2>
              </div>
              <button type="button" className="text-link" onClick={() => openCategoryPage('All', '')}>
                Filter & view all <ArrowRight size={13} />
              </button>
            </div>

            <div className="filter-strip">
              <select
                className="catpage-sort-select"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">Category: All</option>
                {CATEGORY_META.slice(0, 8).map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="catpage-sort-select"
                value={homePriceRange}
                onChange={(e) => setHomePriceRange(e.target.value)}
                aria-label="Filter by price range"
              >
                <option value="all">Price: All prices</option>
                <option value="under-1500">Under ₹1,500</option>
                <option value="1500-3500">₹1,500 – ₹3,500</option>
                <option value="3500-6000">₹3,500 – ₹6,000</option>
                <option value="over-6000">Over ₹6,000</option>
              </select>

              <select
                className="catpage-sort-select"
                value={homeSort}
                onChange={(e) => setHomeSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>

              <label className="search-inline">
                <Search size={14} color="var(--subtle)" />
                <input
                  type="search"
                  placeholder="Search crafts or region…"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </label>
            </div>

            <div className="product-grid">{newArrivalsFiltered.map(renderCard)}</div>
          </div>
        </section>

                <section className="feature-banner" id="passport-banner">
          <div className="wrap">
            <div className="feature-banner-box">
              <div className="feature-banner-inner">
                <div>
                  <div className="section-eyebrow" style={{ color: '#e4b56c' }}>
                    Traceability & Artisan Welfare
                  </div>
                  <h2>Every piece carries its maker’s mark.</h2>
                  <p>
                    Karigar pairs handmade global commerce with scannable QR Origin Passports, reusable artisan IDs, and
                    plain-language guidance for government schemes like PM Vishwakarma — keeping heritage crafts authentic
                    and fairly rewarded.
                  </p>
                  <button
                    type="button"
                    className="pill-btn light-outline"
                    onClick={() => showToast('QR Origin Passports module coming next')}
                  >
                    <QrCode size={15} /> Explore Origin Passports
                  </button>
                </div>
                <div className="banner-stats">
                  <div className="banner-stat">
                    <strong>4/4</strong>
                    <span>Workshop verification checks</span>
                  </div>
                  <div className="banner-stat">
                    <strong>55</strong>
                    <span>Handcrafted catalog items</span>
                  </div>
                  <div className="banner-stat">
                    <strong>8</strong>
                    <span>Government schemes indexed</span>
                  </div>
                  <div className="banner-stat">
                    <strong>2</strong>
                    <span>Currencies (INR & USD)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {topArtisans.length > 0 && (
          <section className="section" id="top-artisans">
            <div className="wrap">
              <div className="section-head">
                <div>
                  <div className="section-eyebrow">Verified Makers</div>
                  <h2 className="section-title">Top Artisans</h2>
                </div>
                <button type="button" className="text-link" onClick={() => openCategoryPage('All', '')}>
                  Explore all makers <ArrowRight size={13} />
                </button>
              </div>

              <div className="cat-circle-row">
                {topArtisans.map((artisan) => (
                  <button
                    key={artisan.id}
                    type="button"
                    className="cat-circle-item"
                    onClick={() => openArtisanPage(artisan)}
                  >
                    <div className="cat-disc" style={{ padding: 0 }}>
                      <img src={artisan.image} alt={artisan.name} className="cat-disc-img" />
                    </div>
                    <span className="cat-circle-label">{artisan.name}</span>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.25 }}>
                      {artisan.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

                <section className="section" id="best-sellers">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Most Collected</div>
                <h2 className="section-title">Best Sellers</h2>
                <p className="section-sub">GI-tagged and workshop-verified favorites collected by homes and studios worldwide.</p>
              </div>
            </div>
            <div className="product-grid">{bestSellersRow.map(renderCard)}</div>
          </div>
        </section>
      </main>
      )}

            {page !== 'auth' && page !== 'account' && (
      <footer className="footer" id="footer">
        <div className="wrap">
          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</button></li>
                <li><button type="button" onClick={() => scrollTo('curated')}>Shop Crafts</button></li>
                <li><button type="button" onClick={() => scrollTo('categories')}>Categories</button></li>
                <li><button type="button" onClick={() => { navigateTo('about'); setActiveNav('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>About Us</button></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Customer Care</h4>
              <ul>
                <li><button type="button" onClick={() => showToast('FAQs coming next')}>FAQs</button></li>
                <li><button type="button" onClick={() => showToast('Shipping & Delivery info coming next')}>Shipping & Delivery</button></li>
                <li><button type="button" onClick={() => scrollTo('passport-banner')}>Origin Passports</button></li>
                <li><button type="button" onClick={() => showToast('Order Tracking coming next')}>Track Your Order</button></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Platform & Schemes</h4>
              <ul>
                <li><button type="button" onClick={() => showToast('Artisans Directory coming next')}>Artisans Directory</button></li>
                <li><button type="button" onClick={() => showToast('PM Vishwakarma Guide coming next')}>PM Vishwakarma Guide</button></li>
                <li><button type="button" onClick={() => showToast('Privacy Policy coming next')}>Privacy Policy</button></li>
                <li><button type="button" onClick={() => showToast('Terms & Conditions coming next')}>Terms & Conditions</button></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Connect With Us</h4>
              <ul>
                <li className="footer-contact-line">support@karigar.local</li>
                <li className="footer-contact-line">+91 9XXXX XXX25</li>
              </ul>
              <div className="footer-socials">
                <button type="button" className="social-circle" aria-label="Share Karigar" onClick={() => showToast('Share link copied')}>
                  <Share2 size={15} />
                </button>
                <button type="button" className="social-circle" aria-label="Instagram" onClick={() => showToast('Follow @karigar.crafts')}>
                  <Instagram size={15} />
                </button>
                <button type="button" className="social-circle" aria-label="Email Karigar" onClick={() => showToast('Email: support@karigar.local')}>
                  <Mail size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="footer-copyright">© 2026 karigar. All Rights Reserved.</div>
        </div>

        <HeritageSkyline />
      </footer>
      )}

      {selectedProduct && (
        <ProductDetailPage
          key={selectedProduct.id}
          product={selectedProduct}
          currency={currency}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onClose={closeProductModal}
        />
      )}

      <CartPanel
        cart={cart}
        currency={currency}
        open={cartOpen}
        onOpenChange={setCartOpen}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClear={clearCart}
        onCheckout={handleCheckout}
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

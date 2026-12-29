import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Heart,
  Instagram,
  Mail,
  QrCode,
  Search,
  Share2,
  ShoppingBag,
  User,
} from 'lucide-react';
import HeritageSkyline from './components/HeritageSkyline.jsx';
import {
  BANNER_SLIDES,
  CATEGORY_META,
  CURRENCIES,
  NAV_ITEMS,
  PRODUCTS,
  formatPrice,
} from './lib/mockData.js';

export default function App() {
  const [activeNav, setActiveNav] = useState('explore');
  const [slideIdx, setSlideIdx] = useState(0);
  const [currency, setCurrency] = useState('INR');
  const [activeCategory, setActiveCategory] = useState('All');
  const [catPage, setCatPage] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__karigarToast);
    window.__karigarToast = window.setTimeout(() => setToast(''), 2500);
  };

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

  const addToCart = (item, e) => {
    if (e) e.stopPropagation();
    setCart((prev) => {
      const found = prev.find((i) => i.id === item.id);
      if (found) return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id: item.id, title: item.title, qty: 1 }];
    });
    showToast(`Added "${item.title}" to cart`);
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const curatedRow = useMemo(() => PRODUCTS.slice(0, 4), []);

  const newArrivalsFiltered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (q && !`${p.title} ${p.craft} ${p.maker} ${p.place} ${p.state} ${p.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    }).slice(0, 8);
  }, [activeCategory, searchText]);

  const bestSellersRow = useMemo(() => {
    const giFirst = [...PRODUCTS].sort((a, b) => Number(Boolean(b.giTag)) - Number(Boolean(a.giTag)));
    return giFirst.slice(0, 4);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderCard = (p) => {
    const wished = wishlist.includes(p.id);
    const done = Object.values(p.checks || {}).filter(Boolean).length;
    return (
      <article className="product-card" key={p.id} onClick={() => addToCart(p)}>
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

  return (
    <div className="app">
            <header className="navbar">
        <div className="wrap navbar-inner">
          <button
            type="button"
            className="wordmark"
            aria-label="Karigar home"
            onClick={() => {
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
                  if (item.id === 'explore') scrollTo('curated');
                  if (item.id === 'categories') scrollTo('categories');
                  if (item.id === 'new-arrivals') scrollTo('new-arrivals');
                  if (item.id === 'best-sellers') scrollTo('best-sellers');
                  if (item.id === 'passports') scrollTo('passport-banner');
                  if (item.id === 'schemes') scrollTo('passport-banner');
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="nav-right">
            <select
              className="nav-currency"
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
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => showToast('No new notifications')}
            >
              <Bell size={18} strokeWidth={1.75} />
              <span className="nav-notif-dot" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Cart"
              title="Cart"
              onClick={() => showToast(`Cart has ${cartCount} item(s)`)}
            >
              <ShoppingBag size={18} strokeWidth={1.75} />
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </button>
            <button
              type="button"
              className="nav-icon-btn nav-profile-btn"
              aria-label="Profile"
              title="Account & Profile"
              onClick={() => showToast('Profile & login coming in the next step')}
            >
              <User size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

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
                <h2 className="section-title">Featured Objects</h2>
                <p className="section-sub">Small-batch pieces selected directly from heritage workshops across India.</p>
              </div>
              <button type="button" className="text-link" onClick={() => scrollTo('new-arrivals')}>
                View all pieces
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
                      setActiveCategory('All');
                      setSearchText(cat.query);
                    } else {
                      setActiveCategory(cat.name);
                      setSearchText('');
                    }
                    scrollTo('new-arrivals');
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
            </div>

            <div className="filter-strip">
              {['All', ...CATEGORY_META.slice(0, 8).map((c) => c.name)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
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

            <footer className="footer" id="footer">
        <div className="wrap">
          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</button></li>
                <li><button type="button" onClick={() => scrollTo('curated')}>Shop Crafts</button></li>
                <li><button type="button" onClick={() => scrollTo('categories')}>Categories</button></li>
                <li><button type="button" onClick={() => scrollTo('passport-banner')}>About Us</button></li>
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

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatPrice } from '../lib/mockData.js';

const PAGE_SIZE = 12;

const PRICE_RANGES = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1499 },
  { id: '1500-3500', label: '₹1,500 – ₹3,500', min: 1500, max: 3500 },
  { id: '3500-6000', label: '₹3,500 – ₹6,000', min: 3501, max: 6000 },
  { id: 'over-6000', label: 'Over ₹6,000', min: 6001, max: Infinity },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest' },
  { id: 'name-asc', label: 'Name: A–Z' },
];

function FilterSection({ title, defaultOpen = true, badge = 0, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="side-accordion">
      <button
        type="button"
        className="side-accordion-btn"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="side-accordion-label">
          {title}
          {badge > 0 && <span className="side-accordion-badge">{badge}</span>}
        </span>
        <ChevronDown size={15} className={`side-chev ${open ? 'open' : ''}`} />
      </button>
      {open && <div className="side-accordion-body">{children}</div>}
    </div>
  );
}

export default function CategoryPage({
  products = [],
  categories = [],
  initialCategory = 'All',
  initialSearch = '',
  currency,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onGoHome,
}) {
  const PRODUCTS = products;
  const CATEGORIES = categories;
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedCrafts, setSelectedCrafts] = useState([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [giOnly, setGiOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [pageNum, setPageNum] = useState(1);

  const states = useMemo(
    () => [...new Set(PRODUCTS.map((p) => p.state).filter(Boolean))].sort(),
    [PRODUCTS]
  );

  const crafts = useMemo(
    () => [...new Set(PRODUCTS.map((p) => p.craft).filter(Boolean))].sort(),
    [PRODUCTS]
  );

  const categoryCounts = useMemo(() => {
    const map = { All: PRODUCTS.length };
    for (const p of PRODUCTS) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [PRODUCTS]);

  const toggleItem = (setter, val) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const clearAll = () => {
    setSelectedCategory('All');
    setSearch('');
    setSortBy('featured');
    setPriceRange('all');
    setSelectedCrafts([]);
    setSelectedStates([]);
    setGiOnly(false);
    setVerifiedOnly(false);
    setPageNum(1);
  };

  useEffect(() => {
    setPageNum(1);
  }, [selectedCategory, search, sortBy, priceRange, selectedCrafts, selectedStates, giOnly, verifiedOnly]);

  const hasFilters =
    selectedCategory !== 'All' ||
    search.trim() !== '' ||
    priceRange !== 'all' ||
    selectedCrafts.length > 0 ||
    selectedStates.length > 0 ||
    giOnly ||
    verifiedOnly;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pr = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];

    const list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      const inr = p.priceInr || Math.round((p.priceUsd || 0) * 84);
      if (inr < pr.min || inr > pr.max) return false;
      if (selectedCrafts.length && !selectedCrafts.includes(p.craft)) return false;
      if (selectedStates.length && !selectedStates.includes(p.state)) return false;
      if (giOnly && !p.giTag) return false;
      if (verifiedOnly && !Object.values(p.checks || {}).every(Boolean)) return false;
      if (q) {
        const hay = `${p.id} ${p.title} ${p.craft} ${p.maker} ${p.place} ${p.state} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => (a.priceInr || 0) - (b.priceInr || 0));
    if (sortBy === 'price-desc') sorted.sort((a, b) => (b.priceInr || 0) - (a.priceInr || 0));
    if (sortBy === 'newest') sorted.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.title.localeCompare(b.title));
    return sorted;
  }, [PRODUCTS, selectedCategory, search, sortBy, priceRange, selectedCrafts, selectedStates, giOnly, verifiedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(pageNum, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pagedItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const goPage = (n) => {
    const next = Math.max(1, Math.min(totalPages, n));
    setPageNum(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="wrap catpage">
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <button type="button" onClick={() => setSelectedCategory('All')}>Categories</button>
        {selectedCategory !== 'All' && (
          <>
            <ChevronRight size={13} />
            <span className="crumb-active">{selectedCategory}</span>
          </>
        )}
      </nav>

      <div className={`catpage-layout ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        {sidebarOpen && (
          <aside className="catpage-sidebar" aria-label="Filter and sort">
            <div className="side-head">
              <span className="side-title">
                <SlidersHorizontal size={15} /> Filters
              </span>
              <div className="side-head-actions">
                {hasFilters && (
                  <button type="button" className="side-reset" onClick={clearAll}>
                    <RotateCcw size={12} /> Reset
                  </button>
                )}
                <button
                  type="button"
                  className="side-collapse-btn"
                  aria-label="Hide filters"
                  title="Hide filters"
                  onClick={() => setSidebarOpen(false)}
                >
                  <PanelLeftClose size={16} />
                </button>
              </div>
            </div>

            <label className="side-search">
              <Search size={14} color="var(--subtle)" />
              <input
                type="search"
                placeholder="Search items, craft, maker…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <FilterSection title="Item Type" defaultOpen={true} badge={selectedCategory !== 'All' ? 1 : 0}>
              <div className="side-list">
                {['All', ...CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`side-cat-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    <span>{cat === 'All' ? 'All Categories' : cat}</span>
                    <span className="side-count">{categoryCounts[cat] || 0}</span>
                  </button>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Price Range" defaultOpen={true} badge={priceRange !== 'all' ? 1 : 0}>
              <select
                className="side-select"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                aria-label="Select price range"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </FilterSection>

            <FilterSection title="State / Region" defaultOpen={false} badge={selectedStates.length}>
              <div className="side-list side-scroll">
                {states.map((st) => (
                  <label key={st} className="side-option">
                    <input
                      type="checkbox"
                      checked={selectedStates.includes(st)}
                      onChange={() => toggleItem(setSelectedStates, st)}
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Craft" defaultOpen={false} badge={selectedCrafts.length}>
              <div className="side-list side-scroll">
                {crafts.map((cr) => (
                  <label key={cr} className="side-option">
                    <input
                      type="checkbox"
                      checked={selectedCrafts.includes(cr)}
                      onChange={() => toggleItem(setSelectedCrafts, cr)}
                    />
                    <span>{cr}</span>
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection
              title="Trust & Authenticity"
              defaultOpen={false}
              badge={Number(giOnly) + Number(verifiedOnly)}
            >
              <div className="side-list">
                <label className="side-option">
                  <input type="checkbox" checked={giOnly} onChange={(e) => setGiOnly(e.target.checked)} />
                  <span>GI-Tagged Crafts Only</span>
                </label>
                <label className="side-option">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                  />
                  <span>4/4 Workshop Verified</span>
                </label>
              </div>
            </FilterSection>
          </aside>
        )}

        <section className="catpage-main">
          <div className="catpage-header">
            <div>
              <h1 className="catpage-title">
                {selectedCategory === 'All' ? 'All Handcrafted Goods' : selectedCategory}
              </h1>
              <p className="catpage-count">
                {filtered.length === 0
                  ? 'No matching pieces'
                  : `Showing ${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} of ${filtered.length} handcrafted pieces`}
              </p>
            </div>

            <div className="catpage-toolbar">
              {!sidebarOpen && (
                <button
                  type="button"
                  className="catpage-toggle-btn"
                  onClick={() => setSidebarOpen(true)}
                >
                  <PanelLeftOpen size={15} /> Show Filters
                </button>
              )}

              <select
                className="catpage-sort-select"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                aria-label="Filter by price range"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    Price: {r.label}
                  </option>
                ))}
              </select>

              <select
                className="catpage-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasFilters && (
            <div className="active-chips">
              {selectedCategory !== 'All' && (
                <button type="button" className="chip-pill" onClick={() => setSelectedCategory('All')}>
                  {selectedCategory} <X size={12} />
                </button>
              )}
              {priceRange !== 'all' && (
                <button type="button" className="chip-pill" onClick={() => setPriceRange('all')}>
                  {PRICE_RANGES.find((r) => r.id === priceRange)?.label} <X size={12} />
                </button>
              )}
              {selectedStates.map((st) => (
                <button key={st} type="button" className="chip-pill" onClick={() => toggleItem(setSelectedStates, st)}>
                  {st} <X size={12} />
                </button>
              ))}
              {selectedCrafts.map((cr) => (
                <button key={cr} type="button" className="chip-pill" onClick={() => toggleItem(setSelectedCrafts, cr)}>
                  {cr} <X size={12} />
                </button>
              ))}
              {giOnly && (
                <button type="button" className="chip-pill" onClick={() => setGiOnly(false)}>
                  GI-Tagged <X size={12} />
                </button>
              )}
              {verifiedOnly && (
                <button type="button" className="chip-pill" onClick={() => setVerifiedOnly(false)}>
                  4/4 Verified <X size={12} />
                </button>
              )}
              {search.trim() && (
                <button type="button" className="chip-pill" onClick={() => setSearch('')}>
                  “{search.trim()}” <X size={12} />
                </button>
              )}
            </div>
          )}

          {pagedItems.length === 0 ? (
            <div className="catpage-empty">
              <h3>No crafts match these filters</h3>
              <p>Try widening your price range, clearing a state or craft filter, or searching another keyword.</p>
              <button type="button" className="pill-btn solid" onClick={clearAll}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className={`catpage-grid ${sidebarOpen ? '' : 'expanded'}`}>
                {pagedItems.map((p) => {
                  const wished = wishlist.includes(p.id);
                  const done = Object.values(p.checks || {}).filter(Boolean).length;
                  return (
                    <article
                      className="product-card"
                      key={p.id}
                      onClick={() => (onSelectProduct ? onSelectProduct(p) : onAddToCart(p))}
                    >
                      <div className="product-media">
                        <img src={p.image} alt={p.title} className="product-photo" />
                        <span className="media-tag">{p.giTag ? 'GI Tag' : `${done}/4 Verified`}</span>
                        <button
                          type="button"
                          className="media-wish"
                          aria-label={`Save ${p.title} to wishlist`}
                          onClick={(e) => onToggleWishlist(p, e)}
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
                })}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button
                    type="button"
                    className="page-btn"
                    disabled={safePage === 1}
                    onClick={() => goPage(safePage - 1)}
                  >
                    <ChevronLeft size={15} /> Previous
                  </button>
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`page-num ${safePage === n ? 'active' : ''}`}
                        aria-current={safePage === n ? 'page' : undefined}
                        onClick={() => goPage(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={safePage === totalPages}
                    onClick={() => goPage(safePage + 1)}
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

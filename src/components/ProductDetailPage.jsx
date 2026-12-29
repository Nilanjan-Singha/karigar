import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  CheckCircle2,
  Circle,
  Heart,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { formatPrice } from '../lib/mockData.js';

const CHECK_LABELS = [
  { key: 'visited', label: 'Workshop visited' },
  { key: 'recorded', label: 'Process recorded on photo or video' },
  { key: 'gi', label: 'GI authorisation checked' },
  { key: 'quality', label: 'Quality inspected before dispatch' },
];

const SEED_REVIEWS = [
  {
    id: 'r-1',
    author: 'Aarav Mehta',
    rating: 5,
    date: '2026-12-18',
    verified: true,
    comment: 'Beautiful craftsmanship and packaging. The QR Origin Passport matched the workshop details and felt genuinely special.',
  },
  {
    id: 'r-2',
    author: 'Elena Vance',
    rating: 5,
    date: '2026-12-11',
    verified: true,
    comment: 'Arrived safely in insured export wrap. Rich natural textures and exact colors as shown.',
  },
  {
    id: 'r-3',
    author: 'Meera Nair',
    rating: 4,
    date: '2026-12-03',
    verified: true,
    comment: 'Lovely handmade finish and fair workshop pricing. Definitely ordering from this collective again.',
  },
];

export default function ProductDetailModal({
  product,
  currency,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onClose,
}) {
  const [qty, setQty] = useState(1);
  const [activeCheckTab, setActiveCheckTab] = useState('passport');
  const reviewsKey = `karigar_reviews_${product.id}`;
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(reviewsKey) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : SEED_REVIEWS;
    } catch {
      return SEED_REVIEWS;
    }
  });
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSent, setRevSent] = useState(false);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
    : '5.0';

  const submitReview = (e) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    const next = [
      {
        id: 'r-' + Date.now(),
        author: revName.trim() || 'Verified Buyer',
        rating: revRating,
        date: new Date().toISOString().slice(0, 10),
        verified: true,
        comment: revComment.trim(),
      },
      ...reviews,
    ];
    setReviews(next);
    localStorage.setItem(reviewsKey, JSON.stringify(next));
    setRevName('');
    setRevRating(5);
    setRevComment('');
    setRevSent(true);
    window.setTimeout(() => setRevSent(false), 2600);
  };
  const wished = wishlist.includes(product.id);
  const checks = product.checks || {};
  const checksDone = CHECK_LABELS.filter((c) => checks[c.key]).length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const handleAdd = () => {
    for (let i = 0; i < qty; i += 1) {
      onAddToCart(product);
    }
  };

  return (
    <div
      className="pdp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
      onClick={onClose}
    >
      <div className="pdp-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="pdp-sheet-handle" aria-hidden="true" />
        <button
          type="button"
          className="pdp-close-btn"
          aria-label="Close product details"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        <div className="pdp-sheet-scroll">
          <section className="pdp-hero">
            <div className="pdp-gallery">
              <div className="pdp-main-frame">
                <img src={product.image} alt={product.title} className="pdp-main-img" />
                <div className="pdp-frame-badges">
                  <span className={`pdp-pill ${checksDone === 4 ? 'ok' : ''}`}>
                    <ShieldCheck size={13} /> {checksDone}/4 Verified
                  </span>
                  {product.giTag && (
                    <span className="pdp-pill gi">
                      <Award size={13} /> GI Tagged
                    </span>
                  )}
                </div>
              </div>

              <div className="pdp-meta-strip">
                <span>
                  <MapPin size={14} /> {product.place}, {product.state}
                </span>
                <span>
                  <Truck size={14} /> Ships in {product.leadTimeDays || 5}d
                </span>
                <span>
                  <QrCode size={14} /> {product.id}
                </span>
              </div>
            </div>

            <div className="pdp-info">
              <div className="pdp-kicker">
                <span>{product.craft}</span>
                <span>•</span>
                <span>{product.artisanId}</span>
              </div>

              <h2 className="pdp-title">{product.title}</h2>
              <p className="pdp-maker">
                Handcrafted by <strong>{product.maker}</strong>
              </p>

              <div className="pdp-price-row">
                <span className="pdp-price">{formatPrice(product, currency)}</span>
                <span className="pdp-stock">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Made to order'}
                </span>
              </div>

              <p className="pdp-desc">{product.notes}</p>

              <ul className="pdp-highlights">
                <li>{product.materials}</li>
                <li>Batch {product.id} · Direct workshop pricing</li>
                <li>Includes scannable QR Origin Passport</li>
              </ul>

              <div className="pdp-qty-row">
                <span className="pdp-qty-label">Quantity</span>
                <div className="pdp-qty-ctrl">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="pdp-cta-row">
                <button type="button" className="pill-btn solid" onClick={handleAdd}>
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="pill-btn outline"
                  onClick={(e) => onToggleWishlist(product, e)}
                >
                  <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
                  {wished ? 'Wishlisted' : 'Add to Wishlist'}
                </button>
              </div>
            </div>
          </section>

          <section className="pdp-details-card pdp-modal-details">
            <div className="pdp-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeCheckTab === 'passport'}
                className={`pdp-tab ${activeCheckTab === 'passport' ? 'active' : ''}`}
                onClick={() => setActiveCheckTab('passport')}
              >
                Verification & QR Passport
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCheckTab === 'process'}
                className={`pdp-tab ${activeCheckTab === 'process' ? 'active' : ''}`}
                onClick={() => setActiveCheckTab('process')}
              >
                Craft Process ({(product.steps || []).length} steps)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCheckTab === 'reviews'}
                className={`pdp-tab ${activeCheckTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveCheckTab('reviews')}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            {activeCheckTab === 'passport' ? (
              <div className="pdp-passport-grid">
                <div className="pdp-checks-list">
                  <h3>4-Point Origin Checks</h3>
                  <p className="pdp-sub-note">
                    Recorded for batch <strong>{product.id}</strong> crafted in {product.place}, {product.state}.
                  </p>
                  <div className="pdp-checks">
                    {CHECK_LABELS.map((c) => {
                      const ok = Boolean(checks[c.key]);
                      return (
                        <div key={c.key} className={`pdp-check-item ${ok ? 'done' : ''}`}>
                          {ok ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                          <span>{c.label}</span>
                          <span className="pdp-check-state">{ok ? 'Checked' : 'Pending'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pdp-qr-panel">
                  <div className="pdp-qr-frame">
                    <QRCodeSVG
                      value={`${window.location.origin}/verify/${encodeURIComponent(product.passportCode || product.id)}`}
                      size={120}
                    />
                  </div>
                  <div className="pdp-qr-meta">
                    <strong>Origin Passport · {product.passportCode || product.id}</strong>
                    <span>Artisan ID: {product.artisanId || 'KAR-FE537B'}</span>
                    {product.qrHash && (
                      <span style={{ wordBreak: 'break-all' }}>Hash: {product.qrHash}</span>
                    )}
                    <a
                      href={`/verify/${encodeURIComponent(product.passportCode || product.id)}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--fg)', textDecoration: 'underline', marginTop: 4 }}
                    >
                      Verify Origin Passport →
                    </a>
                  </div>
                </div>
              </div>
            ) : activeCheckTab === 'process' ? (
              <div className="pdp-steps-grid">
                {(product.steps || []).map((step, i) => (
                  <div className="pdp-step-card" key={step}>
                    <span className="pdp-step-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="pdp-step-name">{step}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(260px, 0.8fr)', gap: 22, alignItems: 'start' }}>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong style={{ fontSize: 28, fontWeight: 600 }}>{avgRating}</strong>
                    <div>
                      <div style={{ display: 'flex', gap: 2, color: '#9c5332' }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={15} fill={n <= Math.round(Number(avgRating)) ? '#9c5332' : 'none'} />
                        ))}
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                        Based on {reviews.length} review{reviews.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        border: '1px solid rgba(23,23,22,0.1)',
                        borderRadius: 12,
                        padding: '12px 14px',
                        display: 'grid',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 13.5 }}>{r.author}</strong>
                          {r.verified && (
                            <span style={{ fontSize: 11, color: '#1f623d', fontWeight: 500 }}>Verified Buyer</span>
                          )}
                        </div>
                        <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.date}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 2, color: '#9c5332' }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={13} fill={n <= r.rating ? '#9c5332' : 'none'} />
                        ))}
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--body)' }}>{r.comment}</p>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={submitReview}
                  style={{
                    border: '1px solid rgba(23,23,22,0.12)',
                    borderRadius: 14,
                    padding: 16,
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <strong style={{ fontSize: 15 }}>Write a Review</strong>
                  {revSent && (
                    <div style={{ fontSize: 12.5, color: '#1f623d', background: '#e4f3ea', padding: '7px 10px', borderRadius: 8 }}>
                      Thanks! Your review has been posted.
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={`Rate ${n} stars`}
                        onClick={() => setRevRating(n)}
                        style={{ border: 0, background: 'transparent', padding: 2, cursor: 'pointer', color: '#9c5332' }}
                      >
                        <Star size={18} fill={n <= revRating ? '#9c5332' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <input
                    className="auth-input"
                    placeholder="Your name"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                  />
                  <textarea
                    className="acct-textarea"
                    rows="3"
                    placeholder="Share your experience with this craft…"
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    required
                  />
                  <button type="submit" className="pill-btn solid acct-sm-btn">
                    Post Review
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

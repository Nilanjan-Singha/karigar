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
            ) : (
              <div className="pdp-steps-grid">
                {(product.steps || []).map((step, i) => (
                  <div className="pdp-step-card" key={step}>
                    <span className="pdp-step-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="pdp-step-name">{step}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

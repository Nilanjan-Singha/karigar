import React from 'react';
import { Award, ChevronRight, Heart, MapPin, ShieldCheck, Share2 } from 'lucide-react';
import { formatPrice } from '../lib/mockData.js';

export default function ArtisanProfilePage({
  artisan,
  products = [],
  currency,
  wishlist = [],
  onToggleWishlist,
  onSelectProduct,
  onGoHome,
  onShare,
}) {
  if (!artisan) {
    return (
      <main className="wrap catpage" style={{ maxWidth: 920 }}>
        <nav className="catpage-crumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onGoHome}>Home</button>
          <ChevronRight size={13} />
          <span className="crumb-active">Artisan</span>
        </nav>
        <div className="acct-panel" style={{ padding: 36, textAlign: 'center' }}>
          <h2>Artisan profile not found</h2>
          <p style={{ color: 'var(--muted)', margin: '8px 0 18px' }}>
            Explore our verified makers from the homepage.
          </p>
          <button type="button" className="pill-btn solid" onClick={onGoHome}>
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  const giCount = products.filter((p) => p.giTag).length;
  const catCount = new Set(products.map((p) => p.category).filter(Boolean)).size;

  return (
    <main className="wrap catpage" style={{ maxWidth: 1120 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span>Artisans</span>
        <ChevronRight size={13} />
        <span className="crumb-active">{artisan.name}</span>
      </nav>

      {/* Artisan Header */}
      <section
        className="acct-panel"
        style={{
          padding: 32,
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0, 1fr) auto',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: '50%',
            overflow: 'hidden',
            border: '1px solid rgba(23,23,22,0.12)',
            background: 'var(--fg)',
            color: 'var(--on-dark)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 30,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {artisan.image ? (
            <img src={artisan.image} alt={artisan.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            artisan.name.charAt(0).toUpperCase()
          )}
        </div>

        <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, margin: 0 }}>{artisan.name}</h1>
            <span
              className="seller-status-pill"
              style={{ position: 'static', background: '#e4f3ea', color: '#1f623d', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <ShieldCheck size={13} /> Verified Maker
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} /> {artisan.state || 'India'}
            </span>
            <span>Karigar ID: <strong style={{ color: 'var(--fg)' }}>{artisan.karigarId || 'KAR-VERIFIED'}</strong></span>
            {artisan.craft && <span>{artisan.craft}</span>}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.6, color: 'var(--body)', maxWidth: '64ch' }}>
            {artisan.bio ||
              `Dedicated craft studio preserving traditional handmade techniques from ${artisan.state || 'India'}. Every listed piece carries a serialized QR Origin Passport verified by Karigar.`}
          </p>
        </div>

        <button
          type="button"
          className="pill-btn outline acct-sm-btn"
          onClick={() => onShare && onShare(artisan)}
        >
          <Share2 size={14} /> Share
        </button>
      </section>

      {/* Studio Stats */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginTop: 20 }}>
        <div className="acct-panel" style={{ padding: '18px 22px', display: 'grid', gap: 2 }}>
          <strong style={{ fontSize: 24, fontWeight: 600 }}>{products.length}</strong>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>Listed Pieces</span>
        </div>
        <div className="acct-panel" style={{ padding: '18px 22px', display: 'grid', gap: 2 }}>
          <strong style={{ fontSize: 24, fontWeight: 600 }}>{giCount}</strong>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>GI-Tagged Pieces</span>
        </div>
        <div className="acct-panel" style={{ padding: '18px 22px', display: 'grid', gap: 2 }}>
          <strong style={{ fontSize: 24, fontWeight: 600 }}>{catCount}</strong>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>Craft Categories</span>
        </div>
        <div className="acct-panel" style={{ padding: '18px 22px', display: 'grid', gap: 2 }}>
          <strong style={{ fontSize: 20, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Award size={18} /> Verified
          </strong>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>QR Origin Passports</span>
        </div>
      </section>

      {/* Artisan Product Grid */}
      <section style={{ marginTop: 32, marginBottom: 48 }}>
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Workshop Collection</div>
            <h2 className="section-title">Pieces by {artisan.name}</h2>
          </div>
        </div>
        {products.length === 0 ? (
          <div className="acct-panel" style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
            No active listings from this artisan yet.
          </div>
        ) : (
          <div className="product-grid">
            {products.map((p) => {
              const wished = wishlist.includes(p.id);
              const done = Object.values(p.checks || {}).filter(Boolean).length;
              return (
                <article className="product-card" key={p.id} onClick={() => onSelectProduct(p)}>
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
                      {p.craft} · {p.place || p.state}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

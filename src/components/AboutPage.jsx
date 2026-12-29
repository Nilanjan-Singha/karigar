import React from 'react';
import { Award, ChevronRight, Globe, HeartHandshake, QrCode, ShieldCheck, Sparkles } from 'lucide-react';

const STATS = [
  { value: '55+', label: 'Verified Craft Objects' },
  { value: '8', label: 'Curated Categories' },
  { value: '6', label: 'Government Schemes Indexed' },
  { value: '18', label: 'PM Vishwakarma Trades' },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Direct Workshop Pricing',
    text: 'No middleman markups. Artisans list directly with transparent INR & USD pricing and keep the majority of every sale.',
  },
  {
    icon: QrCode,
    title: 'QR Origin Passports',
    text: 'Every listed piece receives a unique serial code and SHA-256 hash linking buyers to verified workshop details and 4-point checks.',
  },
  {
    icon: Sparkles,
    title: 'Scheme Eligibility Hub',
    text: 'Built-in checker evaluates artisan profiles against PM Vishwakarma, Pehchan ID, NHDP, India Handmade, ODOP, and SFURTI.',
  },
  {
    icon: Globe,
    title: 'Global Wholesale & Retail',
    text: 'Serving everyday collectors, independent showrooms, and export traders through role-specific workspaces.',
  },
];

const CRAFT_GALLERY = [
  { src: '/images/vermilion-tussar-saree.jpg', title: 'Bhagalpur Tussar Silk', place: 'Bihar' },
  { src: '/images/saffron-wall-platter.jpg', title: 'Jaipur Blue Pottery', place: 'Rajasthan' },
  { src: '/images/kantha-duffle.jpg', title: 'Kantha Embroidery', place: 'West Bengal' },
  { src: '/images/meenakari-brass-bowls.jpg', title: 'Meenakari Brassware', place: 'Uttar Pradesh' },
];

export default function AboutPage({ onGoHome, onGoCategories, onGoSignup }) {
  return (
    <main className="wrap catpage" style={{ maxWidth: 1080 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">About Us</span>
      </nav>

      {/* Split editorial story hero with photo */}
      <section
        className="acct-panel"
        style={{
          padding: 0,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          alignItems: 'stretch',
        }}
      >
        <div style={{ padding: '40px 36px', display: 'grid', gap: 16, alignContent: 'center' }}>
          <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-earth)' }}>
            Our Story
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, lineHeight: 1.15 }}>
            Bringing verified Indian craftsmanship directly to the world.
          </h1>
          <p style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--muted)' }}>
            Karigar bridges global buyers and skilled Indian craft clusters — combining transparent workshop pricing,
            unique Karigar IDs, serialized QR Origin Passports, and a live government scheme eligibility engine in one platform.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
            <button type="button" className="pill-btn solid" onClick={onGoCategories}>
              Explore Crafts
            </button>
            <button type="button" className="pill-btn outline" onClick={onGoSignup}>
              Join as Artisan or Trader
            </button>
          </div>
        </div>
        <div style={{ minHeight: 320 }}>
          <img
            src="/images/royal-tapestry.jpg"
            alt="Handcrafted Indian heritage tapestry"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      </section>

      {/* Stats */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 16,
          marginTop: 24,
        }}
      >
        {STATS.map((s) => (
          <div key={s.label} className="acct-panel" style={{ padding: '22px 24px', display: 'grid', gap: 4 }}>
            <strong style={{ fontSize: 28, fontWeight: 600 }}>{s.value}</strong>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{s.label}</span>
          </div>
        ))}
      </section>

      {/* Pillars */}
      <section style={{ marginTop: 32, display: 'grid', gap: 16 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>What Makes Karigar Different</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="acct-panel" style={{ padding: 22, display: 'grid', gap: 10, alignContent: 'start' }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    border: '1px solid rgba(23,23,22,0.12)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon size={18} />
                </div>
                <h3 style={{ fontSize: 15.5, fontWeight: 600 }}>{item.title}</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--muted)', margin: 0 }}>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Visual Heritage Story */}
      <section style={{ marginTop: 32, display: 'grid', gap: 16 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Craft Clusters Across India</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {CRAFT_GALLERY.map((c) => (
            <article
              key={c.title}
              className="acct-panel"
              style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
              onClick={onGoCategories}
            >
              <img
                src={c.src}
                alt={c.title}
                style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '14px 16px' }}>
                <strong style={{ display: 'block', fontSize: 14 }}>{c.title}</strong>
                <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{c.place}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Values strip */}
      <section
        className="acct-panel"
        style={{
          marginTop: 32,
          marginBottom: 48,
          padding: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <HeartHandshake size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ display: 'block', fontSize: 14, marginBottom: 2 }}>Artisan-First Commerce</strong>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Every decision prioritizes maker visibility, fair payout, and workshop ownership.</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Award size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ display: 'block', fontSize: 14, marginBottom: 2 }}>Heritage Preservation</strong>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Documenting materials, techniques, and GI-tagged traditions for the next generation.</span>
          </div>
        </div>
      </section>
    </main>
  );
}

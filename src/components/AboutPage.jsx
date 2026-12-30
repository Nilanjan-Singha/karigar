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
    <main className="wrap catpage about-page" style={{ maxWidth: 1080 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">About Us</span>
      </nav>

      {/* Split editorial story hero with photo */}
      <section className="acct-panel about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow">Our Story</span>
          <h1 className="about-hero-title">
            Bringing verified Indian craftsmanship directly to the world.
          </h1>
          <p className="about-hero-lead">
            Karigar bridges global buyers and skilled Indian craft clusters — combining transparent workshop pricing,
            unique Karigar IDs, serialized QR Origin Passports, and a live government scheme eligibility engine in one platform.
          </p>
          <div className="about-hero-actions">
            <button type="button" className="pill-btn solid" onClick={onGoCategories}>
              Explore Crafts
            </button>
            <button type="button" className="pill-btn outline" onClick={onGoSignup}>
              Join as Artisan or Trader
            </button>
          </div>
        </div>
        <div className="about-hero-media">
          <img
            src="/images/royal-tapestry.jpg"
            alt="Handcrafted Indian heritage tapestry"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="about-stats-grid">
        {STATS.map((s) => (
          <div key={s.label} className="acct-panel about-stat-card">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      {/* Pillars */}
      <section className="about-section">
        <h2 className="about-section-heading">What Makes Karigar Different</h2>
        <div className="about-pillars-grid">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="acct-panel about-pillar-card">
                <div className="about-pillar-icon">
                  <Icon size={18} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Visual Heritage Story */}
      <section className="about-section">
        <h2 className="about-section-heading">Craft Clusters Across India</h2>
        <div className="about-gallery-grid">
          {CRAFT_GALLERY.map((c) => (
            <article
              key={c.title}
              className="acct-panel about-gallery-card"
              onClick={onGoCategories}
            >
              <img src={c.src} alt={c.title} />
              <div className="about-gallery-body">
                <strong>{c.title}</strong>
                <span>{c.place}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Values strip */}
      <section className="acct-panel about-values-strip">
        <div className="about-value-item">
          <HeartHandshake size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Artisan-First Commerce</strong>
            <span>Every decision prioritizes maker visibility, fair payout, and workshop ownership.</span>
          </div>
        </div>
        <div className="about-value-item">
          <Award size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Heritage Preservation</strong>
            <span>Documenting materials, techniques, and GI-tagged traditions for the next generation.</span>
          </div>
        </div>
      </section>
    </main>
  );
}

import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight, MapPin, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function PassportVerifyPage({ code, onGoHome }) {
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/passports/${encodeURIComponent(code)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Passport not found.');
        return data.passport;
      })
      .then((p) => {
        if (active) setPassport(p);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not verify this passport.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(code)}`;

  return (
    <main className="wrap catpage" style={{ maxWidth: 920 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">Origin Passport</span>
      </nav>

      {loading && (
        <div className="acct-panel" style={{ padding: 36, textAlign: 'center' }}>
          <p>Verifying origin passport <strong>{code}</strong>…</p>
        </div>
      )}

      {!loading && error && (
        <div className="acct-panel" style={{ padding: 36, textAlign: 'center' }}>
          <h2>Passport not found</h2>
          <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>{error}</p>
          <button type="button" className="pill-btn solid" onClick={onGoHome}>
            Back to Marketplace
          </button>
        </div>
      )}

      {!loading && passport && (
        <section
          className="acct-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.2fr) minmax(240px, 0.8fr)',
            gap: 28,
            alignItems: 'start',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <ShieldCheck size={18} color="#1f623d" />
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#1f623d' }}>
                Verified Origin Passport
              </span>
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 6 }}>{passport.product.title}</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 18 }}>
              <MapPin size={14} /> {passport.product.originPlace || passport.artisan.name}, {passport.product.originState}
            </p>

            {passport.product.image && (
              <img
                src={passport.product.image}
                alt={passport.product.title}
                style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 16, marginBottom: 18 }}
              />
            )}

            <p style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 18 }}>
              {passport.product.description || `Handcrafted ${passport.product.craft} piece registered on Karigar.`}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 18 }}>
              {(passport.workshopChecks || []).map((check) => (
                <div
                  key={check}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 12px',
                    border: '1px solid rgba(23,23,22,0.12)',
                    borderRadius: 10,
                    fontSize: 13,
                  }}
                >
                  <CheckCircle2 size={15} color="#1f623d" />
                  <span>{check}</span>
                </div>
              ))}
            </div>
          </div>

          <aside
            style={{
              border: '1px solid rgba(23,23,22,0.12)',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              textAlign: 'center',
            }}
          >
            <QRCodeSVG value={verifyUrl} size={156} includeMargin />
            <div style={{ width: '100%', textAlign: 'left', fontSize: 12.5, display: 'grid', gap: 6 }}>
              <div><strong>Serial Code:</strong> {passport.code}</div>
              <div><strong>Artisan ID:</strong> {passport.artisan.karigarId}</div>
              <div><strong>Artisan:</strong> {passport.artisan.name}</div>
              <div><strong>Craft:</strong> {passport.product.craft}</div>
              <div><strong>Crafted:</strong> {passport.craftedAt}</div>
              <div style={{ wordBreak: 'break-all' }}><strong>Tag Hash:</strong> {passport.qrHash}</div>
              {passport.product.giTag && <div><strong>GI Tag:</strong> Verified</div>}
            </div>
            <button type="button" className="pill-btn outline acct-sm-btn" style={{ width: '100%' }} onClick={() => window.print()}>
              Print Passport Tag
            </button>
          </aside>
        </section>
      )}
    </main>
  );
}

import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { formatPrice } from '../lib/mockData.js';
import { createOrderApi } from '../lib/orderApi.js';

const METHODS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'netbanking', label: 'Netbanking', icon: Landmark },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
];

export default function CheckoutPage({
  cart,
  user,
  currency,
  onClearCart,
  onGoHome,
  onGoLogin,
  onGoOrders,
}) {
  const DEFAULT_ADDR = {
    id: 'addr-jadavpur',
    label: 'Home',
    fullName: user?.name || 'Karigar Buyer',
    phone: '+91 98300 00032',
    line1: 'Jadavpur University Main Road, Jadavpur',
    city: 'Kolkata',
    state: 'West Bengal',
    postalCode: '700032',
    country: 'India',
    isDefault: true,
  };

  const savedAddresses = React.useMemo(() => {
    try {
      const raw = user?.id ? JSON.parse(localStorage.getItem(`karigar_addresses_${user.id}`) || '[]') : [];
      if (Array.isArray(raw) && raw.length > 0) {
        return raw.map((a) => ({
          id: a.id || a.label,
          label: a.label || 'Saved',
          fullName: a.recipient || a.fullName || user?.name || '',
          phone: a.phone || '',
          line1: a.line1 || '',
          city: a.city || '',
          state: a.state || '',
          postalCode: a.postalCode || a.pin || '',
          country: a.country || 'India',
        }));
      }
    } catch {
      // ignore
    }
    return [DEFAULT_ADDR];
  }, [user?.id, user?.name]);

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const applySavedAddress = (a) => {
    setAddress({
      fullName: a.fullName || user?.name || '',
      phone: a.phone || '',
      line1: a.line1 || '',
      city: a.city || '',
      state: a.state || '',
      postalCode: a.postalCode || '',
      country: a.country || 'India',
    });
    setFormError('');
  };
  const [formError, setFormError] = useState('');
  const [rzpOpen, setRzpOpen] = useState(false);
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('demo@okhdfcbank');
  const [cardNum, setCardNum] = useState('4242 •••• •••• 4242');
  const [cardExp, setCardExp] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('424');
  const [bank, setBank] = useState('HDFC Bank');
  const [payState, setPayState] = useState('idle'); // idle | processing | success | error
  const [payError, setPayError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const subtotalInr = cart.reduce((sum, item) => sum + Number(item.priceInr || 0) * Number(item.qty || 1), 0);

  const handleProceedToPay = (e) => {
    e.preventDefault();
    setFormError('');
    if (!user) {
      onGoLogin();
      return;
    }
    if (!cart.length) {
      setFormError('Your cart is empty.');
      return;
    }
    if (!address.fullName.trim() || !address.line1.trim() || !address.city.trim() || !address.postalCode.trim()) {
      setFormError('Please fill in recipient name, address line, city, and postal code.');
      return;
    }
    setPayState('idle');
    setPayError('');
    setRzpOpen(true);
  };

  const handleConfirmMockPayment = async () => {
    setPayState('processing');
    setPayError('');
    await new Promise((r) => setTimeout(r, 1400));
    try {
      const paymentId = 'pay_KRG' + Math.random().toString(16).slice(2, 12).toUpperCase();
      const order = await createOrderApi({
        items: cart,
        currency,
        shippingAddress: { ...address, paymentMethod: method },
        paymentId,
      });
      setCompletedOrder(order);
      setPayState('success');
      onClearCart();
    } catch (err) {
      setPayError(err.message || 'Could not record order in database.');
      setPayState('error');
    }
  };

  if (completedOrder && !rzpOpen) {
    return (
      <main className="wrap catpage" style={{ maxWidth: 680 }}>
        <div className="acct-panel" style={{ padding: 36, textAlign: 'center', display: 'grid', gap: 14, justifyItems: 'center' }}>
          <CheckCircle2 size={44} color="#1f623d" />
          <h1 style={{ fontSize: 26, fontWeight: 600 }}>Order Confirmed</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>
            Order <strong>{completedOrder.id}</strong> is saved to your Karigar account.
          </p>
          <div style={{ width: '100%', textAlign: 'left', border: '1px solid rgba(23,23,22,0.12)', borderRadius: 12, padding: 16, fontSize: 13, display: 'grid', gap: 6 }}>
            <div><strong>Payment Ref:</strong> {completedOrder.trackingCode}</div>
            <div><strong>Total Paid:</strong> {formatPrice(completedOrder.totalInr, currency)}</div>
            <div><strong>Status:</strong> {completedOrder.status}</div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <button type="button" className="pill-btn solid" onClick={onGoOrders}>
              View My Orders
            </button>
            <button type="button" className="pill-btn outline" onClick={onGoHome}>
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap catpage" style={{ maxWidth: 1080 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">Checkout</span>
      </nav>

      {!user && (
        <div className="acct-panel" style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong>Sign in to complete your order</strong>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Orders are saved directly to your Karigar account.</div>
          </div>
          <button type="button" className="pill-btn solid acct-sm-btn" onClick={onGoLogin}>
            Log in / Sign up
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(300px, 0.8fr)', gap: 24, alignItems: 'start' }}>
        <form className="acct-panel" onSubmit={handleProceedToPay} style={{ display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Shipping Details</h2>
          {savedAddresses.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Saved Addresses — click to autofill
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {savedAddresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => applySavedAddress(a)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: '1px solid rgba(23,23,22,0.16)',
                      background: address.postalCode === a.postalCode && address.line1 === a.line1 ? 'rgba(23,23,22,0.06)' : 'transparent',
                      cursor: 'pointer',
                      fontSize: 12.5,
                      color: 'var(--fg)',
                      lineHeight: 1.4,
                    }}
                  >
                    <strong style={{ display: 'block' }}>{a.label} · {a.city} {a.postalCode}</strong>
                    <span style={{ color: 'var(--muted)' }}>{a.line1}, {a.state}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {formError && (
            <div style={{ padding: '10px 12px', borderRadius: 10, background: '#fdecec', color: '#8f2323', fontSize: 13 }}>
              {formError}
            </div>
          )}
          <div className="acct-form-grid">
            <label className="auth-field">
              <span className="auth-label">Full Name</span>
              <input className="auth-input" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required />
            </label>
            <label className="auth-field">
              <span className="auth-label">Phone Number</span>
              <input className="auth-input" placeholder="+91 98765 43210" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            </label>
          </div>
          <label className="auth-field">
            <span className="auth-label">Street Address</span>
            <input className="auth-input" placeholder="House / Flat, Street, Landmark" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} required />
          </label>
          <div className="acct-form-grid">
            <label className="auth-field">
              <span className="auth-label">City</span>
              <input className="auth-input" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
            </label>
            <label className="auth-field">
              <span className="auth-label">State</span>
              <input className="auth-input" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            </label>
            <label className="auth-field">
              <span className="auth-label">Postal Code</span>
              <input className="auth-input" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required />
            </label>
            <label className="auth-field">
              <span className="auth-label">Country</span>
              <input className="auth-input" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
            </label>
          </div>
          <button type="submit" className="pill-btn solid" disabled={!cart.length} style={{ marginTop: 6 }}>
            <Lock size={14} /> Pay {formatPrice(subtotalInr, currency)} (Mock Razorpay)
          </button>
        </form>

        <aside className="acct-panel" style={{ display: 'grid', gap: 14 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Order Summary ({cart.length})</h2>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Your cart is empty.</p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {cart.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <img src={item.image} alt={item.title} style={{ width: 54, height: 54, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 13 }}>{item.title}</strong>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>Qty {item.qty}</span>
                  </div>
                  <strong style={{ fontSize: 13 }}>{formatPrice(Number(item.priceInr || 0) * Number(item.qty || 1), currency)}</strong>
                </div>
              ))}
            </div>
          )}
          <div style={{ borderTop: '1px solid rgba(23,23,22,0.1)', paddingTop: 12, display: 'grid', gap: 6, fontSize: 13.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>Subtotal</span>
              <span>{formatPrice(subtotalInr, currency)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>Insured Shipping</span>
              <span style={{ color: '#1f623d', fontWeight: 500 }}>Free</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 600, marginTop: 4 }}>
              <span>Total</span>
              <span>{formatPrice(subtotalInr, currency)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
            <ShieldCheck size={14} color="#1f623d" /> Simulated Razorpay test mode — no real money charged.
          </div>
        </aside>
      </div>

      {rzpOpen && (
        <div className="modal-center-backdrop" role="dialog" aria-modal="true" onClick={() => setRzpOpen(false)}>
          <div
            className="modal-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 420,
              background: '#ffffff',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: '0 24px 64px rgba(0,0,0,0.28)',
            }}
          >
            {/* Razorpay-style top header */}
            <div style={{ background: '#172337', color: '#ffffff', padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: '#9c5332', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 16 }}>
                  K
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>Karigar Marketplace</div>
                  <div style={{ fontSize: 12, opacity: 0.78 }}>Test Mode · {formatPrice(subtotalInr, currency)}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRzpOpen(false);
                }}
                style={{ border: 0, background: 'transparent', color: '#ffffff', cursor: 'pointer', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            {payState === 'success' ? (
              <div style={{ padding: 30, textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
                <CheckCircle2 size={46} color="#1f623d" />
                <h3 style={{ fontSize: 20, fontWeight: 600 }}>Payment Successful</h3>
                <p style={{ fontSize: 13, color: '#5b5b57' }}>
                  Order <strong>{completedOrder?.id}</strong> · Ref <strong>{completedOrder?.trackingCode}</strong>
                </p>
                <button
                  type="button"
                  className="pill-btn solid"
                  style={{ width: '100%', marginTop: 6 }}
                  onClick={() => {
                    setRzpOpen(false);
                    onGoOrders();
                  }}
                >
                  View Order in Account
                </button>
              </div>
            ) : (
              <div style={{ padding: 20, display: 'grid', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        style={{
                          padding: '10px 6px',
                          borderRadius: 10,
                          border: active ? '1.5px solid #2b6cb0' : '1px solid #deded9',
                          background: active ? '#f0f6fc' : '#ffffff',
                          color: '#171716',
                          fontSize: 11.5,
                          fontWeight: 500,
                          display: 'grid',
                          justifyItems: 'center',
                          gap: 4,
                          cursor: 'pointer',
                        }}
                      >
                        <Icon size={16} />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {method === 'upi' && (
                  <label className="auth-field">
                    <span className="auth-label">UPI ID</span>
                    <input className="auth-input" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                  </label>
                )}

                {method === 'card' && (
                  <div style={{ display: 'grid', gap: 10 }}>
                    <label className="auth-field">
                      <span className="auth-label">Card Number (Test)</span>
                      <input className="auth-input" value={cardNum} onChange={(e) => setCardNum(e.target.value)} />
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <label className="auth-field">
                        <span className="auth-label">Expiry</span>
                        <input className="auth-input" value={cardExp} onChange={(e) => setCardExp(e.target.value)} />
                      </label>
                      <label className="auth-field">
                        <span className="auth-label">CVV</span>
                        <input className="auth-input" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} />
                      </label>
                    </div>
                  </div>
                )}

                {method === 'netbanking' && (
                  <label className="auth-field">
                    <span className="auth-label">Select Bank</span>
                    <select className="auth-input" value={bank} onChange={(e) => setBank(e.target.value)}>
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                    </select>
                  </label>
                )}

                {method === 'wallet' && (
                  <div style={{ fontSize: 13, color: '#5b5b57', padding: '10px 12px', border: '1px solid #e5e5e2', borderRadius: 10 }}>
                    Pay securely with mock wallet balance (Paytm / PhonePe / Amazon Pay).
                  </div>
                )}

                {payError && (
                  <div style={{ fontSize: 12.5, color: '#8f2323', background: '#fdecec', padding: '8px 10px', borderRadius: 8 }}>
                    {payError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={payState === 'processing'}
                  onClick={handleConfirmMockPayment}
                  style={{
                    height: 46,
                    border: 0,
                    borderRadius: 10,
                    background: '#1c7ed6',
                    color: '#ffffff',
                    fontSize: 14.5,
                    fontWeight: 600,
                    cursor: payState === 'processing' ? 'wait' : 'pointer',
                  }}
                >
                  {payState === 'processing' ? 'Processing payment…' : `Pay ${formatPrice(subtotalInr, currency)}`}
                </button>

                <div style={{ textAlign: 'center', fontSize: 11, color: '#7a7a75', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
                  <Lock size={12} /> Secured by Razorpay (Mock Test Checkout)
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

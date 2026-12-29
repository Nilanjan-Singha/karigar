import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Mail,
  MessageSquare,
  Phone,
  ShieldAlert,
} from 'lucide-react';

const STORAGE_KEY = 'karigar_support_tickets';

const ISSUE_TYPES = [
  'QR / Authenticity Mismatch',
  'Damaged or Wrong Item',
  'Delayed Shipment',
  'Payment or Refund Issue',
  'Artisan / Listing Issue',
  'Other',
];

const FAQS = [
  {
    q: 'How do I verify a product QR Origin Passport?',
    a: 'Scan the printed tag attached to the item or open /verify/<serial-code>. Cross-check the material, craft, and artisan ID against the physical piece.',
  },
  {
    q: 'What if a QR tag looks tampered or mismatched?',
    a: 'Switch to the "Report an Issue" tab above, select "QR / Authenticity Mismatch", enter the serial code and order ID, and our verification desk will investigate.',
  },
  {
    q: 'How long does worldwide shipping take?',
    a: 'Domestic Indian orders dispatch within 3–5 business days. Insured international shipments typically arrive in 7–14 business days.',
  },
  {
    q: 'How do artisans join and check government schemes?',
    a: 'Sign up at /signup with the Artisan role. You automatically receive a unique Karigar ID and access to the 6-scheme eligibility checker inside your dashboard.',
  },
];

function loadTickets() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function ContactPage({ user, onGoHome }) {
  const [mode, setMode] = useState('message'); // 'message' | 'issue'
  const [tickets, setTickets] = useState(loadTickets);
  const [openFaq, setOpenFaq] = useState(0);
  const [submittedRef, setSubmittedRef] = useState('');

  const [msgForm, setMsgForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    topic: 'General Enquiry',
    message: '',
  });

  const [issueForm, setIssueForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    issueType: ISSUE_TYPES[0],
    orderOrSerial: '',
    urgency: 'normal',
    description: '',
  });

  const saveTicket = (ticket) => {
    const next = [ticket, ...tickets];
    setTickets(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSubmittedRef(ticket.id);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgForm.message.trim()) return;
    saveTicket({
      id: 'MSG-' + Math.floor(1000 + Math.random() * 8999),
      kind: 'Message',
      subject: msgForm.topic,
      ref: '',
      status: 'Open',
      urgency: 'normal',
      details: msgForm.message.trim(),
      createdAt: new Date().toLocaleDateString(),
    });
    setMsgForm((p) => ({ ...p, message: '' }));
  };

  const handleReportIssue = (e) => {
    e.preventDefault();
    if (!issueForm.description.trim()) return;
    saveTicket({
      id: 'TKT-' + Math.floor(100000 + Math.random() * 899999),
      kind: 'Issue Report',
      subject: issueForm.issueType,
      ref: issueForm.orderOrSerial.trim(),
      status: 'Under Review',
      urgency: issueForm.urgency,
      details: issueForm.description.trim(),
      createdAt: new Date().toLocaleDateString(),
    });
    setIssueForm((p) => ({ ...p, orderOrSerial: '', description: '' }));
  };

  return (
    <main className="wrap catpage" style={{ maxWidth: 1080 }}>
      <nav className="catpage-crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onGoHome}>Home</button>
        <ChevronRight size={13} />
        <span className="crumb-active">Contact & Support</span>
      </nav>

      {/* Customer Service Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div className="acct-panel" style={{ padding: 20, display: 'grid', gap: 6 }}>
          <Mail size={18} />
          <strong style={{ fontSize: 14 }}>Email Support</strong>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>support@karigar.local</span>
        </div>
        <div className="acct-panel" style={{ padding: 20, display: 'grid', gap: 6 }}>
          <Phone size={18} />
          <strong style={{ fontSize: 14 }}>Customer Care</strong>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>+91 9XXXX XXX25</span>
        </div>
        <div className="acct-panel" style={{ padding: 20, display: 'grid', gap: 6 }}>
          <Clock size={18} />
          <strong style={{ fontSize: 14 }}>Support Hours</strong>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Mon – Sat · 9 AM – 7 PM IST</span>
        </div>
        <div className="acct-panel" style={{ padding: 20, display: 'grid', gap: 6 }}>
          <Globe size={18} />
          <strong style={{ fontSize: 14 }}>Export & Wholesale Desk</strong>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>trade@karigar.local</span>
        </div>
      </section>

      {/* Message / Report Issue Form */}
      <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(280px, 0.75fr)', gap: 24, marginTop: 28, alignItems: 'start' }}>
        <div className="acct-panel" style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`pill-btn acct-sm-btn ${mode === 'message' ? 'solid' : 'outline'}`}
              onClick={() => {
                setMode('message');
                setSubmittedRef('');
              }}
            >
              <MessageSquare size={14} /> Send a Message
            </button>
            <button
              type="button"
              className={`pill-btn acct-sm-btn ${mode === 'issue' ? 'solid' : 'outline'}`}
              onClick={() => {
                setMode('issue');
                setSubmittedRef('');
              }}
            >
              <ShieldAlert size={14} /> Report an Issue
            </button>
          </div>

          {submittedRef && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 14px',
                borderRadius: 12,
                background: '#e4f3ea',
                color: '#1f623d',
                fontSize: 13,
              }}
            >
              <CheckCircle2 size={16} />
              <span>
                Submitted! Reference ID: <strong>{submittedRef}</strong>. Our support team will follow up shortly.
              </span>
            </div>
          )}

          {mode === 'message' ? (
            <form onSubmit={handleSendMessage} style={{ display: 'grid', gap: 14 }}>
              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Your Name</span>
                  <input className="auth-input" value={msgForm.name} onChange={(e) => setMsgForm({ ...msgForm, name: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Email Address</span>
                  <input type="email" className="auth-input" value={msgForm.email} onChange={(e) => setMsgForm({ ...msgForm, email: e.target.value })} required />
                </label>
              </div>
              <label className="auth-field">
                <span className="auth-label">Topic</span>
                <select className="auth-input" value={msgForm.topic} onChange={(e) => setMsgForm({ ...msgForm, topic: e.target.value })}>
                  <option>General Enquiry</option>
                  <option>Order & Shipping Help</option>
                  <option>Bulk / Wholesale Order</option>
                  <option>Artisan Onboarding & Schemes</option>
                </select>
              </label>
              <label className="auth-field">
                <span className="auth-label">Message</span>
                <textarea
                  className="acct-textarea"
                  rows="4"
                  placeholder="How can we help?"
                  value={msgForm.message}
                  onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                  required
                />
              </label>
              <div>
                <button type="submit" className="pill-btn solid">Send Message</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleReportIssue} style={{ display: 'grid', gap: 14 }}>
              <div className="acct-form-grid">
                <label className="auth-field">
                  <span className="auth-label">Your Name</span>
                  <input className="auth-input" value={issueForm.name} onChange={(e) => setIssueForm({ ...issueForm, name: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Email Address</span>
                  <input type="email" className="auth-input" value={issueForm.email} onChange={(e) => setIssueForm({ ...issueForm, email: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span className="auth-label">Issue Type</span>
                  <select className="auth-input" value={issueForm.issueType} onChange={(e) => setIssueForm({ ...issueForm, issueType: e.target.value })}>
                    {ISSUE_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="auth-field">
                  <span className="auth-label">Order ID or QR Serial Code</span>
                  <input
                    className="auth-input"
                    placeholder="e.g. ORD-401 or KR-0050-0001"
                    value={issueForm.orderOrSerial}
                    onChange={(e) => setIssueForm({ ...issueForm, orderOrSerial: e.target.value })}
                  />
                </label>
              </div>
              <label className="auth-field">
                <span className="auth-label">Priority</span>
                <select className="auth-input" value={issueForm.urgency} onChange={(e) => setIssueForm({ ...issueForm, urgency: e.target.value })}>
                  <option value="normal">Normal (24–48 hrs)</option>
                  <option value="high">High (Damaged item / Authenticity concern)</option>
                </select>
              </label>
              <label className="auth-field">
                <span className="auth-label">Describe the Issue</span>
                <textarea
                  className="acct-textarea"
                  rows="4"
                  placeholder="Share details of what happened so we can resolve it quickly…"
                  value={issueForm.description}
                  onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                  required
                />
              </label>
              <div>
                <button type="submit" className="pill-btn solid">
                  <AlertTriangle size={14} /> Submit Issue Report
                </button>
              </div>
            </form>
          )}
        </div>

        {/* FAQs */}
        <aside className="acct-panel" style={{ display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Quick FAQs</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    border: '1px solid rgba(23,23,22,0.1)',
                    borderRadius: 12,
                    padding: '12px 14px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    style={{
                      width: '100%',
                      border: 0,
                      background: 'transparent',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      textAlign: 'left',
                      fontSize: 13.5,
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: 0,
                      color: 'var(--fg)',
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={15} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s', flexShrink: 0 }} />
                  </button>
                  {open && (
                    <p style={{ margin: '8px 0 0', fontSize: 12.5, lineHeight: 1.55, color: 'var(--muted)' }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </section>

      {/* Recent Tickets */}
      {tickets.length > 0 && (
        <section className="acct-panel" style={{ marginTop: 28, marginBottom: 48, display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Your Submitted Requests ({tickets.length})</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {tickets.slice(0, 6).map((t) => (
              <div
                key={t.id}
                style={{
                  border: '1px solid rgba(23,23,22,0.1)',
                  borderRadius: 12,
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 13.5 }}>{t.id} · {t.subject}</strong>
                  <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                    {t.kind}{t.ref ? ` · Ref: ${t.ref}` : ''} · {t.createdAt}
                  </span>
                  <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--body)' }}>{t.details}</p>
                </div>
                <span
                  className="seller-status-pill"
                  style={{
                    position: 'static',
                    background: t.urgency === 'high' ? '#fdecec' : '#fbf1df',
                    color: t.urgency === 'high' ? '#8f2323' : '#8a5a10',
                  }}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

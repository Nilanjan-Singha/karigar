<div align="center">
  <img src="public/karigar-logo.png" alt="Karigar Logo" width="220" />
  <h1>Karigar</h1>
  <p><strong>Verified Indian Handicraft & Artisan Marketplace</strong></p>
  <p>
    Built for <strong>The CodeSolstice</strong> · <strong>Netaji Subhas University of Technology (NSUT), Delhi</strong> · Team <strong>SKYDIVE</strong>
  </p>
  <p>
    <strong>Live Website:</strong> <a href="https://karigar-m4dx.onrender.com/" target="_blank">https://karigar-m4dx.onrender.com/</a> &nbsp;|&nbsp;
    <strong>Pitch Deck (PPT):</strong> <a href="karigar-final/karigar-final.pdf">karigar-final/karigar-final.pdf</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/React-18-171716?style=flat-square&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Vite-5-171716?style=flat-square&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Express-5-171716?style=flat-square&logo=express" alt="Express" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Auth-1f623d?style=flat-square&logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/Deploy-Render-9c5332?style=flat-square" alt="Render" />
  </p>
</div>

---

## Our Story

India is home to millions of skilled artisans whose crafts carry centuries of heritage — from **Jaipur Blue Pottery** and **Bhagalpur Tussar Silk** to **Kantha embroidery** and **Moradabad brassware**. Yet two major gaps persist:

1. **Trust & Provenance:** Global buyers struggle to distinguish authentic handmade crafts from factory imitations.
2. **Fair Access & Welfare:** Artisans lose margins to middlemen and often miss government schemes they qualify for due to fragmented eligibility rules.

**Karigar** brings **buyers, artisans, and wholesale traders** onto one transparent marketplace — pairing direct workshop pricing with **unique Karigar IDs**, **serialized QR Origin Passports**, and a **live 6-scheme eligibility engine**.

---

## Preview Carousel

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-homepage.png" width="380" alt="Karigar Homepage" /><br /><sub><b>Homepage (<code>/</code>)</b></sub></td>
    <td align="center"><img src="docs/screenshots/02-categories.png" width="380" alt="Categories Page" /><br /><sub><b>Categories (<code>/categories</code>)</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/06-verify-passport.png" width="380" alt="QR Origin Passport Verification" /><br /><sub><b>QR Origin Passport (<code>/verify/:code</code>)</b></sub></td>
    <td align="center"><img src="docs/screenshots/07-artisan-dashboard.png" width="380" alt="Artisan Dashboard Overview" /><br /><sub><b>Artisan Dashboard (<code>/me</code>)</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/08-schemes-hub.png" width="380" alt="Government Schemes Eligibility Hub" /><br /><sub><b>6-Scheme Eligibility Hub</b></sub></td>
    <td align="center"><img src="docs/screenshots/03-about.png" width="380" alt="About Us Page" /><br /><sub><b>About Us (<code>/about</code>)</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-contact.png" width="380" alt="Contact & Support Page" /><br /><sub><b>Contact & Support (<code>/contact</code>)</b></sub></td>
    <td align="center"><img src="docs/screenshots/05-login.png" width="380" alt="Login Page with Demo Fill" /><br /><sub><b>Login & Demo Accounts (<code>/login</code>)</b></sub></td>
  </tr>
</table>

<p align="center">
  <img src="public/images/schemes/pm-vishwakarma.png" height="58" alt="PM Vishwakarma" />&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="public/images/schemes/indian-handicrafts.png" height="54" alt="Indian Handicrafts" />&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="public/images/schemes/india-handmade.jpg" height="54" alt="India Handmade" />
</p>

---

## Key Features

### For Buyers
- Live **Supabase-backed catalog** across 8 categories & 55+ craft pieces (`INR` & `USD` currency switcher)
- Filterable **Categories** page (`/categories`, `/categories/:slug`, `/categories/:slug/:id`) with collapsible sidebar
- **Dribbble-style slide-up Product Detail modal** with 4-point checks, **live scannable QR Origin Passport**, and interactive **Reviews**
- **Top Artisans** spotlight & public **Artisan Profile pages** (`/artisans/:slug`)
- **Floating Cart panel** + **`/checkout`** page with saved-address autofill & **Razorpay-style mock payment modal**
- **Profile dashboard** (`/me`) with inline edit-icon flow, profile photo upload, saved addresses, and live order history
- **About Us** (`/about`) and **Contact & Support** (`/contact`) with an **Issue Reporting** flow

### For Artisans (Maker Workspace)
- Automatic **unique Karigar ID** (`KAR-XXXXXX`) on signup
- **Create / Edit / Delete listings** (`/create`) synced straight to Supabase
- Automatic **serialized QR Origin Passport & SHA-256 hash** generation on every new listing + printable tag modal
- Public verification endpoint at **`/verify/:code`**
- Live **incoming Buyer Orders** with rounded **Order Details modal** (shipping address, payment ref, contents) and 6-stage fulfillment pipeline
- Live **incoming Wholesale RFQs** from Traders
- **6-Scheme Eligibility Engine** evaluating **PM Vishwakarma, Pehchan Artisan ID, NHDP, India Handmade & GeM, GI Tag & ODOP, and SFURTI** with pass/fail checklists, failure reasons, and actionable next steps

### For Traders (Wholesale Workspace)
- **Sourcing Catalog** with `-15%` wholesale pricing, MOQ, and GI-tag filter
- **View Artisan** modal listing all lots by that maker + **Message Artisan** button
- Live **Bulk RFQs** synced to Supabase with 6-stage tracking (`RFQ Sent → Quoted → Sampling → PO Issued → In Transit → Received`)
- **Cluster Alerts** and **Spend Analytics**

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend (React 18 + Vite)"]
    UI["Marketplace, /categories, /about, /contact"]
    DASH["UnifiedDashboard (Artisan & Trader)"]
    VERIFY["/verify/:code (QR Passport)"]
    CHECKOUT["/checkout (Mock Razorpay)"]
  end

  subgraph Server["Backend (Express 5 Layered API)"]
    ROUTES["Routes (/api/auth, /products, /passports, /orders, /rfqs)"]
    CTRL["Controllers"]
    SVC["Services (crypto, hashing, business logic)"]
    MW["Auth & Role Middleware"]
  end

  subgraph DB["Supabase (PostgreSQL + Auth + RLS)"]
    AUTH["Supabase Auth"]
    TABLES["profiles, categories, products, product_items, orders, order_items, rfqs, schemes"]
  end

  Client -->|REST / HttpOnly Cookie + Bearer JWT| ROUTES
  ROUTES --> MW --> CTRL --> SVC --> DB
  Server -->|Production single-service| Client
```

---

## Folder Structure

```text
karigar/
├── api/
│   ├── config/supabase.js          # Supabase client + auto .env.local loader
│   ├── controllers/                # HTTP handlers (auth, product, passport, order, rfq)
│   ├── lib/schemas.js              # Shared enums & draft validators
│   ├── middleware/auth.middleware.js
│   ├── routes/                     # Express Routers
│   ├── services/                   # Business logic & SHA-256 passport hashing
│   └── index.js                    # Express 5 entry + single-service dist/ fallback
├── karigar-final/
│   └── karigar-final.pdf           # Team SKYDIVE pitch presentation (PPT)
├── public/
│   ├── karigar-logo.png
│   └── images/                     # Craft photography & government scheme logos
├── src/
│   ├── components/                 # Pages, modals, UnifiedDashboard, CheckoutPage, etc.
│   ├── lib/                        # API clients (authApi, catalogApi, productApi, orderApi, rfqApi, schemesData)
│   ├── App.jsx                     # History API routing & app shell
│   └── styles.css                  # Design tokens & full mobile/tablet responsiveness
├── supabase/
│   ├── schema.sql                  # Full PostgreSQL schema + baseline RLS
│   ├── seed.sql                    # 8 categories, 32 product types, 55 products, 6 schemes
│   ├── admin_and_backfill.sql      # Backfills 55 serialized QR passports
│   ├── rls_passports.sql           # Artisan product_items & public profile policies
│   ├── rls_orders.sql              # Buyer/Seller order policies
│   └── rls_rfqs.sql                # Trader/Artisan RFQ policies
├── vercel.json                     # SPA fallback rewrite config
├── .env.example                    # Environment variable template
└── CONTRIBUTING.md                 # Team roles & AI usage disclosure
```

---

## Local Setup

### 1. Clone & install
```bash
git clone https://github.com/Nilanjan-Singha/karigar.git
cd karigar
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your Supabase keys:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

### 3. Set up Supabase database
Run the SQL files in your Supabase **SQL Editor** in order:
1. `supabase/schema.sql`
2. `supabase/seed.sql`
3. `supabase/admin_and_backfill.sql`
4. `supabase/rls_passports.sql`
5. `supabase/rls_orders.sql`
6. `supabase/rls_rfqs.sql`

### 4. Run locally
```bash
npm run dev   # Frontend → http://localhost:5173
npm run api   # Express API → http://localhost:5000 (proxied at /api)
```

### 5. Deploy on Render (Single Web Service)
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

---

## Demo Accounts

Available with one-click **Fill** buttons on `/login`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Artisan** (`KAR-FE537B`) | `karigar.studio@gmail.com` | `Karigar@123` |
| **Trader** | `karigar.trader@gmail.com` | `Karigar@123` |

---

## Team Members

Built for **The CodeSolstice — Netaji Subhas University of Technology (NSUT), Delhi**.

| Member | Focus Area |
| :--- | :--- |
| **Nilanjan Singha** | Backend & Full-Stack Lead |
| **Rajat Kuldeep** | UI/UX & Frontend Design |
| **Shivani Rana** | Product Design, Pitch Deck, Demo Video & Coordination |
| **Amrendra Sharma** | Unavailable during sprint |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution breakdown and AI usage disclosure.

---

## License

Built for **The CodeSolstice** hackathon at NSUT Delhi.

# Contribution & AI Usage Note

Built during **The CodeSolstice** — **Netaji Subhas University of Technology (NSUT), Delhi** (4-day development sprint).

## Team Roles & Contributions

| Member | Role | Key Contributions |
| :--- | :--- | :--- |
| **Nilanjan Singha** | Backend & Full-Stack Lead | Built the layered Express 5 API (`routes / controllers / services / middleware`), Supabase PostgreSQL schema & RLS policies, Supabase Auth integration, QR Origin Passport & SHA-256 batch tagging system, Orders & Checkout API, Trader ↔ Artisan RFQ pipeline, Render single-service deployment, and GitHub maintenance. |
| **Rajat Kuldeep** | UI/UX & Frontend Design | Helped design and refine the marketplace visual identity, typography (`Inter`), alabaster gallery palette, responsive layouts, product/category browsing views, and frontend polish. |
| **Shivani Rana** | Product Design & Presentation | Led product design direction, pitch deck (PPT), 3–5 minute demo video & walkthrough, finishing touches, and overall team coordination. |
| **Amrendra Sharma** | Team Member | Unavailable during the sprint window. |

## AI Tools Disclosure

- **Tool Used:** **Google Antigravity** (AI coding assistant)
- **Estimated Extent:** **~35%** of development workflow
- **How It Was Used:**
  - Accelerating repetitive boilerplate and reusable component scaffolding during the 4-day sprint
  - Assisting with SQL schema drafts, Row Level Security policy templates, and Express router/controller/service wiring
  - Debugging deployment issues (Express 5 `path-to-regexp` SPA fallback, Render `NODE_ENV=production` dev dependency install)
  - Drafting responsive CSS rules and documentation structure
- **Human Ownership:** All product decisions, visual direction, feature prioritization, Supabase configuration, live testing, demo credentials, deployment, presentation, and final code reviews were driven and verified by the team.

## Local Contribution Workflow

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature
   ```
2. Install dependencies and run locally:
   ```bash
   npm install
   npm run dev   # Frontend on http://localhost:5173
   npm run api   # Express API on http://localhost:5000
   ```
3. Verify the production build passes with zero errors:
   ```bash
   npm run build
   ```
4. Open a pull request against `main` with a clear summary of changes.

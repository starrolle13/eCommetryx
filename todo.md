# eCommetryx TODO

## Phase 1: Project Setup
- [x] Configure global theme (green-forward, dark, premium typography)
- [x] Set up global CSS variables and fonts
- [x] Install required dependencies (recharts already included)

## Phase 2: Database Schema
- [x] Users table (already exists)
- [x] WalmartConnection table
- [x] WalmartTokenCache table
- [x] Orders table
- [x] Expenses table
- [x] ExpenseCategory table
- [x] ReportSnapshot table
- [x] ImportJob table
- [x] Seed demo data for dashboard

## Phase 3: Public Marketing Website
- [x] Home page (hero, features overview, CTA)
- [x] Features page (detailed feature breakdown)
- [x] Pricing page (4 tiers: Starter, Growth, Scale, Enterprise)
- [x] About/Use Cases page
- [x] Contact page
- [x] Login page
- [x] Signup page
- [x] Shared navigation header
- [x] Shared footer

## Phase 4: Authentication & App Shell
- [x] Manus OAuth login
- [x] Protected route logic
- [x] App sidebar navigation
- [x] AppLayout component with user profile

## Phase 5: Premium Analytics Dashboard
- [x] KPI cards (Revenue, Shipping, Expenses, Net Profit) with trend indicators
- [x] Date range filter (7d, 30d, 90d, 1yr)
- [x] Revenue Trend area/line chart (daily/weekly/monthly toggle)
- [x] Profit vs Expenses dual-line/stacked area chart
- [x] Expense Breakdown donut chart
- [x] Category Spend Trends stacked bar chart
- [x] Order Volume bar chart
- [x] Smooth transitions and hover tooltips
- [x] Responsive layout

## Phase 6: Walmart Integration
- [x] Walmart Connection page (/app/walmart)
- [x] Server-side token service (Client ID + Secret → access token)
- [x] Token expiration awareness and regeneration
- [x] Order import pipeline (fetch + store in DB)
- [x] Walmart API routes (tRPC procedures)

## Phase 7: App Pages
- [x] Orders page (/app/orders) with table, filters
- [x] Expenses page (/app/expenses) with CSV import, manual edit, category filter
- [x] Reports page (/app/reports) with period filters
- [x] Exports page (/app/exports) with CSV download
- [x] Settings page (/app/settings) with demo data, import history

## Phase 8: UI Polish & Logo
- [x] Generate eCommetryx logo (stylized E with arrow, dark bg)
- [x] Logo integrated in sidebar and public nav
- [x] Final responsive polish
- [x] Empty state handling

## Phase 9: Docs & GitHub
- [x] README.md with setup, env vars, Cloudflare deployment notes
- [x] CLOUDFLARE.md with Walmart secret key instructions
- [x] Write vitest tests (20 tests, all passing)
- [ ] Push to private GitHub repo "ecomatrix"

## Phase 10: Delivery
- [ ] Final checkpoint
- [ ] Deliver result with Cloudflare secret key instructions


## Phase 11: Auth & Branding Fixes
- [x] Remove all Manus branding from UI (buttons, footer, metadata, copy)
- [x] Implement email/password auth with session persistence
- [x] Fix protected routes and redirect flows
- [x] Seed demo data for dashboard preview
- [x] Test full auth flow (signup → login → dashboard access)
- [x] Update README with auth setup instructions
- [ ] Push to GitHub with all fixes

# eCommetryx

**Premium eCommerce Profitability Dashboard for Walmart Sellers**

eCommetryx is a full-stack SaaS analytics platform that connects to the Walmart Seller API, imports orders, tracks expenses, and delivers a premium analytics dashboard — comparable in quality to Stripe or Shopify analytics.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Tailwind CSS 4, Recharts, shadcn/ui |
| Backend | Express 4, tRPC 11, Drizzle ORM |
| Database | MySQL / TiDB |
| Auth | Manus OAuth 2.0 |
| Runtime | Node.js 22, TypeScript |
| Testing | Vitest |

---

## Features

### Dashboard
- **KPI Cards** — Total Revenue, Customer Shipping, Total Expenses, Net Profit with % change indicators
- **Revenue Trend Chart** — Area chart with daily/weekly/monthly grouping
- **Profit vs Expenses Chart** — Dual-line chart showing revenue, expenses, and net profit over time
- **Expense Breakdown** — Donut chart categorized by Advertising, Shipping, Software, etc.
- **Category Spend Trends** — Stacked bar chart showing category contributions over time
- **Order Volume Chart** — Bar chart showing order counts over time
- **Date Filters** — 7 days, 30 days, 90 days, 1 year, with smooth chart transitions

### Walmart Integration
- Secure OAuth 2.0 token exchange with the Walmart Marketplace API
- Encrypted credential storage (XOR + JWT_SECRET; upgrade to AES-256-GCM for production)
- Order sync with configurable lookback period (1–365 days)
- Token caching to minimize API calls

### Expenses
- Manual expense entry with category assignment
- CSV bulk import (format: `description, amount, date, category, vendor`)
- Full expense history with search and category filtering

### Reports & Exports
- P&L summary reports for any date range
- CSV export for orders, expenses, and summary

### Public Marketing Site
- Home, Features, Pricing, About, Contact pages
- Premium dark-themed design with Space Grotesk + Inter typography

---

## Project Structure

```
client/src/
  pages/
    Home.tsx          ← Landing page
    Features.tsx      ← Features page
    Pricing.tsx       ← Pricing page
    About.tsx         ← About/use cases
    Contact.tsx       ← Contact page
    Login.tsx         ← Sign in page
    Signup.tsx        ← Sign up page
    app/
      Dashboard.tsx   ← Main analytics dashboard
      Walmart.tsx     ← Walmart connection & sync
      Orders.tsx      ← Order history table
      Expenses.tsx    ← Expense management
      Reports.tsx     ← P&L reports
      Exports.tsx     ← CSV export
      Settings.tsx    ← Account & data settings
  components/
    AppLayout.tsx     ← Authenticated sidebar layout
    PublicNav.tsx     ← Public navigation
    PublicFooter.tsx  ← Public footer
    ProtectedRoute.tsx ← Auth guard
server/
  routers.ts          ← tRPC procedures
  db.ts               ← Drizzle query helpers
  walmartTokenService.ts ← Walmart API integration
drizzle/
  schema.ts           ← Database schema (10 tables)
```

---

## Environment Variables

No environment variables are required for MVP testing. The app uses sensible defaults.

For production deployment, configure:

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | MySQL/TiDB connection string | (required) |
| `JWT_SECRET` | Session cookie signing secret (min 32 chars) | `ecommetryx-default-key` |

Walmart credentials are stored **in the database** (encrypted), not in environment variables. Users enter them through the Walmart integration page.

---

## Getting Started

### Authentication

eCommetryx uses **email/password authentication** with session-based login. No external OAuth provider is required for MVP.

**To sign up:**
1. Navigate to `/signup`
2. Enter your email and password (minimum 6 characters)
3. Click "Get Started Free"
4. You will be automatically logged in and redirected to the dashboard

**To sign in:**
1. Navigate to `/login`
2. Enter your email and password
3. Click "Sign In"
4. You will be redirected to the dashboard

### Installation

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Start development server
pnpm dev
```

The app runs on `http://localhost:3000`.

### Demo Flow

1. Sign up with any email and password
2. You will be logged in automatically
3. Navigate to **Settings** → **Data & Imports** → **Load Demo Data** to populate the dashboard with 90 days of synthetic orders and expenses
4. Return to **Dashboard** to see all charts and KPIs populated with demo data

---

## Running Tests

```bash
pnpm test
```

22 tests covering all tRPC procedures: auth (signup/login/logout), dashboard KPIs, revenue charts, expense CRUD, CSV import, Walmart connection, reports, and exports.

---

## Cloudflare Deployment

See [CLOUDFLARE.md](./CLOUDFLARE.md) for step-by-step instructions on deploying to Cloudflare Workers and securely adding your Walmart API credentials as Cloudflare secrets.

---

## Branding

All visible Manus branding has been removed from the user-facing experience. The app is fully branded as **eCommetryx** across all pages, auth flows, buttons, and UI elements.

**Remaining third-party references (internal only):**
- Session infrastructure uses Manus platform APIs (not visible to end users)
- Cloudflare Workers deployment guide references Cloudflare secrets management (external platform)

---

## Security Notes

- **Authentication:** Email/password sessions stored in HTTP-only cookies with 30-day expiration. For production, upgrade to bcrypt password hashing and database-backed session storage.
- **Walmart credentials:** Client Secret encrypted before database storage using XOR obfuscation keyed to `JWT_SECRET`. For production, replace with AES-256-GCM or a dedicated KMS (see `CLOUDFLARE.md`).
- **Protected routes:** tRPC `protectedProcedure` enforces authentication on all app routes.
- **Session cookies:** All cookies are `HttpOnly`, `Secure`, and `SameSite=None`.
- **Never commit:** `.env` files or expose `JWT_SECRET` in client-side code.

---

## License

MIT

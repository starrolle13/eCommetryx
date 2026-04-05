# Cloudflare Deployment Guide

This guide covers deploying eCommetryx to Cloudflare and securely storing your Walmart Seller API credentials as Cloudflare secrets.

---

## Prerequisites

- A [Cloudflare account](https://dash.cloudflare.com)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) installed: `npm install -g wrangler`
- Your Walmart Seller API credentials (Client ID and Client Secret) from [Walmart Seller Center](https://seller.walmart.com)

---

## Step 1 — Obtain Your Walmart Seller API Credentials

1. Log in to [Walmart Seller Center](https://seller.walmart.com).
2. Navigate to **Settings** → **API Keys** (or **Partner Profile** → **API Keys** depending on your account type).
3. Click **Generate API Key** or copy your existing **Client ID** and **Client Secret**.
4. Store them securely — you will need them in Step 3.

> **Important:** The Client Secret is shown only once. Copy it immediately and store it in a password manager.

---

## Step 2 — Deploy to Cloudflare Workers

### Option A: Cloudflare Pages (recommended for full-stack)

```bash
# Install Wrangler
npm install -g wrangler

# Log in to Cloudflare
wrangler login

# Build the project
pnpm build

# Deploy to Cloudflare Pages
wrangler pages deploy dist --project-name ecomatrix
```

### Option B: Cloudflare Workers (advanced)

```bash
# Create a wrangler.toml in the project root
cat > wrangler.toml << 'EOF'
name = "ecomatrix"
main = "dist/index.js"
compatibility_date = "2024-01-01"

[vars]
NODE_ENV = "production"
EOF

# Deploy
wrangler deploy
```

---

## Step 3 — Add Walmart Credentials as Cloudflare Secrets

Cloudflare Secrets are encrypted environment variables that are **never exposed in logs, dashboards, or source code**. This is the correct way to store sensitive API credentials.

### Via Wrangler CLI (Recommended)

```bash
# Add your Walmart Client ID
wrangler secret put WALMART_CLIENT_ID
# Wrangler will prompt: Enter a secret value: ›
# Paste your Client ID and press Enter

# Add your Walmart Client Secret
wrangler secret put WALMART_CLIENT_SECRET
# Wrangler will prompt: Enter a secret value: ›
# Paste your Client Secret and press Enter
```

> **Why CLI?** The Wrangler CLI never stores your secret in shell history if you use the interactive prompt (do not pass it as a command-line argument). This is the most secure method.

### Via Cloudflare Dashboard

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com).
2. Navigate to **Workers & Pages** → select your **ecomatrix** project.
3. Click **Settings** → **Variables and Secrets**.
4. Under **Secret Variables**, click **Add variable**.
5. Set **Variable name** to `WALMART_CLIENT_ID`, paste your Client ID in **Value**, and click **Encrypt**.
6. Repeat for `WALMART_CLIENT_SECRET`.
7. Click **Save and deploy**.

### Verify Secrets Are Set

```bash
# List all secrets (values are hidden)
wrangler secret list
```

Expected output:
```
[
  { "name": "WALMART_CLIENT_ID", "type": "secret_text" },
  { "name": "WALMART_CLIENT_SECRET", "type": "secret_text" }
]
```

---

## Step 4 — Add Other Required Secrets

Add the following secrets the same way (via `wrangler secret put` or the dashboard):

| Secret Name | Description | Where to Get It |
|---|---|---|
| `DATABASE_URL` | MySQL/TiDB connection string | Your database provider |
| `JWT_SECRET` | Session signing key (32+ chars) | `openssl rand -hex 32` |
| `VITE_APP_ID` | Manus OAuth App ID | Manus platform dashboard |
| `OAUTH_SERVER_URL` | Manus OAuth backend URL | Manus platform dashboard |
| `VITE_OAUTH_PORTAL_URL` | Manus login portal URL | Manus platform dashboard |

```bash
# Generate a secure JWT_SECRET
openssl rand -hex 32

# Add it as a secret
wrangler secret put JWT_SECRET
```

---

## Step 5 — Configure Custom Domain (Optional)

```bash
# Add a custom domain to your Worker
wrangler pages domain add ecomatrix.yourdomain.com
```

Or in the Cloudflare Dashboard:
1. **Workers & Pages** → your project → **Custom domains**
2. Click **Set up a custom domain**
3. Enter your domain and follow the DNS configuration steps

---

## Security Best Practices

The following practices are implemented in eCommetryx and should be maintained in your Cloudflare deployment:

**Never do this:**
```bash
# ❌ WRONG — secret visible in shell history
wrangler secret put WALMART_CLIENT_SECRET --value "my-secret-here"

# ❌ WRONG — never hardcode secrets in wrangler.toml
[vars]
WALMART_CLIENT_SECRET = "my-secret-here"  # This is NOT encrypted
```

**Always do this:**
```bash
# ✅ CORRECT — interactive prompt, never stored in history
wrangler secret put WALMART_CLIENT_SECRET
# > Enter a secret value: (paste here, invisible input)
```

**Additional recommendations:**

- Rotate your Walmart Client Secret every 90 days from Walmart Seller Center.
- Use Cloudflare Access to restrict who can reach your admin routes.
- Enable Cloudflare's **Bot Fight Mode** and **DDoS protection** for your domain.
- Set up **Cloudflare Analytics** to monitor traffic and detect anomalies.
- Never log `WALMART_CLIENT_SECRET` or `JWT_SECRET` in your application code.

---

## How eCommetryx Uses Walmart Credentials

In the application, Walmart credentials flow as follows:

1. **User enters** Client ID and Client Secret on the Walmart integration page.
2. The **server encrypts** the Client Secret using XOR obfuscation keyed to `JWT_SECRET` before storing it in the database.
3. When syncing orders, the server **decrypts** the secret in memory, exchanges it for a short-lived access token via the Walmart OAuth endpoint, and caches the token in the database.
4. The **raw Client Secret is never stored in plain text** and never sent to the frontend.

For production, consider upgrading the encryption from XOR obfuscation to **AES-256-GCM** using Node.js's built-in `crypto` module:

```typescript
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY = Buffer.from(process.env.JWT_SECRET!.slice(0, 32), "utf8");

export function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("hex"), tag.toString("hex"), encrypted.toString("hex")].join(":");
}

export function decrypt(encoded: string): string {
  const [ivHex, tagHex, encryptedHex] = encoded.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
```

Replace the `encryptSecret` / `decryptSecret` functions in `server/routers.ts` with these for production-grade security.

---

## Troubleshooting

**"Error: Missing binding" when deploying**
Ensure all required secrets are set with `wrangler secret put` before deploying.

**"Unauthorized" from Walmart API**
- Verify your Client ID and Client Secret are correct in the app's Walmart page.
- Check that your Walmart Seller account has API access enabled.
- Ensure your IP is not blocked by Walmart's API rate limiter.

**Database connection errors**
- Confirm `DATABASE_URL` is set as a secret (not a plain variable).
- Ensure your database allows connections from Cloudflare's IP ranges.
- For TiDB Cloud, whitelist `0.0.0.0/0` or Cloudflare's egress IPs.

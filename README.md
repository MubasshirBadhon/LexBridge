# LexBridge

AI Compliance Copilot for South Asia ↔ Europe.

A premium, responsive AI compliance copilot built by **Imagiverse IT** with Next.js 15 (App Router), TypeScript, and Tailwind CSS.

**Live domain:** https://lexbridge.imagiverseit.com

## What's inside

- **Landing page** (`/`) — hero with an illustrative compliance dashboard, Features, Who it's for, How it works, and a final CTA.
- **Public beta tool** (`/demo`) — paste text or attach a PDF/DOCX/TXT file, choose Fast (1 agent) or Deep (3 specialist agents + synthesis), and get a structured report covering GDPR, the EU AI Act, and India's DPDP Act.
- **Ask LexBridge** — follow-up chat over the last report; report export as Markdown/JSON; local activity history and daily free-use counter.
- **Multi-provider AI** — Groq → OpenRouter → Cerebras automatic failover using free, no-card API keys; all keys stay server-side.
- **OCR for scanned files** — embedded text first, then OCR.space fallback for scanned PDFs and images.
- **AI compliance visuals** — generate an abstract risk map from a report via Cloudflare Workers AI (Flux) with Pollinations fallback.
- **Cross-document consistency check** (`/consistency`) — compares a contract, privacy policy, and AI system description against each other and surfaces contradictions with severity and framework tags.
- **Compliance Passport** (`/passport`) — issue a signed, verifiable trust credential; `/passport/view` verifies the HMAC signature and renders the public passport. This is the defensible differentiator: a shareable trust signal for South Asian vendors selling into Europe.
- **API routes** — `POST /api/analyze` (Fast/Deep), `POST /api/consistency`, `POST /api/chat`, and `POST /api/passport`. All model calls are server-side; `GROQ_API_KEY` never reaches the browser.
- **Pricing** (`/pricing`) — freemium Free / Pro / Enterprise plans with FAQ and "Free during beta" positioning.
- **About** (`/about`) — mission and the Imagiverse IT story.
- **Admin panel** (`/admin`) — password-protected dashboard showing which API keys are configured/working, live health checks, editable key overrides, IP/device/request logs, contact messages, and password change.
- **Contact form** (`/about#contact`) — messages are stored and shown in the admin panel.
- Dark navy theme with cyan/indigo accents, responsive layouts, accessible navigation, and SEO metadata.

## Getting started

```bash
# Install dependencies
bun install          # or: npm install

# Add your Groq key
cp .env.example .env.local
# edit .env.local and set GROQ_API_KEY=your_key_here

# Start the dev server
bun run dev          # or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and visit `/demo` to try the analyzer.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run start` | Serve the production build |
| `bun run lint` | Run ESLint |
| `bun run typecheck` | Run the TypeScript compiler without emitting |

## Project structure

```
app/
  layout.tsx          # Root layout, fonts, global metadata
  page.tsx            # Landing page (homepage)
  globals.css         # Tailwind layers and shared styles
  icon.svg            # Brand favicon
  demo/page.tsx       # Public beta tool page
  pricing/page.tsx    # Freemium pricing plans
  about/page.tsx      # Mission and company page
  api/analyze/route.ts# Fast/Deep multi-agent analysis endpoint
  api/consistency/route.ts # Cross-document contradiction endpoint
  api/chat/route.ts   # Ask LexBridge follow-up endpoint
  api/passport/route.ts # Signed passport issuer
  api/ocr/route.ts    # OCR.space proxy for scanned files
  api/visual/route.ts # Compliance visual generation
  passport/view/page.tsx # Public verification page
  consistency/page.tsx # Cross-document checker page
  passport/page.tsx   # Passport issuer page
lib/
  groq.ts             # Multi-provider chat client with automatic failover
  read-file.ts        # PDF/DOCX/TXT extraction + OCR fallback
  passport.ts         # Passport signing and verification
  passport.ts         # Passport signing and verification
components/
  brand.tsx           # Logo mark and wordmark (+ "A product by Imagiverse IT")
  navbar.tsx          # Sticky navbar with mobile navigation and Beta badge
  site-footer.tsx     # Shared footer with product/company links
  compliance-demo.tsx # Beta analyzer UI, agents, chat, export, history
  consistency-checker.tsx # Three-document contradiction UI
  passport-generator.tsx # Passport issuer UI
.env.example          # Environment variable template
```

## Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | One provider required | Primary analysis provider. No card at [console.groq.com/keys](https://console.groq.com/keys). |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | No | First automatic fallback. Use a `:free` model slug. |
| `CEREBRAS_API_KEY` / `CEREBRAS_MODEL` | No | Second automatic fallback. |
| `OCR_SPACE_API_KEY` | No | Enables OCR for scanned PDFs/images via [OCR.space](https://ocr.space/ocrapi/freekey). |
| `CF_ACCOUNT_ID` / `CF_API_TOKEN` | No | Cloudflare Workers AI credentials for compliance visuals (10,000 neurons/day free). |
| `POLLINATIONS_API_KEY` | No | Alternate image provider used if Cloudflare is unavailable. |
| `NEXT_PUBLIC_BETA_DAILY_LIMIT` | No | Per-browser free analyses per day (default `10`). |
| `BETA_GLOBAL_DAILY_LIMIT` | No | Best-effort global daily cap per server instance (default `200`). |
| `ADMIN_EMAIL` | Yes (for `/admin`) | Admin login email. Defaults to `mubasshir@duck.com`. |
| `ADMIN_PASSWORD` | Yes (initial) | Initial admin password. Change it from `/admin` after first login. Never commit it. |
| `ADMIN_SESSION_SECRET` | Recommended | Secret used to sign admin session cookies. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Recommended | Free Upstash Redis credentials. Without them, keys/logs/messages/password changes live only in memory and reset on redeploy. |
| `PASSPORT_SECRET` | Recommended | Secret used to HMAC-sign Compliance Passports. Set a long random value in production so links cannot be forged. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL used for metadata. Defaults to `https://lexbridge.imagiverseit.com`. |

Beta fair-use limits are best-effort: the browser counter can be cleared, and the server counters live in memory, so they reset when a serverless instance restarts. Use them to protect a free key, not as a billing system.

Because this product handles contracts and personal data, prefer no-training providers (Groq, OpenRouter, Cerebras) for document analysis. Avoid sending customer documents to free tiers that train on prompts. Free tiers have no SLA — keep the fallback chain and fair-use limits in place.

In Vercel, add `GROQ_API_KEY` under **Project → Settings → Environment Variables** and redeploy. Without it, the demo shows a clear configuration error instead of failing silently.

## Admin panel setup

1. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Vercel environment variables. Do **not** commit the password to GitHub.
2. For persistence, create a free Upstash Redis database (no card) and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. Visit `/admin`, sign in, open **API Keys** and click **Run health check** to see which credentials work.
4. Open **Security** and change the password. The new salted hash is persisted to Redis; remove `ADMIN_PASSWORD` from env after you confirm the new password works.

Key overrides entered in the admin panel always win over environment variables. Click **Clear override** to go back to the env value. Request logs and contact messages are capped (300 and 100 entries). The admin route is `noindex` and does not appear in public navigation.

## Deploying on Vercel

- Import repository `MubasshirBadhon/LexBridge`.
- Framework preset: **Next.js**.
- **Root Directory: leave it empty (or set to `.`)**. `app/` and `package.json` are at the repository root. Pointing Vercel at a subfolder such as `lexbridge` causes 404s.
- Build command: `next build` (default). Output directory: default.
- Custom domain: `lexbridge.imagiverseit.com` (DNS via `cname.vercel-dns.com`).
- Add `GROQ_API_KEY` to environment variables, then redeploy.
- Redeploy after changing project settings.

## Running in Termux

Termux has no `/usr/bin/env`, so npm-style bin shims (`bun run dev`) cannot execute directly. Run the Next.js CLI through Bun instead:

```bash
bun node_modules/next/dist/bin/next dev
```

Next.js 15 also has no native SWC binary for Android/arm64. Install the WASM fallback without changing `package.json`, then point Next at it when building:

```bash
bun add --no-save @next/swc-wasm-nodejs@15.5.29
NEXT_TEST_WASM_DIR="$PWD/node_modules/@next/swc-wasm-nodejs" \
  bun node_modules/next/dist/bin/next build
```

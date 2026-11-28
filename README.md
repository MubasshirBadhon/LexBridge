# LexBridge

AI Compliance Copilot for South Asia ↔ Europe.

A premium, responsive AI compliance copilot built by **Imagiverse IT** with Next.js 15 (App Router), TypeScript, and Tailwind CSS.

**Live domain:** https://lexbridge.imagiverseit.com

## What's inside

- **Landing page** (`/`) — hero with an illustrative compliance dashboard, Features, Who it's for, How it works, and a final CTA.
- **Public beta tool** (`/demo`) — paste text or attach a PDF/DOCX/TXT file, choose Fast (1 agent) or Deep (3 specialist agents + synthesis), and get a structured report covering GDPR, the EU AI Act, and India's DPDP Act.
- **Ask LexBridge** — follow-up chat over the last report; report export as Markdown/JSON; local activity history and daily free-use counter.
- **Cross-document consistency check** (`/consistency`) — compares a contract, privacy policy, and AI system description against each other and surfaces contradictions with severity and framework tags.
- **Compliance Passport** (`/passport`) — issue a signed, verifiable trust credential; `/passport/view` verifies the HMAC signature and renders the public passport. This is the defensible differentiator: a shareable trust signal for South Asian vendors selling into Europe.
- **API routes** — `POST /api/analyze` (Fast/Deep), `POST /api/consistency`, `POST /api/chat`, and `POST /api/passport`. All model calls are server-side; `GROQ_API_KEY` never reaches the browser.
- **Pricing** (`/pricing`) — freemium Free / Pro / Enterprise plans with FAQ and "Free during beta" positioning.
- **About** (`/about`) — mission and the Imagiverse IT story.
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
  passport/view/page.tsx # Public verification page
  consistency/page.tsx # Cross-document checker page
  passport/page.tsx   # Passport issuer page
lib/
  groq.ts             # Shared model client with automatic fallback
  read-file.ts        # Client-side PDF/DOCX/TXT extraction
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
| `GROQ_API_KEY` | Yes (for `/demo`) | Groq API key from [console.groq.com/keys](https://console.groq.com/keys). Used only on the server. |
| `GROQ_MODEL` | No | Model override. Defaults to `openai/gpt-oss-120b` with `openai/gpt-oss-20b` as automatic fallback. |
| `NEXT_PUBLIC_BETA_DAILY_LIMIT` | No | Per-browser free analyses per day (default `10`). |
| `BETA_GLOBAL_DAILY_LIMIT` | No | Best-effort global daily cap per server instance (default `200`). |
| `PASSPORT_SECRET` | Recommended | Secret used to HMAC-sign Compliance Passports. Set a long random value in production so links cannot be forged. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL used for metadata. Defaults to `https://lexbridge.imagiverseit.com`. |

Beta fair-use limits are best-effort: the browser counter can be cleared, and the server counters live in memory, so they reset when a serverless instance restarts. Use them to protect a free key, not as a billing system.

In Vercel, add `GROQ_API_KEY` under **Project → Settings → Environment Variables** and redeploy. Without it, the demo shows a clear configuration error instead of failing silently.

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

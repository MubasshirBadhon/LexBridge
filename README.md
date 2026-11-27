# LexBridge

AI Compliance Copilot for South Asia ↔ Europe.

A premium, responsive AI compliance copilot built by **Imagiverse IT** with Next.js 15 (App Router), TypeScript, and Tailwind CSS.

**Live domain:** https://lexbridge.imagiverseit.com

## What's inside

- **Landing page** (`/`) — hero with an illustrative compliance dashboard, Features, Who it's for, How it works, and a final CTA.
- **Live demo** (`/demo`) — paste text or attach a PDF/DOCX/TXT file to get a structured compliance report covering GDPR, the EU AI Act, and India's DPDP Act.
- **API route** (`POST /api/analyze`) — calls the Groq API server-side using `GROQ_API_KEY`; the key never reaches the browser.
- **Pricing** (`/pricing`) — freemium Free / Pro / Enterprise plans with FAQ.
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
  demo/page.tsx       # Live investor demo page
  pricing/page.tsx    # Freemium pricing plans
  about/page.tsx      # Mission and company page
  api/analyze/route.ts# Groq-powered analysis endpoint
components/
  brand.tsx           # Logo mark and wordmark (+ "A product by Imagiverse IT")
  navbar.tsx          # Sticky navbar with mobile navigation
  site-footer.tsx     # Shared footer with product/company links
  compliance-demo.tsx # Client-side analyzer UI and report cards
.env.example          # Environment variable template
```

## Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | Yes (for `/demo`) | Groq API key from [console.groq.com/keys](https://console.groq.com/keys). Used only on the server. |
| `GROQ_MODEL` | No | Model override. Defaults to `openai/gpt-oss-120b` with `openai/gpt-oss-20b` as automatic fallback. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL used for metadata. Defaults to `https://lexbridge.imagiverseit.com`. |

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

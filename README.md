# LexBridge

AI Compliance Copilot for South Asia ↔ Europe.

A premium, responsive landing page for LexBridge, built with Next.js 15 (App Router), TypeScript, and Tailwind CSS.

## What's inside

- **Landing page** (`/`) — hero with an illustrative compliance dashboard, Features, Who it's for, How it works, and a final CTA.
- **Demo placeholder** (`/demo`) — "Demo coming soon – Investor Preview".
- Dark navy theme with cyan/indigo accents, responsive layouts, accessible navigation, and SEO metadata.

## Getting started

```bash
# Install dependencies
bun install          # or: npm install

# Start the dev server
bun run dev          # or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
  demo/page.tsx       # "Live Demo – Coming Soon (Investor Preview)"
components/
  brand.tsx           # Logo mark and wordmark
  navbar.tsx          # Sticky navbar with mobile navigation
```

## Configuration

Set `NEXT_PUBLIC_SITE_URL` to your deployed domain to generate correct canonical and Open Graph URLs. It defaults to `https://lexbridge.ai`.

## Deploying on Vercel

- Import repository `MubasshirBadhon/LexBridge`.
- Framework preset: **Next.js**.
- **Root Directory: leave it empty (or set to `.`)**. `app/` and `package.json` are at the repository root. Pointing Vercel at a subfolder such as `lexbridge` causes 404s.
- Build command: `next build` (default). Output directory: default.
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

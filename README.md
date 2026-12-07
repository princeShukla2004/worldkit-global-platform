# WORLDKIT — One World. One Platform.

**Founder & Creator:** Prince Kumar  

WORLDKIT is a free-to-launch global digital platform combining 35+ working daily tools, 10 specialized productivity and learning workspaces, real-time public world data feeds, built-in `Intl` world clocks, an educational Learning & Resource Hub, and optional server-secured Google Gemini AI tools.

---

## 100% Free Launch Technology Stack & Documented Limits

WORLDKIT is engineered to operate without paid subscriptions, payment gateways, or paid third-party services:

| Service / Layer | Provider | Free-Tier Limits | Fallback When Unavailable |
| :--- | :--- | :--- | :--- |
| **Frontend Stack** | React 19, TypeScript, Tailwind CSS, GSAP, Framer Motion, Three.js | Unlimited (100% client-side) | Always available |
| **Clocks, Dates & Formatting** | Native JS `Intl` API (`Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.DisplayNames`) | Unlimited (0 network calls) | Works completely offline |
| **Weather Telemetry** | Open-Meteo Forecast & Geocoding API (no API key) | ~10,000 calls/day non-commercial | Serves last real cached snapshot (`staleFallback`) or clear retry notice |
| **Currency Rates** | Frankfurter (ECB) & Open ER-API | Unlimited / ~1,500 req/day public limit | Serves cached FX snapshot; offline unit converters stay active |
| **Country Directory** | REST Countries v3.1 | Public rate-limited CDN | Serves cached country list or clear retry notice |
| **Public Holidays** | Nager.Date Public Holiday API | Unmetered public API | Serves cached holiday tables or retry prompt |
| **News & Discover Feeds** | Verified Public RSS (BBC World/Tech, NASA, UN News) | Polite 30-min server cache | Serves cached feed snapshot; notice if all feeds unreachable |
| **AI Assistant, Writing, Docs & Voice** | Google Gemini API Free Tier (`GEMINI_API_KEY` server-side only) | ~15 RPM / ~1,500 RPD (Google AI Studio free quota) | Returns explicit HTTP 503/429 fallback notice; non-AI tools unaffected |
| **Auth & Persistence (Optional)** | Supabase Free Tier (optional) or Zero-Cost Local Session Store | Supabase Free: 500 MB DB, 50,000 MAU | Seamless local demo auth & workspace storage when Supabase is unset |
| **Hosting** | Vercel Free Tier (Hobby) | 100 GB bandwidth/mo, Serverless Functions | Static assets + Express serverless handler (`api/index.ts`) |

---

## Project Structure

- `server.ts` — Express API server (`/api/world/*`, `/api/ai/*`, `/api/news`, `/api/workspace`, `/api/free-tier/limits`, `/sitemap.xml`, `/robots.txt`).
- `api/index.ts` & `vercel.json` — Vercel Free Tier serverless API adapter and SPA rewrite configuration.
- `server/syncEngine.ts` — Caching, retry handling, stale-cache fallback (`staleFallback`), and `api_sync_logs` audit trail.
- `server/articlesData.ts` — Educational Resource Hub articles and scheduled publishing queue.
- `server/authStore.ts` — Salted `scrypt` password hashing, HMAC Bearer session tokens, and zero-cost local workspace storage.
- `supabase/migrations/001_worldkit_schema.sql` — Optional Supabase PostgreSQL schema & Row Level Security (RLS) policies.
- `src/components/HeroGlobeScene.tsx` — Three.js 3D rotating Earth, orbital rings, connection arcs, and clickable hub markers.
- `src/tools/` — Functional browser tools (Time & Date via `Intl`, Currency & Unit Converters, Calculators, Text/QR/PDF/Image utilities).
- `src/pages/PricingPage.tsx` (`FreeTierPage`) — Live `/free-tier` documentation and integration readiness dashboard.

---

## Environment Variables (All Optional for Local Free Stack)

Copy `.env.example` as needed:
- `APP_URL` — Public application URL for SEO sitemaps (`sitemap.xml`, `robots.txt`).
- `GEMINI_API_KEY` — Optional server-side Google Gemini API Free Tier key (never exposed to browser code).
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Optional Supabase Free Tier credentials.

---

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Vercel Free Tier Deployment

```bash
npm run build
npm start
```

For **Vercel Free Tier** deployment: connect the repository to Vercel (`vercel.json` automatically builds `dist/` via Vite and mounts `api/index.ts` for `/api/*` routes) and add optional server environment variables in Vercel Project Settings.

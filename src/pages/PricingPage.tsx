import { CheckCircle2, Cloud, Database, Globe, Server, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const FREE_STACK_ITEMS = [
  {
    name: 'Open-Meteo Weather & Geocoding API',
    category: 'Live Weather & Forecasts',
    limit: '10,000 non-commercial calls/day · No API key required · Cached 15 min on server',
    fallback: 'If unavailable, cached weather snapshots are served cleanly without inventing values.',
  },
  {
    name: 'Open ER-API & Frankfurter (ECB)',
    category: 'Currency Exchange Rates',
    limit: 'Free public currency endpoints · 160+ currencies · Cached 30 min on server',
    fallback: 'Displays last synchronized real rate or explicit unavailability notice.',
  },
  {
    name: 'REST Countries v3.1 & Nager.Date',
    category: 'Country Knowledge & Holidays',
    limit: 'Free public open-data APIs · Cached 6h (countries) and 12h (holidays)',
    fallback: 'Cached real datasets preserve access during upstream rate spikes.',
  },
  {
    name: 'Public RSS Feeds (BBC, NASA, UN News)',
    category: 'Global News & Discover',
    limit: 'Free public syndication feeds · Allowlisted domains only · Cached 15 min',
    fallback: 'Individual feed errors are isolated so remaining feeds continue loading.',
  },
  {
    name: 'JavaScript Intl API & Browser Processing',
    category: 'Clocks, Dates, Calculators & PDF/Image Tools',
    limit: 'Unlimited · Runs 100% locally inside your browser with zero API cost',
    fallback: 'Always available offline without external dependencies.',
  },
  {
    name: 'Google Gemini API Free Tier (Optional)',
    category: 'AI Assistant, Document Intelligence, Writing & Voice',
    limit: 'Server-side only via GEMINI_API_KEY · 15 RPM rate guard & Google AI Studio free quota',
    fallback: 'When unconfigured or rate-limited, AI modules direct you to built-in offline tools instead of fake outputs.',
  },
  {
    name: 'Supabase Free Tier (Optional)',
    category: 'Auth & PostgreSQL Persistence',
    limit: '500 MB PostgreSQL storage · 50,000 Monthly Active Users · Built-in local demo mode when unset',
    fallback: 'Runs with zero external database setup using signed session memory.',
  },
  {
    name: 'Vercel Free Tier (Hobby)',
    category: 'Static Frontend & Express Serverless API',
    limit: '100 GB bandwidth/month · Automatic HTTPS · Configured via vercel.json & api/index.ts',
    fallback: 'Portable Node/Express runtime compatible with any free-tier host.',
  },
];

export function FreeTierPage() {
  const { integrations } = useApp();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">100% Free Initial Launch Stack</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Open Access. Free-Tier Architecture.
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Every core tool, global data feed, and specialized workspace in WORLDKIT is completely free to use. No payment gateways, subscriptions, or paywalls are active.
        </p>
      </div>

      {/* Live Free-Tier Readiness Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Globe className="h-4 w-4" />
            <span>Frontend &amp; Client Tools</span>
          </div>
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            100% Local &amp; Unlimited
          </p>
          <p className="text-xs text-slate-500">
            React, TypeScript, Tailwind CSS, Three.js, Framer Motion, GSAP, PDF tools, and JavaScript Intl API.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
            <Server className="h-4 w-4" />
            <span>Gemini AI Free Tier</span>
          </div>
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            {integrations.geminiConfigured ? 'Configured on Server' : 'Optional · Offline Fallback Active'}
          </p>
          <p className="text-xs text-slate-500">
            Keys remain strictly on the server via `GEMINI_API_KEY`; never exposed to browsers.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Database className="h-4 w-4" />
            <span>Database &amp; Hosting</span>
          </div>
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            {integrations.supabaseConfigured ? 'Supabase Free Tier Ready' : 'Local Session + Vercel Free Tier'}
          </p>
          <p className="text-xs text-slate-500">
            Zero-cost local session storage out of the box, with modular Supabase Free Tier support.
          </p>
        </div>
      </div>

      {/* Documented Free-Tier Service Limits */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cloud className="h-5 w-5 text-blue-500" />
              <span>Free-Tier Services &amp; Usage Limits</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Transparent breakdown of every public API, server cache window, and fallback strategy powering WORLDKIT.
            </p>
          </div>
          <Link
            to="/tools"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Launch Free Tools →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FREE_STACK_ITEMS.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">{item.category}</p>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">{item.name}</h3>
                </div>
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">{item.limit}</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">Fallback: {item.fallback}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">Modular Architecture Ready for Future Growth</p>
            <p>
              WORLDKIT runs cleanly on 100% free services today while keeping workspace storage, auth adapters, and server routes cleanly separated if optional paid tiers are ever introduced later.
            </p>
          </div>
        </div>
        <Link
          to="/world?tab=sync"
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Inspect Live Sync Engine
        </Link>
      </div>
    </div>
  );
}

export const PricingPage = FreeTierPage;

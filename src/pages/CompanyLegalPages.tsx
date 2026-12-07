import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Globe,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { WorldkitLogo } from '../components/WorldkitLogo';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <header className="space-y-4">
        <WorldkitLogo size="lg" animated={false} />
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Global Digital Platform · 2026 Edition
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance">
          About WORLDKIT — One World. One Platform.
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          WORLDKIT unifies essential everyday utilities, verified live global telemetry, educational resources, and server-secured AI assistance into one fast, accessible web platform built for people in every country.
        </p>
      </header>

      {/* Founder & Creator */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-7 space-y-3">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Founder &amp; Creator</p>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Prince Kumar</h2>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Founder &amp; Creator of WORLDKIT
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          WORLDKIT was created by Prince Kumar to replace cluttered, single-purpose utility websites with one clean, privacy-respecting workspace that adapts seamlessly across languages, timezones, and devices—available free for everyday use.
        </p>
      </section>

      {/* Platform Pillars */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          What WORLDKIT Brings Together
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          <Link
            to="/tools"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-2 hover:border-blue-500/60 transition-colors"
          >
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-xs">
              <Wrench className="h-4 w-4" />
              <span>Local-First Utilities</span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
              35+ Daily Browser Tools
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              World clocks using the JavaScript Intl API, scientific calculators, QR code SVG/PNG exports, word counters, JSON formatters, and in-browser PDF/image tools that never upload personal files.
            </p>
          </Link>

          <Link
            to="/weather"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-2 hover:border-blue-500/60 transition-colors"
          >
            <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-semibold text-xs">
              <Globe className="h-4 w-4" />
              <span>Verified Open-Data Feeds</span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
              Live Weather, FX, Countries &amp; Holidays
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              Real meteorological forecasts from Open-Meteo with browser geolocation and 5-day outlooks, ECB/Open ER-API exchange rates, REST Countries v3.1 profiles, and Nager.Date public holidays with explicit timestamps.
            </p>
          </Link>

          <Link
            to="/dashboard"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-2 hover:border-blue-500/60 transition-colors"
          >
            <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 font-semibold text-xs">
              <Layers className="h-4 w-4" />
              <span>Modular Workspaces</span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
              10 Specialized Productivity &amp; AI Modules
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              Dedicated routes for Document Intelligence, Travel Planning, Writing Studio, Personal Productivity, Learning Hub, Global News &amp; Discover, Knowledge Map, Voice AI, Daily Dashboard, and Custom Workspace.
            </p>
          </Link>

          <Link
            to="/free-tier"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-2 hover:border-blue-500/60 transition-colors"
          >
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
              <ShieldCheck className="h-4 w-4" />
              <span>Open Access &amp; Transparency</span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
              100% Free Launch Architecture
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              Supports 7 interface languages including Arabic RTL, dual dark/light modes, documented free-tier API quotas, and graceful cached fallbacks when external providers are busy.
            </p>
          </Link>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white text-sm">Have feedback or suggestions?</p>
          <p>Reach out anytime with feature requests, localization feedback, or bug reports.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/free-tier"
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Free Stack &amp; Limits
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
          >
            <span>Contact WORLDKIT</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ ok?: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to send message');
      setStatus({ ok: true, text: data.message });
      setName('');
      setEmail('');
      setSubject('General Feedback');
      setMessage('');
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : 'Submission error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Support &amp; Feedback</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
          Contact WORLDKIT
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Questions about WORLDKIT utilities, free-tier API integrations, localization improvements, or bug reports? Send a message using the form below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5 text-xs">
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-500" />
              <span>Helpful Quick Checks</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Before reporting a data or AI outage, you can inspect real-time feed health and free-tier quotas directly:
            </p>
          </div>

          <ul className="space-y-2.5 border-y border-slate-200 dark:border-slate-800 py-4">
            <li>
              <Link to="/world?tab=sync" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Live Auto-Sync Engine Status →
              </Link>
              <p className="text-slate-500 mt-0.5">Inspect Open-Meteo, FX, Countries, and Holiday cache timestamps.</p>
            </li>
            <li>
              <Link to="/free-tier" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Free Stack &amp; Usage Limits →
              </Link>
              <p className="text-slate-500 mt-0.5">Verify server Gemini readiness and daily public-API limits.</p>
            </li>
            <li>
              <Link to="/privacy" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Privacy &amp; Local Processing Policy →
              </Link>
              <p className="text-slate-500 mt-0.5">Learn how browser tools keep personal PDFs and files on your device.</p>
            </li>
          </ul>

          <div className="space-y-1 text-slate-500">
            <p className="font-semibold text-slate-900 dark:text-white">Platform Attribution</p>
            <p>WORLDKIT — One World. One Platform.</p>
            <p>Founded &amp; Created by Prince Kumar</p>
          </div>
        </aside>

        <form
          onSubmit={submit}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Topic / Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="General Feedback">General Feedback</option>
              <option value="Bug Report or Tool Issue">Bug Report or Tool Issue</option>
              <option value="Open-Data Feed Correction">Open-Data Feed Correction</option>
              <option value="Language & Accessibility">Language &amp; Accessibility</option>
              <option value="Educational Hub Suggestion">Educational Hub Suggestion</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Message (minimum 10 characters)</label>
            <textarea
              rows={5}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details, browser/device context, or suggestions..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
            />
          </div>

          {status && (
            <p className={`text-xs ${status.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
          >
            {busy ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Effective December 2026 · Privacy by Design
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          How WORLDKIT handles local files, browser location, account sessions, and public API queries.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Lock className="h-4 w-4 text-blue-500" />
          <span>1. Local-First Browser Processing</span>
        </h2>
        <p>
          Client-side tools—including PDF merge/split/image-to-PDF, image resizing and compression, QR code generation, cryptographic password generation, word counting, JSON formatting, scientific calculations, and JavaScript Intl world clocks—execute strictly inside your browser memory. Personal files selected in these utilities are never uploaded to remote object storage.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Globe className="h-4 w-4 text-sky-500" />
          <span>2. Geolocation &amp; Public Data Feeds</span>
        </h2>
        <p>
          Browser geolocation inside the Weather Widget is strictly user-controlled via browser permission prompts or clicking the My Location button. Coordinates or searched city names are sent to Open-Meteo solely to return current meteorological conditions and a 5-day forecast. Currency exchange rates (Frankfurter / Open ER-API), country profiles (REST Countries v3.1), public holidays (Nager.Date), and verified RSS headlines are fetched via server caching without personal tracking profiles.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <span>3. AI Assistant &amp; Document Requests</span>
        </h2>
        <p>
          When using AI Assistant, Writing Studio, Document Intelligence, Voice AI transcription, or Travel Itinerary generation, prompts are routed through WORLDKIT’s server endpoints so API credentials (`GEMINI_API_KEY`) stay protected on the server and never ship in client bundles. Only submit text or files you choose to analyze.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="h-4 w-4 text-emerald-500" />
          <span>4. Accounts, Preferences &amp; Local Storage</span>
        </h2>
        <p>
          If you create an account or sign in, credentials are hashed using salted `scrypt` with HMAC-signed session tokens (or handled by Supabase Auth when configured). Browser `localStorage` is used only for essential user preferences (dark/light theme, language selection, saved tool bookmarks, and active session token)—not third-party advertising trackers.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 text-xs space-y-1.5">
        <p className="font-semibold text-slate-900 dark:text-white">Questions or Data Requests</p>
        <p>
          For privacy questions or workspace removal requests, please contact us via the{' '}
          <Link to="/contact" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Effective December 2026 · Terms &amp; Attribution
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Terms of Service
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Guidelines for using WORLDKIT tools, open-data feeds, and AI workspaces.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. Open Free-Tier Access
        </h2>
        <p>
          WORLDKIT’s utilities, educational articles, live public telemetry views, and productivity workspaces are provided free of charge on an as-available basis. Rate limits and server caching protect upstream free-tier public APIs so all visitors maintain reliable access.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Informational &amp; AI Output Disclaimer
        </h2>
        <p>
          Weather forecasts, foreign exchange reference rates, country demographics, public holiday schedules, and AI-generated drafts are provided for informational and productivity assistance. Always verify critical financial, medical, legal, tax, or international travel/visa decisions directly with official government or institutional authorities.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          3. Acceptable Use
        </h2>
        <p>
          You agree not to automate high-volume scraping against WORLDKIT API routes, bypass rate limiters, submit unlawful content to AI endpoints, or attempt unauthorized access to another user’s workspace.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          4. Attribution &amp; Open Data
        </h2>
        <p>
          WORLDKIT — One World. One Platform. — was founded and created by Prince Kumar. Live public datasets are gratefully attributed to Open-Meteo, Frankfurter (ECB), Open ER-API, REST Countries, Nager.Date, BBC News, NASA, and UN News RSS feeds.
        </p>
      </section>

      <div className="pt-2 flex flex-wrap gap-4 text-xs">
        <Link to="/privacy" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
          Read Privacy Policy →
        </Link>
        <Link to="/free-tier" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
          View Free Stack &amp; Usage Limits →
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
        Error 404
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        The page you requested does not exist on WORLDKIT or may have moved. Browse our 35+ free global tools, live weather data, or educational guides instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
        >
          <span>Return Home</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>Explore All Tools</span>
        </Link>
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span>Browse Resources</span>
        </Link>
      </div>
    </div>
  );
}


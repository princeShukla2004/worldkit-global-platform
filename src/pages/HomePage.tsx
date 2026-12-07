import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Search,
  CloudSun,
  ArrowRightLeft,
  Clock,
  Languages,
  Bot,
  ArrowRight,
  Globe,
  ShieldCheck,
  Zap,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HeroGlobeScene, GLOBAL_HUBS, type GlobeHub } from '../components/HeroGlobeScene';
import { RobotMascot } from '../components/RobotMascot';
import { TOOLS_CATALOG } from '../tools/toolsRegistry';
import { formatLocaleDate, formatLocaleDateTime, formatLocaleNumber, getLocaleCode } from '../i18n/translations';

interface LiveSnapshot {
  weather?: {
    city: string;
    country: string;
    temperatureC: number;
    condition: string;
    windSpeedKmh: number;
    lastUpdated: string;
    staleFallback?: boolean;
  };
  currency?: {
    base: string;
    eur: number;
    gbp: number;
    jpy: number;
    inr: number;
    lastUpdated: string;
    staleFallback?: boolean;
  };
}

interface ArticlePreview {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  coverImage: string;
  readingTimeMinutes: number;
  publishedAt: string;
}

export function HomePage() {
  const { t, language, reducedMotion } = useApp();
  const locale = getLocaleCode(language);
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedHub, setSelectedHub] = useState<GlobeHub>(GLOBAL_HUBS[1]); // London default
  const [now, setNow] = useState(() => new Date());
  const [snapshot, setSnapshot] = useState<LiveSnapshot>({});
  const [weatherFailed, setWeatherFailed] = useState(false);
  const [currencyFailed, setCurrencyFailed] = useState(false);
  const [articles, setArticles] = useState<ArticlePreview[]>([]);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{ ok?: boolean; msg: string } | null>(null);
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    fetch('/api/world/weather?city=London')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unavailable'))))
      .then((w) => {
        if (w?.current) {
          setSnapshot((prev) => ({
            ...prev,
            weather: {
              city: w.city,
              country: w.country,
              temperatureC: w.current.temperatureC,
              condition: w.current.condition,
              windSpeedKmh: w.current.windSpeedKmh,
              lastUpdated: w.lastUpdated,
              staleFallback: Boolean(w.staleFallback),
            },
          }));
        } else {
          setWeatherFailed(true);
        }
      })
      .catch(() => setWeatherFailed(true));

    fetch('/api/world/currency?base=USD')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unavailable'))))
      .then((c) => {
        if (c?.rates) {
          setSnapshot((prev) => ({
            ...prev,
            currency: {
              base: c.base,
              eur: c.rates.EUR,
              gbp: c.rates.GBP,
              jpy: c.rates.JPY,
              inr: c.rates.INR,
              lastUpdated: c.lastUpdated,
              staleFallback: Boolean(c.staleFallback),
            },
          }));
        } else {
          setCurrencyFailed(true);
        }
      })
      .catch(() => setCurrencyFailed(true));

    fetch('/api/articles')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.articles)) {
          setArticles(data.articles.slice(0, 4));
        }
      })
      .catch(() => {});
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      navigate(`/tools?tool=${searchResults[0].slug}`);
    } else if (query.trim()) {
      navigate(`/tools?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterBusy(true);
    setNewsletterStatus(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed');
      setNewsletterStatus({ ok: true, msg: data.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({ ok: false, msg: err instanceof Error ? err.message : 'Unable to subscribe' });
    } finally {
      setNewsletterBusy(false);
    }
  };

  const popularTools = TOOLS_CATALOG.filter((item) => item.popular).slice(0, 8);

  const hubLocalTime = new Intl.DateTimeFormat(locale, {
    timeZone: selectedHub.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  return (
    <div className="bg-world-grid">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy & Interactive Search */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-semibold tracking-widest uppercase text-blue-600 dark:text-blue-400">
                {t.heroBadge}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.08]">
                {t.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                {t.heroDesc}
              </p>

              {/* Interactive Global Search */}
              <div className="relative max-w-xl">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="pointer-events-none absolute start-4 h-4 w-4 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700/90 bg-white dark:bg-[#0B1224] ps-11 pe-28 py-3.5 text-sm text-slate-900 dark:text-white shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute end-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                  >
                    Search
                  </button>
                </form>

                {searchResults.length > 0 && (
                  <div className="absolute z-30 mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1328] p-2 shadow-2xl">
                    {searchResults.map((tool) => (
                      <Link
                        key={tool.slug}
                        to={`/tools?tool=${tool.slug}`}
                        onClick={() => setQuery('')}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">{tool.name}</span>
                          <span className="ms-2 text-slate-500">{tool.categoryLabel}</span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-blue-500" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Access Row */}
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/weather"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap"
                >
                  <CloudSun className="h-3.5 w-3.5 text-blue-500" />
                  <span>{t.quickWeather}</span>
                </Link>
                <Link
                  to="/tools?tool=currency-converter"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 text-violet-500" />
                  <span>{t.quickCurrency}</span>
                </Link>
                <Link
                  to="/tools?tool=world-clock"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap"
                >
                  <Clock className="h-3.5 w-3.5 text-sky-500" />
                  <span>{t.quickClock}</span>
                </Link>
                <Link
                  to="/ai-assistant?prompt=Translate%20this%20text%20into%20Spanish"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap"
                >
                  <Languages className="h-3.5 w-3.5 text-indigo-500" />
                  <span>{t.quickTranslate}</span>
                </Link>
                <Link
                  to="/ai-assistant"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>{t.quickAI}</span>
                </Link>
              </div>

              {/* Live World Clock Preview Strip */}
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200/80 dark:border-slate-800/80">
                {[
                  { city: 'UTC', tz: 'UTC' },
                  { city: 'New York', tz: 'America/New_York' },
                  { city: 'London', tz: 'Europe/London' },
                  { city: 'Tokyo', tz: 'Asia/Tokyo' },
                ].map((c) => {
                  const time = new Intl.DateTimeFormat(locale, {
                    timeZone: c.tz,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                  }).format(now);
                  return (
                    <div key={c.tz} className="pt-2">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.city}</p>
                      <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                        {time}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Right 3D Interactive Earth & Robot Mascot Viewport */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-[420px] sm:h-[490px] w-full rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-[#050A1B] overflow-hidden shadow-2xl">
                <HeroGlobeScene
                  reducedMotion={reducedMotion}
                  onSelectHub={(hub) => setSelectedHub(hub)}
                />

                {/* Holographic Selected Hub Card */}
                <div className="absolute top-4 end-4 rounded-xl border border-blue-500/30 bg-[#070D20]/90 px-4 py-3 text-xs text-slate-100 max-w-[210px]">
                  <p className="text-[11px] text-blue-300 font-medium">Selected Global Hub</p>
                  <p className="mt-0.5 font-display text-sm font-bold text-white">
                    {selectedHub.name}, {selectedHub.cca2}
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-sky-300 tabular-nums">
                    {hubLocalTime}
                  </p>
                  <Link
                    to={`/world?country=${selectedHub.cca2}`}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
                  >
                    <span>Explore {selectedHub.country}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                {/* Framer Motion Robot Mascot */}
                <RobotMascot className="absolute bottom-4 start-4 z-10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR TOOLS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Daily Utility Suite</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Popular Tools
            </h2>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Browse all {TOOLS_CATALOG.length} tools</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularTools.map((tool) => (
            <Link
              key={tool.slug}
              to={`/tools?tool=${tool.slug}`}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 hover:border-blue-500/70 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{tool.categoryLabel}</p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                <span>Open tool</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2b. EXPANSION MODULES & WORKSPACES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">Dedicated Specialized Workspaces</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Expansion Modules
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Open My Daily Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[
            { to: '/documents', title: 'AI Document Intelligence', desc: 'PDF chat, notes, OCR & document diff' },
            { to: '/travel', title: 'Global Travel Assistant', desc: 'Itineraries, FX budget & visa links' },
            { to: '/writing', title: 'AI Writing Studio', desc: 'Emails, grammar, resumes & captions' },
            { to: '/productivity', title: 'Personal Productivity', desc: 'Planner, tasks, habits, timer & goals' },
            { to: '/learning', title: 'Learning Hub', desc: 'Quizzes, vocabulary & progress' },
            { to: '/news', title: 'Global News & Discover', desc: 'Verified international & science RSS' },
            { to: '/knowledge-map', title: 'World Knowledge Map', desc: 'Countries, cultures & comparison' },
            { to: '/dashboard', title: 'My Daily Dashboard', desc: 'Weather, clock, tasks & widgets' },
            { to: '/voice-ai', title: 'Voice AI', desc: 'Multilingual speech-to-text & TTS' },
            { to: '/workspace', title: 'Custom Workspace', desc: 'Arrange widgets & layout defaults' },
          ].map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4 hover:border-blue-500/70 transition-colors flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {m.desc}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                <span>Launch</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. LIVE GLOBAL INFORMATION */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#070B19]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Synchronized Telemetry</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Global Information
              </h2>
            </div>
            <Link
              to="/world"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Open World Data Center</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Live Weather Card */}
            <Link
              to="/weather"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 hover:border-blue-500/60 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Live Weather · Open-Meteo</span>
                <CloudSun className="h-4 w-4 text-blue-500" />
              </div>
              {snapshot.weather ? (
                <div className="mt-3">
                  <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {snapshot.weather.city}, {snapshot.weather.country}
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {snapshot.weather.temperatureC.toFixed(1)}°C
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {snapshot.weather.condition} · Wind {snapshot.weather.windSpeedKmh} km/h
                  </p>
                  <p className="mt-3 text-[11px] text-slate-400">
                    {snapshot.weather.staleFallback ? 'Cached fallback · ' : ''}Updated {formatLocaleDateTime(snapshot.weather.lastUpdated, language)}
                  </p>
                </div>
              ) : weatherFailed ? (
                <div className="mt-4 space-y-1">
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Live weather API temporarily unavailable
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Open Weather Center to search another city or retry.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">Synchronizing live forecast...</p>
              )}
            </Link>

            {/* Live Currency Card */}
            <Link
              to="/world?tab=currency"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 hover:border-blue-500/60 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Exchange Rates · Base USD</span>
                <ArrowRightLeft className="h-4 w-4 text-violet-500" />
              </div>
              {snapshot.currency ? (
                <div className="mt-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
                    <div><span className="text-slate-500">EUR</span> {formatLocaleNumber(snapshot.currency.eur, language, 4)}</div>
                    <div><span className="text-slate-500">GBP</span> {formatLocaleNumber(snapshot.currency.gbp, language, 4)}</div>
                    <div><span className="text-slate-500">JPY</span> {formatLocaleNumber(snapshot.currency.jpy, language, 2)}</div>
                    <div><span className="text-slate-500">INR</span> {formatLocaleNumber(snapshot.currency.inr, language, 2)}</div>
                  </div>
                  <p className="pt-2 text-[11px] text-slate-400">
                    {snapshot.currency.staleFallback ? 'Cached fallback · ' : ''}Updated {formatLocaleDateTime(snapshot.currency.lastUpdated, language)}
                  </p>
                </div>
              ) : currencyFailed ? (
                <div className="mt-4 space-y-1">
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Free FX feed temporarily unavailable
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Offline unit converters and calculators remain ready anytime.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">Synchronizing currency rates...</p>
              )}
            </Link>

            {/* Country & Holidays Card */}
            <Link
              to="/world?tab=countries"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 hover:border-blue-500/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Countries &amp; Holidays</span>
                  <Globe className="h-4 w-4 text-sky-500" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                  Explore 250+ Countries &amp; Territories
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Inspect verified capitals, populations, official languages, currencies, IANA timezones, and national public holidays.
                </p>
              </div>
              <span className="mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Open Country Explorer →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. EXPLORE THE WORLD + AI ASSISTANT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-7 space-y-4">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Interactive Hubs</p>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Explore the World
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Jump directly to any regional hub to view real-time local clocks, country profiles, and upcoming public holidays.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {GLOBAL_HUBS.map((hub) => (
              <Link
                key={hub.cca2}
                to={`/world?country=${hub.cca2}`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {hub.name} · {hub.cca2}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-600/10 via-violet-600/10 to-transparent p-7 space-y-4">
          <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">Intelligent Assistant</p>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Ask WORLDKIT AI Anything
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Summarize complex documents, translate between global languages, plan daily priorities, or clarify technical concepts using our server-secured Gemini integration.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              'Explain quantum computing in simple language',
              'Help me plan my day',
              'Translate this text into Spanish',
            ].map((sample) => (
              <Link
                key={sample}
                to={`/ai-assistant?prompt=${encodeURIComponent(sample)}`}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500"
              >
                {sample}
              </Link>
            ))}
          </div>
          <div className="pt-1">
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Bot className="h-4 w-4" />
              <span>{t.openAssistantCta}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FEATURED RESOURCES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Learning &amp; Resource Hub</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Featured Resources
            </h2>
          </div>
          <Link to="/resources" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            View all articles →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.map((art) => (
            <Link
              key={art.id}
              to={`/resources/${art.slug}`}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] overflow-hidden flex flex-col hover:border-blue-500/60 transition-colors"
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-900">
                {!brokenCovers[art.id] ? (
                  <img
                    src={art.coverImage}
                    alt={art.title}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenCovers((prev) => ({ ...prev, [art.id]: true }))}
                    className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col justify-end p-4 bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 text-white">
                    <span className="text-[11px] font-semibold text-blue-300">{art.category}</span>
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {art.category} · {art.readingTimeMinutes} min read
                  </p>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {art.title}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400">{formatLocaleDate(art.publishedAt, language)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. WHY WORLDKIT */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#070B19]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-8">
            Why WORLDKIT
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                Privacy-First Processing
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                PDF merging, splitting, QR generation, and image compression execute inside your browser without uploading personal files.
              </p>
            </div>
            <div className="space-y-2">
              <Zap className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                Verified Live Data Feeds
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Weather, foreign exchange rates, country metrics, and public holidays synchronize from trusted external APIs with explicit timestamps.
              </p>
            </div>
            <div className="space-y-2">
              <BookOpen className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                Built for Every Country
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Seven global languages including Arabic RTL layout, IANA timezones, and locale-aware number and currency formatting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FREE LAUNCH STACK + 8. NEWSLETTER + 9. FOUNDER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-7 flex flex-col justify-between space-y-5">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Open Access</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                100% Free Global Utilities &amp; Workspaces.
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> All 35+ daily tools &amp; 10 workspaces free for everyone</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Built with free public APIs, browser Intl clocks &amp; local privacy</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Transparent API limits and graceful offline fallbacks</li>
              </ul>
            </div>
            <div>
              <Link
                to="/free-tier"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <span>View Free Stack &amp; Limits</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-7 space-y-4">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Weekly Global Digest</p>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Stay Updated With WORLDKIT
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Receive new educational guides, utility releases, and platform updates directly in your inbox.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={newsletterBusy}
                className="rounded-lg bg-slate-900 dark:bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90"
              >
                {newsletterBusy ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            {newsletterStatus && (
              <p className={`text-xs ${newsletterStatus.ok ? 'text-emerald-500' : 'text-rose-500'}`}>
                {newsletterStatus.msg}
              </p>
            )}
          </div>
        </div>

        {/* Founder Introduction */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center font-display text-lg font-bold text-white shrink-0">
              PK
            </div>
            <div>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Founder &amp; Creator of WORLDKIT</p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Prince Kumar</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Created to unify essential everyday utilities, reliable global information, and responsible AI assistance into one accessible platform for people in every country.
              </p>
            </div>
          </div>
          <Link
            to="/about"
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            About WORLDKIT
          </Link>
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CloudSun, ArrowRightLeft, Clock, Globe, CalendarDays, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocaleDateTime, formatLocaleNumber } from '../i18n/translations';
import { WorldClockTool } from '../tools/TimeDateTools';
import { CurrencyConverterTool } from '../tools/CurrencyUnitTools';
import { WeatherWidget } from '../components/WeatherWidget';

interface CountryItem {
  name: string;
  officialName: string;
  cca2: string;
  cca3: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  area: number;
  languages: string[];
  currencies: Array<{ code: string; name: string; symbol: string }>;
  flagSvg: string;
  timezones: string[];
  latlng: [number, number];
}

interface HolidayItem {
  date: string;
  localName: string;
  name: string;
  global: boolean;
  types: string[];
}

interface SyncStatusData {
  datasets: Array<{
    dataset: string;
    provider: string;
    ttlMinutes: number;
    lastUpdated: string | null;
    status: string;
  }>;
  logs: Array<{
    id: string;
    provider: string;
    dataset: string;
    status: string;
    recordsSynced: number;
    durationMs: number;
    syncedAt: string;
    errorMessage?: string;
  }>;
}

export function WorldInfoPage({ defaultTab = 'weather' }: { defaultTab?: 'weather' | 'currency' | 'clock' | 'countries' | 'holidays' | 'sync' }) {
  const { language } = useApp();
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as typeof defaultTab | null;
  const paramCountry = searchParams.get('country');

  const [tab, setTab] = useState<typeof defaultTab>(
    paramCountry ? 'countries' : paramTab || defaultTab,
  );

  // Currency History Chart State
  const [fxBase, setFxBase] = useState('USD');
  const [fxTarget, setFxTarget] = useState('EUR');
  const [fxHistory, setFxHistory] = useState<Array<{ date: string; rate: number }>>([]);
  const [fxUpdated, setFxUpdated] = useState('');

  // Countries State
  const [countries, setCountries] = useState<CountryItem[]>([]);
  const [countriesErr, setCountriesErr] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState<CountryItem | null>(null);
  const [countriesUpdated, setCountriesUpdated] = useState('');

  // Holidays State
  const [holidayCountry, setHolidayCountry] = useState(paramCountry || 'US');
  const [holidayYear, setHolidayYear] = useState(new Date().getUTCFullYear());
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [holidayUpdated, setHolidayUpdated] = useState('');
  const [holidayErr, setHolidayErr] = useState('');

  // Sync Status State
  const [syncData, setSyncData] = useState<SyncStatusData | null>(null);

  useEffect(() => {
    fetch(`/api/world/currency?base=${fxBase}&target=${fxTarget}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.history)) setFxHistory(d.history);
        if (d?.lastUpdated) setFxUpdated(d.lastUpdated);
      })
      .catch(() => {});
  }, [fxBase, fxTarget]);

  const loadCountries = () => {
    setCountriesErr('');
    fetch('/api/world/countries')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('REST Countries API temporarily unavailable.'))))
      .then((d) => {
        if (Array.isArray(d?.countries) && d.countries.length > 0) {
          setCountries(d.countries);
          setCountriesUpdated(d.lastUpdated || '');
          const match = paramCountry
            ? d.countries.find((c: CountryItem) => c.cca2.toLowerCase() === paramCountry.toLowerCase())
            : d.countries.find((c: CountryItem) => c.cca2 === 'GB');
          setSelectedCountry(match || d.countries[0] || null);
        } else {
          setCountriesErr('No country records returned.');
        }
      })
      .catch((err) => {
        setCountriesErr(err instanceof Error ? err.message : 'Country directory unavailable.');
      });
  };

  useEffect(() => {
    loadCountries();
  }, [paramCountry]);

  const loadHolidays = async (code: string, yr: number) => {
    setHolidayErr('');
    try {
      const res = await fetch(`/api/world/holidays?country=${encodeURIComponent(code)}&year=${yr}`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to fetch holidays');
      setHolidays(d.holidays || []);
      setHolidayUpdated(d.lastUpdated || '');
    } catch (err) {
      setHolidayErr(err instanceof Error ? err.message : 'Unable to load holidays');
      setHolidays([]);
    }
  };

  useEffect(() => {
    void loadHolidays(holidayCountry, holidayYear);
  }, [holidayCountry, holidayYear]);

  const loadSyncStatus = () => {
    fetch('/api/sync/status')
      .then((r) => r.json())
      .then(setSyncData)
      .catch(() => {});
  };

  useEffect(() => {
    if (tab === 'sync') loadSyncStatus();
  }, [tab]);

  const filteredCountries = countries.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    const regionOk = regionFilter === 'all' || c.region.toLowerCase() === regionFilter.toLowerCase();
    const qOk = !q || c.name.toLowerCase().includes(q) || c.capital.toLowerCase().includes(q) || c.cca2.toLowerCase() === q;
    return regionOk && qOk;
  });

  const tabs = [
    { id: 'weather' as const, label: 'Weather', icon: CloudSun },
    { id: 'currency' as const, label: 'Currency Rates', icon: ArrowRightLeft },
    { id: 'clock' as const, label: 'World Clock', icon: Clock },
    { id: 'countries' as const, label: 'Country Explorer', icon: Globe },
    { id: 'holidays' as const, label: 'World Holidays', icon: CalendarDays },
    { id: 'sync' as const, label: 'Auto-Sync Engine', icon: RefreshCw },
  ];

  // SVG Historical chart scaling
  const chartMin = fxHistory.length ? Math.min(...fxHistory.map((p) => p.rate)) : 0;
  const chartMax = fxHistory.length ? Math.max(...fxHistory.map((p) => p.rate)) : 1;
  const chartPoints = fxHistory
    .map((p, idx) => {
      const x = (idx / Math.max(1, fxHistory.length - 1)) * 560;
      const range = chartMax - chartMin || 0.0001;
      const y = 140 - ((p.rate - chartMin) / range) * 110 - 15;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Verified Live APIs</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
          World Information Center
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Real-time meteorological telemetry, live exchange rates, global country data, and public holidays with synchronization timestamps.
        </p>
      </div>

      {/* Tab Strip */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB A: WEATHER */}
      {tab === 'weather' && (
        <WeatherWidget defaultCity="London" autoDetectLocation />
      )}

      {/* TAB B: CURRENCY */}
      {tab === 'currency' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-6">
          <CurrencyConverterTool />

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  30-Day Historical Rate Trend ({fxBase} → {fxTarget})
                </h3>
                {fxUpdated && (
                  <p className="text-xs text-slate-500">Last updated {formatLocaleDateTime(fxUpdated, language)}</p>
                )}
              </div>
              <div className="flex gap-2">
                <select value={fxBase} onChange={(e) => setFxBase(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs">
                  {['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={fxTarget} onChange={(e) => setFxTarget(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs">
                  {['EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD', 'CHF', 'USD'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {fxHistory.length > 1 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <svg viewBox="0 0 560 150" className="w-full h-40">
                  <polyline
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                    points={chartPoints}
                  />
                </svg>
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>{fxHistory[0]?.date} (Low: {chartMin.toFixed(4)})</span>
                  <span>{fxHistory[fxHistory.length - 1]?.date} (High: {chartMax.toFixed(4)})</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Select two distinct ECB-tracked currencies to inspect the 30-day rate trend.</p>
            )}
          </div>
        </section>
      )}

      {/* TAB C: WORLD CLOCK */}
      {tab === 'clock' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6">
          <WorldClockTool />
        </section>
      )}

      {/* TAB D: COUNTRY EXPLORER */}
      {tab === 'countries' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-6">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-3 flex-1">
              <input
                type="search"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Search country, capital, or ISO code..."
                className="flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="all">All Regions</option>
                <option value="Africa">Africa</option>
                <option value="Americas">Americas</option>
                <option value="Asia">Asia</option>
                <option value="Europe">Europe</option>
                <option value="Oceania">Oceania</option>
              </select>
            </div>
            {countriesUpdated && (
              <p className="text-[11px] text-slate-500">
                REST Countries v3.1 · Synced {formatLocaleDateTime(countriesUpdated, language)}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 max-h-[480px] overflow-y-auto space-y-1.5 pe-1">
              {filteredCountries.map((c) => (
                <button
                  key={c.cca3}
                  type="button"
                  onClick={() => setSelectedCountry(c)}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-xs transition-colors ${
                    selectedCountry?.cca3 === c.cca3
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {c.flagSvg && (
                      <img src={c.flagSvg} alt={`${c.name} flag`} className="h-5 w-7 rounded object-cover shrink-0" />
                    )}
                    <div className="truncate">
                      <p className="font-semibold truncate">{c.name}</p>
                      <p className={`text-[11px] ${selectedCountry?.cca3 === c.cca3 ? 'text-blue-100' : 'text-slate-500'}`}>
                        {c.capital} · {c.region}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] opacity-75">{c.cca2}</span>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7">
              {selectedCountry ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-5">
                  <div className="flex items-center gap-4">
                    {selectedCountry.flagSvg && (
                      <img
                        src={selectedCountry.flagSvg}
                        alt={`${selectedCountry.name} flag`}
                        className="h-12 w-18 rounded-lg object-cover border border-slate-200 dark:border-slate-800"
                      />
                    )}
                    <div>
                      <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {selectedCountry.name}
                      </h3>
                      <p className="text-xs text-slate-500">{selectedCountry.officialName}</p>
                    </div>
                  </div>

                  {/* Interactive Equirectangular Coordinate Map */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#071126] p-3">
                    <svg viewBox="0 0 360 180" className="w-full h-36">
                      <line x1="0" y1="90" x2="360" y2="90" stroke="rgba(96,165,250,0.2)" strokeDasharray="3 3" />
                      <line x1="180" y1="0" x2="180" y2="180" stroke="rgba(96,165,250,0.2)" strokeDasharray="3 3" />
                      {countries.slice(0, 180).map((pt) => {
                        const x = pt.latlng[1] + 180;
                        const y = 90 - pt.latlng[0];
                        return (
                          <circle
                            key={pt.cca3}
                            cx={x}
                            cy={y}
                            r={pt.cca3 === selectedCountry.cca3 ? 4.5 : 1.3}
                            fill={pt.cca3 === selectedCountry.cca3 ? '#38BDF8' : 'rgba(148,163,184,0.35)'}
                            className="cursor-pointer"
                            onClick={() => setSelectedCountry(pt)}
                          />
                        );
                      })}
                    </svg>
                    <p className="text-[11px] font-mono text-blue-300 mt-1">
                      Coordinates: {selectedCountry.latlng[0].toFixed(2)}°, {selectedCountry.latlng[1].toFixed(2)}°
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-slate-500">Capital</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCountry.capital}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Region</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedCountry.region} ({selectedCountry.subregion || '—'})
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Population</p>
                      <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {formatLocaleNumber(selectedCountry.population, language, 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Languages</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedCountry.languages.join(', ') || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Currencies</p>
                      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedCountry.currencies.map((cur) => `${cur.code} (${cur.symbol})`).join(', ') || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Timezones</p>
                      <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                        {selectedCountry.timezones.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              ) : countriesErr ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2 text-xs text-amber-700 dark:text-amber-300">
                  <p className="font-semibold">Country Data Feed Unavailable</p>
                  <p>{countriesErr} Offline World Clocks and calculators remain available.</p>
                  <button
                    type="button"
                    onClick={loadCountries}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500"
                  >
                    Retry Countries
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Loading country directory...</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB E: WORLD HOLIDAYS */}
      {tab === 'holidays' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Country (ISO Code)</label>
              <select
                value={holidayCountry}
                onChange={(e) => setHolidayCountry(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {[
                  { code: 'US', name: 'United States' },
                  { code: 'GB', name: 'United Kingdom' },
                  { code: 'DE', name: 'Germany' },
                  { code: 'FR', name: 'France' },
                  { code: 'JP', name: 'Japan' },
                  { code: 'CA', name: 'Canada' },
                  { code: 'AU', name: 'Australia' },
                  { code: 'BR', name: 'Brazil' },
                  { code: 'SG', name: 'Singapore' },
                  { code: 'ES', name: 'Spain' },
                ].map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Year</label>
              <input
                type="number"
                min={2020}
                max={2035}
                value={holidayYear}
                onChange={(e) => setHolidayYear(Number(e.target.value))}
                className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
              />
            </div>
            {holidayUpdated && (
              <p className="text-[11px] text-slate-500 ms-auto">
                Source: Nager.Date Public Holiday API · Updated {formatLocaleDateTime(holidayUpdated, language)}
              </p>
            )}
          </div>

          {holidayErr && <p className="text-xs text-rose-500">{holidayErr}</p>}

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                  <th className="p-3 text-start font-semibold">Date</th>
                  <th className="p-3 text-start font-semibold">Holiday Name</th>
                  <th className="p-3 text-start font-semibold">Local Name</th>
                  <th className="p-3 text-start font-semibold">Scope</th>
                </tr>
              </thead>
              <tbody>
                {holidays.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-slate-500">No public holidays returned for this selection.</td>
                  </tr>
                ) : (
                  holidays.map((h, i) => (
                    <tr key={`${h.date}-${i}`} className="border-b border-slate-200 dark:border-slate-800/70">
                      <td className="p-3 font-mono tabular-nums">{h.date}</td>
                      <td className="p-3 font-medium text-slate-900 dark:text-white">{h.name}</td>
                      <td className="p-3 text-slate-500">{h.localName}</td>
                      <td className="p-3 text-slate-500">{h.global ? 'National' : 'Regional'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB F: AUTOMATIC UPDATE ENGINE */}
      {tab === 'sync' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Scheduled Synchronization &amp; Data Freshness
              </h2>
              <p className="text-xs text-slate-500">
                Real server-side caching, retry logic, and audit logs powering WORLDKIT live feeds.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/sync/trigger', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ dataset: 'currency' }),
                });
                loadSyncStatus();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Run Currency Sync Now</span>
            </button>
          </div>

          {syncData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {syncData.datasets.map((ds) => (
                  <div key={ds.dataset} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                    <p className="font-display font-semibold text-sm capitalize text-slate-900 dark:text-white">
                      {ds.dataset}
                    </p>
                    <p className="text-xs text-slate-500">{ds.provider}</p>
                    <p className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                      TTL: {ds.ttlMinutes} min · {ds.status}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {ds.lastUpdated ? formatLocaleDateTime(ds.lastUpdated, language) : 'Pending first query'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <th className="p-3 text-start font-semibold">Timestamp</th>
                      <th className="p-3 text-start font-semibold">Dataset</th>
                      <th className="p-3 text-start font-semibold">Provider</th>
                      <th className="p-3 text-start font-semibold">Status</th>
                      <th className="p-3 text-end font-semibold">Records</th>
                      <th className="p-3 text-end font-semibold">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncData.logs.slice(0, 12).map((log) => (
                      <tr key={log.id} className="border-b border-slate-200 dark:border-slate-800/70">
                        <td className="p-3 font-mono tabular-nums">{formatLocaleDateTime(log.syncedAt, language)}</td>
                        <td className="p-3 capitalize">{log.dataset}</td>
                        <td className="p-3 text-slate-500">{log.provider}</td>
                        <td className="p-3">
                          <span className={log.status === 'success' ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 text-end font-mono tabular-nums">{log.recordsSynced}</td>
                        <td className="p-3 text-end font-mono tabular-nums">{log.durationMs} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

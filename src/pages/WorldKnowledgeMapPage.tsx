import React, { useEffect, useMemo, useState } from 'react';
import { Globe, MapPin, Sparkles, ArrowLeftRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocaleDateTime, formatLocaleNumber } from '../i18n/translations';

interface CountryRecord {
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

export function WorldKnowledgeMapPage() {
  const { authToken, language } = useApp();
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [countriesErr, setCountriesErr] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('all');
  const [selected, setSelected] = useState<CountryRecord | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareCode, setCompareCode] = useState('BR');
  const [culturalBrief, setCulturalBrief] = useState('');
  const [briefBusy, setBriefBusy] = useState(false);
  const [briefError, setBriefError] = useState('');

  const loadCountries = () => {
    setCountriesErr('');
    fetch('/api/world/countries')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Country directory API temporarily unavailable.'))))
      .then((d) => {
        if (Array.isArray(d?.countries) && d.countries.length > 0) {
          setCountries(d.countries);
          setLastUpdated(d.lastUpdated || '');
          const def = d.countries.find((c: CountryRecord) => c.cca2 === 'IN') || d.countries[0];
          setSelected(def || null);
        } else {
          setCountriesErr('No country records returned from upstream feed.');
        }
      })
      .catch((err) => {
        setCountriesErr(err instanceof Error ? err.message : 'Country directory unavailable.');
      });
  };

  useEffect(() => {
    loadCountries();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return countries.filter((c) => {
      const regOk = region === 'all' || c.region.toLowerCase() === region.toLowerCase();
      const qOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.languages.some((l) => l.toLowerCase().includes(q)) ||
        c.cca2.toLowerCase() === q;
      return regOk && qOk;
    });
  }, [countries, search, region]);

  const compareCountry = useMemo(
    () => countries.find((c) => c.cca2 === compareCode) || null,
    [countries, compareCode],
  );

  const loadCulturalBrief = async (c: CountryRecord) => {
    setBriefBusy(true);
    setBriefError('');
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          language,
          messages: [
            {
              role: 'user',
              content: `Provide a concise, factual cultural & geographic brief for ${c.name} (${c.region}, capital: ${c.capital}). Cover: (1) Geography & Climate zones, (2) Major Languages & Cultural Traditions, and (3) Notable Landmarks or Heritage. Keep it under 180 words.`,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to fetch cultural brief.');
      setCulturalBrief(data.reply);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : 'Unable to generate brief.');
    } finally {
      setBriefBusy(false);
    }
  };

  const density = (c: CountryRecord) =>
    c.area > 0 ? formatLocaleNumber(c.population / c.area, language, 1) : '—';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 07 · World Knowledge Map</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            World Knowledge Map
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore countries interactively by coordinates, region, languages, demographics, and side-by-side comparison.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCompareMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            compareMode
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>{compareMode ? 'Exit Side-by-Side Compare' : 'Compare Two Countries'}</span>
        </button>
      </div>

      {/* Filters + Interactive SVG Coordinate World Map */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search country, capital, language, or ISO code..."
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
          />
          <div className="flex flex-wrap gap-1.5">
            {['all', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'].map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegion(reg)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  region === reg
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {reg === 'all' ? 'All Regions' : reg}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#071126] p-4">
          <svg viewBox="0 0 360 180" className="w-full h-56 sm:h-64">
            {/* Latitude/Longitude graticule */}
            {[-60, -30, 0, 30, 60].map((lat) => (
              <line
                key={`lat-${lat}`}
                x1="0"
                y1={90 - lat}
                x2="360"
                y2={90 - lat}
                stroke={lat === 0 ? 'rgba(96,165,250,0.28)' : 'rgba(96,165,250,0.12)'}
                strokeDasharray="2 3"
              />
            ))}
            {[-120, -60, 0, 60, 120].map((lng) => (
              <line
                key={`lng-${lng}`}
                x1={lng + 180}
                y1="0"
                x2={lng + 180}
                y2="180"
                stroke="rgba(96,165,250,0.12)"
                strokeDasharray="2 3"
              />
            ))}

            {filtered.map((pt) => {
              const x = pt.latlng[1] + 180;
              const y = 90 - pt.latlng[0];
              const isSelected = selected?.cca3 === pt.cca3;
              const isCompared = compareMode && compareCountry?.cca3 === pt.cca3;
              return (
                <g key={pt.cca3} className="cursor-pointer" onClick={() => { setSelected(pt); setCulturalBrief(''); }}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 4.8 : isCompared ? 4.2 : 1.7}
                    fill={isSelected ? '#38BDF8' : isCompared ? '#A855F7' : 'rgba(148,163,184,0.65)'}
                  />
                  {(isSelected || isCompared) && (
                    <circle
                      cx={x}
                      cy={y}
                      r={7.5}
                      fill="none"
                      stroke={isSelected ? '#38BDF8' : '#A855F7'}
                      strokeWidth="0.9"
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-200/80 pt-2">
            <span>Showing {filtered.length} countries on Equirectangular coordinate grid · Click any node to inspect</span>
            {lastUpdated && <span>REST Countries v3.1 · Synced {formatLocaleDateTime(lastUpdated, language)}</span>}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Directory List */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4 max-h-[540px] overflow-y-auto space-y-1.5">
          {filtered.map((c) => (
            <button
              key={c.cca3}
              type="button"
              onClick={() => {
                setSelected(c);
                setCulturalBrief('');
              }}
              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                selected?.cca3 === c.cca3
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {c.flagSvg && <img src={c.flagSvg} alt={`${c.name} flag`} className="h-4 w-6 rounded object-cover shrink-0" />}
                <div className="truncate">
                  <p className="font-semibold truncate">{c.name}</p>
                  <p className={`text-[11px] ${selected?.cca3 === c.cca3 ? 'text-blue-100' : 'text-slate-500'}`}>
                    {c.capital} · {c.region}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] opacity-75">{c.cca2}</span>
            </button>
          ))}
        </aside>

        {/* Dossier or Side-by-Side Comparison */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          {!selected ? (
            countriesErr ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2 text-xs text-amber-700 dark:text-amber-300">
                <p className="font-semibold">REST Countries v3.1 temporarily unavailable</p>
                <p>{countriesErr} Offline World Clocks (Intl API) and Calculators remain fully operational.</p>
                <button
                  type="button"
                  onClick={loadCountries}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500"
                >
                  Retry Country Feed
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Loading country knowledge directory...</p>
            )
          ) : compareMode && compareCountry ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <span>{selected.name} vs {compareCountry.name}</span>
                </h2>
                <select
                  value={compareCode}
                  onChange={(e) => setCompareCode(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                >
                  {countries.map((c) => (
                    <option key={c.cca3} value={c.cca2}>
                      Compare with: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <th className="p-3 text-start font-semibold">Metric</th>
                      <th className="p-3 text-start font-semibold text-sky-600 dark:text-sky-400">{selected.name}</th>
                      <th className="p-3 text-start font-semibold text-violet-600 dark:text-violet-400">{compareCountry.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Capital', selected.capital, compareCountry.capital],
                      ['Region', `${selected.region} (${selected.subregion || '—'})`, `${compareCountry.region} (${compareCountry.subregion || '—'})`],
                      ['Population', formatLocaleNumber(selected.population, language, 0), formatLocaleNumber(compareCountry.population, language, 0)],
                      ['Land Area (km²)', formatLocaleNumber(selected.area, language, 0), formatLocaleNumber(compareCountry.area, language, 0)],
                      ['Density (/km²)', density(selected), density(compareCountry)],
                      ['Languages', selected.languages.join(', ') || '—', compareCountry.languages.join(', ') || '—'],
                      ['Currencies', selected.currencies.map((x) => `${x.code} (${x.symbol})`).join(', ') || '—', compareCountry.currencies.map((x) => `${x.code} (${x.symbol})`).join(', ') || '—'],
                      ['Timezones', selected.timezones.slice(0, 2).join(', '), compareCountry.timezones.slice(0, 2).join(', ')],
                    ].map(([label, valA, valB]) => (
                      <tr key={label} className="border-b border-slate-200 dark:border-slate-800/70">
                        <td className="p-3 font-medium text-slate-500">{label}</td>
                        <td className="p-3 font-mono tabular-nums text-slate-900 dark:text-white">{valA}</td>
                        <td className="p-3 font-mono tabular-nums text-slate-900 dark:text-white">{valB}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {selected.flagSvg && (
                    <img src={selected.flagSvg} alt={`${selected.name} flag`} className="h-12 w-18 rounded-lg object-cover border border-slate-200 dark:border-slate-800" />
                  )}
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{selected.name}</h2>
                    <p className="text-xs text-slate-500">{selected.officialName}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-blue-600 dark:text-blue-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {selected.latlng[0].toFixed(2)}°, {selected.latlng[1].toFixed(2)}°
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Capital</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{selected.capital}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Region &amp; Subregion</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{selected.region} · {selected.subregion || '—'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Population</p>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatLocaleNumber(selected.population, language, 0)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Area &amp; Density</p>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatLocaleNumber(selected.area, language, 0)} km² ({density(selected)}/km²)
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Languages</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{selected.languages.join(', ') || '—'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-slate-500">Currencies &amp; Timezones</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {selected.currencies.map((cur) => `${cur.code} (${cur.symbol})`).join(', ') || '—'} · {selected.timezones[0] || 'UTC'}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Cultures, Geography &amp; Heritage Brief
                  </p>
                  <button
                    type="button"
                    disabled={briefBusy}
                    onClick={() => loadCulturalBrief(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{briefBusy ? 'Generating Brief...' : 'Generate Cultural Brief'}</span>
                  </button>
                </div>

                {briefError && <p className="text-xs text-rose-500">{briefError}</p>}

                {culturalBrief && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs leading-relaxed whitespace-pre-wrap">
                    {culturalBrief}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

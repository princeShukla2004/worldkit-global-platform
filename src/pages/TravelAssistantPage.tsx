import React, { useEffect, useMemo, useState } from 'react';
import {
  Plane,
  CloudSun,
  Calculator,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  Save,
  Trash2,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react';
import { useApp, type SavedTrip } from '../context/AppContext';
import { formatLocaleNumber } from '../i18n/translations';
import { CopyButton } from '../tools/TimeDateTools';

interface CountryOption {
  name: string;
  cca2: string;
  capital: string;
  region: string;
  languages: string[];
  currencies: Array<{ code: string; name: string; symbol: string }>;
  timezones: string[];
  flagSvg: string;
}

interface DestWeather {
  city: string;
  country: string;
  current: { temperatureC: number; condition: string; windSpeedKmh: number };
}

interface HolidayItem {
  date: string;
  name: string;
}

const VERIFIED_VISA_RESOURCES = [
  {
    name: 'IATA Travel Centre (Passport & Visa Check)',
    url: 'https://www.iatatravelcentre.com/',
    scope: 'Global airline Timatic entry requirements',
  },
  {
    name: 'European Commission Schengen Visa Policy',
    url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en',
    scope: 'EU & Schengen Area official rules',
  },
  {
    name: 'UK Foreign Travel Advice (GOV.UK)',
    url: 'https://www.gov.uk/foreign-travel-advice',
    scope: 'Country entry & safety notices',
  },
  {
    name: 'U.S. Department of State International Travel',
    url: 'https://travel.state.gov/content/travel/en/international-travel.html',
    scope: 'Official advisories & embassy contacts',
  },
];

export function TravelAssistantPage() {
  const { authToken, user, setAuthModalOpen, language, integrations, workspace, saveWorkspace } = useApp();
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countriesErr, setCountriesErr] = useState(false);
  const [selectedCode, setSelectedCode] = useState('JP');
  const [cityQuery, setCityQuery] = useState('Tokyo');
  const [weather, setWeather] = useState<DestWeather | null>(null);
  const [weatherErr, setWeatherErr] = useState(false);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);

  // Budget calculator (USD base converted via live /api/world/currency)
  const [days, setDays] = useState(5);
  const [flightUsd, setFlightUsd] = useState(650);
  const [lodgingPerNightUsd, setLodgingPerNightUsd] = useState(140);
  const [foodPerDayUsd, setFoodPerDayUsd] = useState(55);
  const [localPerDayUsd, setLocalPerDayUsd] = useState(35);
  const [displayCurrency, setDisplayCurrency] = useState('USD');
  const [fxRate, setFxRate] = useState(1);
  const [fxUpdated, setFxUpdated] = useState('');

  // AI Itinerary state
  const [interests, setInterests] = useState('local history, regional food, public transit exploration');
  const [pace, setPace] = useState<'relaxed' | 'balanced' | 'active'>('balanced');
  const [itinerary, setItinerary] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetch('/api/world/countries')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unavailable'))))
      .then((d) => {
        if (Array.isArray(d?.countries) && d.countries.length > 0) {
          setCountries(d.countries);
          setCountriesErr(false);
        } else {
          setCountriesErr(true);
        }
      })
      .catch(() => setCountriesErr(true));
  }, []);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.cca2 === selectedCode) || null,
    [countries, selectedCode],
  );

  useEffect(() => {
    if (selectedCountry?.capital) {
      setCityQuery(selectedCountry.capital);
      const localCur = selectedCountry.currencies?.[0]?.code;
      if (localCur) setDisplayCurrency(localCur);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (!cityQuery.trim()) return;
    setWeatherErr(false);
    fetch(`/api/world/weather?city=${encodeURIComponent(cityQuery)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unavailable'))))
      .then((d) => {
        if (d?.current) setWeather(d);
        else {
          setWeather(null);
          setWeatherErr(true);
        }
      })
      .catch(() => {
        setWeather(null);
        setWeatherErr(true);
      });
  }, [cityQuery]);

  useEffect(() => {
    const year = new Date().getUTCFullYear();
    fetch(`/api/world/holidays?country=${encodeURIComponent(selectedCode)}&year=${year}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.holidays)) setHolidays(d.holidays.slice(0, 5));
        else setHolidays([]);
      })
      .catch(() => setHolidays([]));
  }, [selectedCode]);

  useEffect(() => {
    if (displayCurrency === 'USD') {
      setFxRate(1);
      return;
    }
    fetch(`/api/world/currency?base=USD&target=${encodeURIComponent(displayCurrency)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.rates?.[displayCurrency]) {
          setFxRate(d.rates[displayCurrency]);
          setFxUpdated(d.lastUpdated || '');
        } else {
          setFxRate(1);
        }
      })
      .catch(() => setFxRate(1));
  }, [displayCurrency]);

  const totalUsd = useMemo(
    () =>
      Math.max(0, flightUsd) +
      Math.max(1, days) * (Math.max(0, lodgingPerNightUsd) + Math.max(0, foodPerDayUsd) + Math.max(0, localPerDayUsd)),
    [days, flightUsd, lodgingPerNightUsd, foodPerDayUsd, localPerDayUsd],
  );

  const generateItinerary = async () => {
    const dest = cityQuery.trim()
      ? `${cityQuery.trim()}${selectedCountry ? `, ${selectedCountry.name}` : ''}`
      : selectedCountry?.name || 'Tokyo, Japan';

    setBusy(true);
    setError('');
    setStatusMsg('');
    try {
      const res = await fetch('/api/ai/travel-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          destination: dest,
          days,
          interests,
          pace,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to generate itinerary.');
      setItinerary(data.itinerary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Itinerary generation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTrip = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const trip: SavedTrip = {
        id: `trip-${Date.now()}`,
        destination: cityQuery.trim()
          ? `${cityQuery.trim()}${selectedCountry ? `, ${selectedCountry.name}` : ''}`
          : selectedCountry?.name || 'Custom Trip',
        countryCode: selectedCode,
        days,
        estimatedBudgetUsd: Math.round(totalUsd),
        notes: itinerary || `${days}-day trip (${pace} pace) · ${interests}`,
        createdAt: new Date().toISOString(),
      };
      await saveWorkspace({
        savedTrips: [trip, ...workspace.savedTrips],
      });
      setStatusMsg('Trip saved to your Travel Assistant workspace.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save trip.');
    } finally {
      setSaving(false);
    }
  };

  const removeTrip = async (id: string) => {
    await saveWorkspace({
      savedTrips: workspace.savedTrips.filter((t) => t.id !== id),
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 02 · Global Travel Assistant</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Global Travel Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore destination weather, holidays, multi-currency trip budgets, official visa entry directories, and custom AI itineraries.
          </p>
        </div>
        {!integrations.geminiConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Country data, weather, FX budget &amp; visa links are live; AI itinerary generation requires `GEMINI_API_KEY`.</span>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Destination Briefing + Budget Calculator + Visa Links */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Plane className="h-4 w-4 text-blue-500" />
              <span>Destination Explorer</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Country</label>
                <select
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                >
                  {countries.length === 0 ? (
                    <option value="JP">Japan</option>
                  ) : (
                    countries.map((c) => (
                      <option key={c.cca2} value={c.cca2}>
                        {c.name} ({c.cca2})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Destination City</label>
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="City name..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {selectedCountry && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-3">
                  {selectedCountry.flagSvg && (
                    <img src={selectedCountry.flagSvg} alt={`${selectedCountry.name} flag`} className="h-6 w-9 rounded object-cover" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{selectedCountry.name}</p>
                    <p className="text-[11px] text-slate-500">Capital: {selectedCountry.capital} · {selectedCountry.region}</p>
                  </div>
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  Languages: {selectedCountry.languages.join(', ') || '—'} · Currency:{' '}
                  {selectedCountry.currencies.map((c) => `${c.code} (${c.symbol})`).join(', ') || '—'}
                </p>
                {weather ? (
                  <p className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium pt-1">
                    <CloudSun className="h-3.5 w-3.5" />
                    <span>
                      {weather.city}: {weather.current.temperatureC.toFixed(1)}°C · {weather.current.condition}
                    </span>
                  </p>
                ) : weatherErr ? (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 pt-1">
                    Live destination weather unavailable; budget &amp; visa links remain active.
                  </p>
                ) : null}
              </div>
            )}
            {countriesErr && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Country directory feed temporarily unavailable — type any destination city manually above.
              </p>
            )}

            {holidays.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>Public Holidays Snapshot ({selectedCode})</span>
                </p>
                <div className="space-y-1">
                  {holidays.map((h) => (
                    <div key={`${h.date}-${h.name}`} className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                      <span className="truncate">{h.name}</span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0 ms-2">{h.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Budget Calculator */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="h-4 w-4 text-violet-500" />
                <span>Travel Budget Calculator</span>
              </h2>
              <select
                value={displayCurrency}
                onChange={(e) => setDisplayCurrency(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-mono"
              >
                {['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CHF', 'SGD'].map((cur) => (
                  <option key={cur} value={cur}>{cur}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500">Trip Days</span>
                <input type="number" min={1} max={90} value={days} onChange={(e) => setDays(Number(e.target.value) || 1)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Flights (USD)</span>
                <input type="number" min={0} value={flightUsd} onChange={(e) => setFlightUsd(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Lodging / Night (USD)</span>
                <input type="number" min={0} value={lodgingPerNightUsd} onChange={(e) => setLodgingPerNightUsd(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Food &amp; Transit / Day (USD)</span>
                <input type="number" min={0} value={foodPerDayUsd + localPerDayUsd} onChange={(e) => { setFoodPerDayUsd(Number(e.target.value) || 0); setLocalPerDayUsd(0); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 font-mono" />
              </label>
            </div>

            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-slate-500">Estimated Total ({days} days)</p>
                <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  ${formatLocaleNumber(totalUsd, language, 0)} USD
                </p>
              </div>
              {displayCurrency !== 'USD' && (
                <div className="text-end">
                  <p className="text-[11px] text-slate-500">Converted ({displayCurrency})</p>
                  <p className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {formatLocaleNumber(totalUsd * fxRate, language, 0)} {displayCurrency}
                  </p>
                  {fxUpdated && <p className="text-[10px] text-slate-400">Live FX rate</p>}
                </div>
              )}
            </div>
          </section>

          {/* Verified Visa & Entry Links */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Verified Official Visa Resources</span>
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Entry requirements depend on passport nationality and change frequently. Always verify directly with official government and aviation directories:
            </p>
            <div className="space-y-2">
              {VERIFIED_VISA_RESOURCES.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs hover:border-blue-500 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{res.name}</p>
                    <p className="text-[11px] text-slate-500">{res.scope}</p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-blue-500 shrink-0 ms-2" />
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Right: AI Itinerary Planner & Saved Trips */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  AI Travel Itinerary Planner
                </h2>
                <p className="text-xs text-slate-500">
                  Generates a structured {days}-day plan for {cityQuery || selectedCountry?.name || 'your destination'} with transit &amp; etiquette notes.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveTrip}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{user ? (saving ? 'Saving...' : 'Save Trip') : 'Sign In to Save Trip'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-slate-500 mb-1">Travel Interests</label>
                <input
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Museums, local cuisine, architecture, nature..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Trip Pace</label>
                <select
                  value={pace}
                  onChange={(e) => setPace(e.target.value as 'relaxed' | 'balanced' | 'active')}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                >
                  <option value="relaxed">Relaxed</option>
                  <option value="balanced">Balanced</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={generateItinerary}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{busy ? 'Planning Itinerary...' : `Build ${days}-Day Itinerary`}</span>
            </button>

            {itinerary ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                  {itinerary}
                </div>
                <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                  <CopyButton text={itinerary} />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
                Select a country and city on the left, adjust your trip days and interests, then click Build Itinerary.
              </div>
            )}
          </section>

          {/* Saved Trips */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Saved Trips
              </h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Sign In to Sync Trips
                </button>
              )}
            </div>

            {workspace.savedTrips.length === 0 ? (
              <p className="text-xs text-slate-500">
                {user
                  ? 'No saved trips yet. Click Save Trip above to bookmark an itinerary and budget estimate.'
                  : 'Sign in to save travel budgets and custom itineraries across sessions.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {workspace.savedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCode(trip.countryCode);
                        setDays(trip.days);
                        setItinerary(trip.notes);
                      }}
                      className="text-start min-w-0 flex-1"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{trip.destination}</p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {trip.days} days · Est. ${trip.estimatedBudgetUsd} USD
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTrip(trip.id)}
                      aria-label={`Remove ${trip.destination}`}
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

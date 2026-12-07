import React, { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  LocateFixed,
  RefreshCw,
  Search,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocaleDateTime, getLocaleCode } from '../i18n/translations';

export interface WeatherForecastDay {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  weatherCode: number;
  condition: string;
  precipitationProb: number;
}

export interface WeatherWidgetData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    temperatureC: number;
    apparentTemperatureC: number;
    humidity: number;
    windSpeedKmh: number;
    weatherCode: number;
    condition: string;
    isDay: boolean;
  };
  daily: WeatherForecastDay[];
  provider: string;
  lastUpdated: string;
  cached?: boolean;
  staleFallback?: boolean;
}

interface WeatherWidgetProps {
  defaultCity?: string;
  compact?: boolean;
  autoDetectLocation?: boolean;
  onLocationChange?: (city: string) => void;
  className?: string;
}

const WMO_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight showers',
  81: 'Moderate showers',
  82: 'Heavy showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm & hail',
  99: 'Severe thunderstorm',
};

function renderConditionIcon(code: number, sizeClass = 'h-6 w-6') {
  if (code === 0) return <Sun className={`${sizeClass} text-amber-500`} aria-hidden="true" />;
  if (code === 1 || code === 2) return <CloudSun className={`${sizeClass} text-sky-500`} aria-hidden="true" />;
  if (code === 3) return <Cloud className={`${sizeClass} text-slate-400`} aria-hidden="true" />;
  if (code === 45 || code === 48) return <CloudFog className={`${sizeClass} text-slate-400`} aria-hidden="true" />;
  if (code >= 51 && code <= 55) return <CloudDrizzle className={`${sizeClass} text-sky-400`} aria-hidden="true" />;
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${sizeClass} text-blue-500`} aria-hidden="true" />;
  }
  if (code >= 71 && code <= 75) return <Snowflake className={`${sizeClass} text-cyan-400`} aria-hidden="true" />;
  if (code >= 95) return <CloudLightning className={`${sizeClass} text-violet-500`} aria-hidden="true" />;
  return <CloudSun className={`${sizeClass} text-blue-500`} aria-hidden="true" />;
}

async function fetchDirectOpenMeteoByCoords(
  lat: number,
  lon: number,
  cityLabel: string,
  countryLabel = '',
): Promise<WeatherWidgetData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const f = await res.json();
  return {
    city: cityLabel,
    country: countryLabel,
    latitude: lat,
    longitude: lon,
    timezone: f.timezone || 'UTC',
    current: {
      temperatureC: f.current.temperature_2m,
      apparentTemperatureC: f.current.apparent_temperature,
      humidity: f.current.relative_humidity_2m,
      windSpeedKmh: f.current.wind_speed_10m,
      weatherCode: f.current.weather_code,
      condition: WMO_LABELS[f.current.weather_code] ?? 'Variable conditions',
      isDay: f.current.is_day === 1,
    },
    daily: (f.daily.time as string[]).slice(0, 5).map((date, idx) => ({
      date,
      tempMaxC: f.daily.temperature_2m_max[idx],
      tempMinC: f.daily.temperature_2m_min[idx],
      weatherCode: f.daily.weather_code[idx],
      condition: WMO_LABELS[f.daily.weather_code[idx]] ?? 'Variable',
      precipitationProb: f.daily.precipitation_probability_max?.[idx] ?? 0,
    })),
    provider: 'Open-Meteo API',
    lastUpdated: new Date().toISOString(),
  };
}

async function fetchDirectOpenMeteoByCity(city: string): Promise<WeatherWidgetData> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
  );
  if (!geoRes.ok) throw new Error('Geocoding lookup unavailable');
  const geo = await geoRes.json();
  const place = geo.results?.[0];
  if (!place) throw new Error(`No location found matching "${city}"`);
  return fetchDirectOpenMeteoByCoords(place.latitude, place.longitude, place.name, place.country || '');
}

export function WeatherWidget({
  defaultCity = 'London',
  compact = false,
  autoDetectLocation = false,
  onLocationChange,
  className = '',
}: WeatherWidgetProps) {
  const { language } = useApp();
  const locale = getLocaleCode(language);

  const [cityInput, setCityInput] = useState(defaultCity);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [weather, setWeather] = useState<WeatherWidgetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [locationNotice, setLocationNotice] = useState('');
  const [lastQuery, setLastQuery] = useState<
    { type: 'city'; city: string } | { type: 'coords'; lat: number; lon: number }
  >({ type: 'city', city: defaultCity });

  const formatTemp = (celsius: number) => {
    const val = unit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${val.toFixed(compact ? 0 : 1)}°${unit}`;
  };

  const formatDayLabel = (isoDate: string, idx: number) => {
    if (idx === 0) return 'Today';
    const parsed = new Date(`${isoDate}T12:00:00Z`);
    return new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(parsed);
  };

  const loadByCity = useCallback(
    async (rawCity: string) => {
      const target = rawCity.trim();
      if (!target) return;
      setLoading(true);
      setError('');
      setLocationNotice('');
      setLastQuery({ type: 'city', city: target });
      try {
        const res = await fetch(`/api/world/weather?city=${encodeURIComponent(target)}`);
        if (res.ok) {
          const data = (await res.json()) as WeatherWidgetData;
          setWeather(data);
          setCityInput(data.city);
          onLocationChange?.(data.city);
          return;
        }
        const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
        // If server returned 400 ("No location found"), surface that message directly rather than double-querying
        if (res.status === 400 && errBody?.error?.includes('No location found')) {
          throw new Error(errBody.error);
        }
        const direct = await fetchDirectOpenMeteoByCity(target);
        setWeather(direct);
        setCityInput(direct.city);
        onLocationChange?.(direct.city);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load weather forecast.');
      } finally {
        setLoading(false);
      }
    },
    [onLocationChange],
  );

  const loadByCoords = useCallback(
    async (lat: number, lon: number) => {
      setLoading(true);
      setError('');
      setLastQuery({ type: 'coords', lat, lon });
      try {
        const res = await fetch(`/api/world/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
        if (res.ok) {
          const data = (await res.json()) as WeatherWidgetData;
          setWeather(data);
          setCityInput(data.city);
          onLocationChange?.(data.city);
          return;
        }
        const direct = await fetchDirectOpenMeteoByCoords(
          lat,
          lon,
          `Local (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
        );
        setWeather(direct);
        setCityInput(direct.city);
        onLocationChange?.(direct.city);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load local weather.');
      } finally {
        setLoading(false);
      }
    },
    [onLocationChange],
  );

  const handleDetectLocation = useCallback(
    (silentOnDeny = false) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        if (!silentOnDeny) {
          setLocationNotice('Browser geolocation is unavailable. Enter any city name instead.');
        }
        return;
      }
      setLocating(true);
      if (!silentOnDeny) setLocationNotice('');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false);
          setLocationNotice('');
          void loadByCoords(pos.coords.latitude, pos.coords.longitude);
        },
        (geoErr) => {
          setLocating(false);
          if (!silentOnDeny) {
            if (geoErr.code === geoErr.PERMISSION_DENIED) {
              setLocationNotice('Location access denied — search any city manually above.');
            } else {
              setLocationNotice('Unable to detect coordinates — search any city manually above.');
            }
          }
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 5 * 60 * 1000 },
      );
    },
    [loadByCoords],
  );

  useEffect(() => {
    void loadByCity(defaultCity);
    if (autoDetectLocation) {
      handleDetectLocation(true);
    }
  }, [defaultCity, autoDetectLocation, loadByCity, handleDetectLocation]);

  const handleRetry = () => {
    if (lastQuery.type === 'coords') {
      void loadByCoords(lastQuery.lat, lastQuery.lon);
    } else {
      void loadByCity(lastQuery.city);
    }
  };

  const fiveDayForecast = (weather?.daily || []).slice(0, 5);

  return (
    <section
      aria-label="Open-Meteo Weather Widget"
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${
        compact ? 'p-5 space-y-4' : 'p-6 space-y-6'
      } ${className}`}
    >
      {/* Top Controls: City Search, Browser Geolocation, and Unit Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadByCity(cityInput);
          }}
          className="flex flex-1 min-w-[210px] items-center gap-2"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city (Tokyo, Nairobi, London)..."
              aria-label="City name"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 ps-8 pe-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? 'Loading' : 'Search'}
          </button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleDetectLocation(false)}
            disabled={locating}
            title="Fetch weather using browser location"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LocateFixed className={`h-3.5 w-3.5 text-blue-500 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? 'Locating...' : compact ? 'Locate' : 'My Location'}</span>
          </button>

          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-0.5 shrink-0"
          >
            {(['C', 'F'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                  unit === u
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {locationNotice && (
        <p className="text-xs text-amber-700 dark:text-amber-300">{locationNotice}</p>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !weather && (
        <div className="space-y-4" aria-busy="true">
          <div className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-20 rounded-lg bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {/* Current Weather Summary */}
      {weather && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white text-sm">
                  {weather.city}
                  {weather.country ? `, ${weather.country}` : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span>{weather.timezone}</span>
                {weather.staleFallback && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-600 dark:text-amber-400 font-medium">Cached fallback</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4 pt-1">
                {renderConditionIcon(weather.current.weatherCode, compact ? 'h-9 w-9' : 'h-11 w-11')}
                <div>
                  <p className={`font-mono font-bold text-slate-900 dark:text-white tabular-nums leading-none ${compact ? 'text-3xl' : 'text-4xl'}`}>
                    {formatTemp(weather.current.temperatureC)}
                  </p>
                  <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                    {weather.current.condition} · Feels like {formatTemp(weather.current.apparentTemperatureC)}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Metrics: Humidity & Wind */}
            <div className="flex items-center gap-6 sm:gap-8 text-xs">
              <div>
                <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                  <span>Humidity</span>
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {weather.current.humidity}%
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Wind className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                  <span>Wind</span>
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {Math.round(weather.current.windSpeedKmh)} km/h
                </p>
              </div>
            </div>
          </div>

          {/* 5-Day Forecast */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">5-Day Forecast</span>
              <span>
                {weather.provider} · Updated {formatLocaleDateTime(weather.lastUpdated, language)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
              {fiveDayForecast.map((day, idx) => (
                <div
                  key={day.date}
                  className={`py-2.5 sm:py-1 sm:px-3 first:sm:ps-0 last:sm:pe-0 flex sm:flex-col items-center sm:items-start justify-between gap-2 text-xs`}
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{formatDayLabel(day.date, idx)}</p>
                    {!compact && <p className="font-mono text-[11px] text-slate-400 tabular-nums">{day.date.slice(5)}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    {renderConditionIcon(day.weatherCode, 'h-5 w-5 shrink-0')}
                    <span className="text-slate-600 dark:text-slate-300 truncate max-w-[110px]" title={day.condition}>
                      {day.condition}
                    </span>
                  </div>

                  <div className="text-end sm:text-start">
                    <p className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {formatTemp(day.tempMaxC)}{' '}
                      <span className="text-slate-400 font-normal">/ {formatTemp(day.tempMinC)}</span>
                    </p>
                    <p className="font-mono text-[11px] text-sky-600 dark:text-sky-400 tabular-nums">
                      Precip {day.precipitationProb}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

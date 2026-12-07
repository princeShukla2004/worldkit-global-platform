export interface SyncLogEntry {
  id: string;
  provider: string;
  dataset: string;
  status: 'success' | 'retry' | 'error';
  recordsSynced: number;
  durationMs: number;
  errorMessage?: string;
  syncedAt: string;
}

interface CacheRecord<T> {
  data: T;
  fetchedAt: number;
  expiresAt: number;
  provider: string;
}

const cache = new Map<string, CacheRecord<unknown>>();
const syncLogs: SyncLogEntry[] = [];
const MAX_LOGS = 60;

function recordSyncLog(entry: Omit<SyncLogEntry, 'id' | 'syncedAt'>) {
  syncLogs.unshift({
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    syncedAt: new Date().toISOString(),
  });
  if (syncLogs.length > MAX_LOGS) {
    syncLogs.length = MAX_LOGS;
  }
}

export function getSyncLogs(): SyncLogEntry[] {
  return [...syncLogs];
}

export function getCacheFreshnessSummary() {
  const datasets: Array<{
    dataset: string;
    provider: string;
    ttlMinutes: number;
    lastUpdated: string | null;
    status: 'fresh' | 'stale' | 'pending';
  }> = [
    {
      dataset: 'weather',
      provider: 'Open-Meteo API',
      ttlMinutes: 15,
      lastUpdated: findLatestLogTime('weather'),
      status: findLatestLogTime('weather') ? 'fresh' : 'pending',
    },
    {
      dataset: 'currency',
      provider: 'Frankfurter / ECB & Open ER-API',
      ttlMinutes: 30,
      lastUpdated: findLatestLogTime('currency'),
      status: findLatestLogTime('currency') ? 'fresh' : 'pending',
    },
    {
      dataset: 'countries',
      provider: 'REST Countries v3.1',
      ttlMinutes: 360,
      lastUpdated: findLatestLogTime('countries'),
      status: findLatestLogTime('countries') ? 'fresh' : 'pending',
    },
    {
      dataset: 'holidays',
      provider: 'Nager.Date Public Holiday API',
      ttlMinutes: 720,
      lastUpdated: findLatestLogTime('holidays'),
      status: findLatestLogTime('holidays') ? 'fresh' : 'pending',
    },
  ];
  return datasets;
}

function findLatestLogTime(dataset: string): string | null {
  const found = syncLogs.find((l) => l.dataset === dataset && l.status === 'success');
  return found ? found.syncedAt : null;
}

async function fetchWithRetry(url: string, retries = 2, timeoutMs = 8000): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'WORLDKIT-Platform/1.0',
        },
      });
      clearTimeout(timer);
      if (res.ok) return res;
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        throw new Error(`Upstream HTTP ${res.status}`);
      }
      lastError = new Error(`Upstream HTTP ${res.status}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 350 * Math.pow(2, attempt)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Upstream request failed');
}

export interface WeatherResult {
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
  daily: Array<{
    date: string;
    tempMaxC: number;
    tempMinC: number;
    weatherCode: number;
    condition: string;
    precipitationProb: number;
  }>;
  provider: string;
  lastUpdated: string;
  cached: boolean;
  staleFallback?: boolean;
}

const WMO_CONDITIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

async function fetchOpenMeteoForecast(
  latitude: number,
  longitude: number,
  cityLabel: string,
  countryLabel: string,
  timezoneHint?: string,
): Promise<WeatherResult> {
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;
  const forecastRes = await fetchWithRetry(forecastUrl);
  const forecast = (await forecastRes.json()) as {
    timezone: string;
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      wind_speed_10m: number;
      weather_code: number;
      is_day: number;
    };
    daily: {
      time: string[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      weather_code: number[];
      precipitation_probability_max: number[];
    };
  };

  return {
    city: cityLabel,
    country: countryLabel,
    latitude,
    longitude,
    timezone: forecast.timezone || timezoneHint || 'UTC',
    current: {
      temperatureC: forecast.current.temperature_2m,
      apparentTemperatureC: forecast.current.apparent_temperature,
      humidity: forecast.current.relative_humidity_2m,
      windSpeedKmh: forecast.current.wind_speed_10m,
      weatherCode: forecast.current.weather_code,
      condition: WMO_CONDITIONS[forecast.current.weather_code] ?? 'Variable conditions',
      isDay: forecast.current.is_day === 1,
    },
    daily: forecast.daily.time.map((date, idx) => ({
      date,
      tempMaxC: forecast.daily.temperature_2m_max[idx],
      tempMinC: forecast.daily.temperature_2m_min[idx],
      weatherCode: forecast.daily.weather_code[idx],
      condition: WMO_CONDITIONS[forecast.daily.weather_code[idx]] ?? 'Variable',
      precipitationProb: forecast.daily.precipitation_probability_max?.[idx] ?? 0,
    })),
    provider: 'Open-Meteo API',
    lastUpdated: new Date().toISOString(),
    cached: false,
  };
}

export async function fetchWeatherForCity(rawCity: string): Promise<WeatherResult> {
  const city = rawCity.trim().slice(0, 100);
  if (!city) {
    throw new Error('City name is required');
  }
  const cacheKey = `weather:${city.toLowerCase()}`;
  const existing = cache.get(cacheKey) as CacheRecord<WeatherResult> | undefined;
  if (existing && existing.expiresAt > Date.now()) {
    return { ...existing.data, cached: true };
  }

  const start = Date.now();
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoRes = await fetchWithRetry(geoUrl);
    const geoData = (await geoRes.json()) as {
      results?: Array<{
        name: string;
        country?: string;
        latitude: number;
        longitude: number;
        timezone?: string;
      }>;
    };

    const place = geoData.results?.[0];
    if (!place) {
      throw new Error(`No location found matching "${city}"`);
    }

    const result = await fetchOpenMeteoForecast(
      place.latitude,
      place.longitude,
      place.name,
      place.country || '',
      place.timezone,
    );

    cache.set(cacheKey, {
      data: result,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + 15 * 60 * 1000,
      provider: 'Open-Meteo API',
    });

    recordSyncLog({
      provider: 'Open-Meteo API',
      dataset: 'weather',
      status: 'success',
      recordsSynced: 1 + result.daily.length,
      durationMs: Date.now() - start,
    });

    return result;
  } catch (err) {
    recordSyncLog({
      provider: 'Open-Meteo API',
      dataset: 'weather',
      status: 'error',
      recordsSynced: 0,
      durationMs: Date.now() - start,
      errorMessage: err instanceof Error ? err.message : 'Weather sync error',
    });
    if (existing) {
      return { ...existing.data, cached: true, staleFallback: true };
    }
    throw err;
  }
}

export async function fetchWeatherForCoordinates(rawLat: number, rawLon: number): Promise<WeatherResult> {
  if (!Number.isFinite(rawLat) || !Number.isFinite(rawLon) || rawLat < -90 || rawLat > 90 || rawLon < -180 || rawLon > 180) {
    throw new Error('Valid latitude (-90..90) and longitude (-180..180) are required');
  }

  const lat = Number(rawLat.toFixed(3));
  const lon = Number(rawLon.toFixed(3));
  const cacheKey = `weather:coords:${lat},${lon}`;
  const existing = cache.get(cacheKey) as CacheRecord<WeatherResult> | undefined;
  if (existing && existing.expiresAt > Date.now()) {
    return { ...existing.data, cached: true };
  }

  const start = Date.now();
  try {
    let cityLabel = `Local (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`;
    let countryLabel = '';
    try {
      const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10`;
      const revRes = await fetchWithRetry(revUrl, 0, 3500);
      const revJson = (await revRes.json()) as {
        address?: {
          city?: string;
          town?: string;
          village?: string;
          municipality?: string;
          state?: string;
          country?: string;
        };
      };
      const addr = revJson.address;
      if (addr) {
        cityLabel = addr.city || addr.town || addr.village || addr.municipality || addr.state || cityLabel;
        countryLabel = addr.country || '';
      }
    } catch {
      // Optional reverse-geocode name lookup; coordinates remain authoritative for Open-Meteo
    }

    const result = await fetchOpenMeteoForecast(lat, lon, cityLabel, countryLabel);

    cache.set(cacheKey, {
      data: result,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + 15 * 60 * 1000,
      provider: 'Open-Meteo API',
    });

    recordSyncLog({
      provider: 'Open-Meteo API',
      dataset: 'weather',
      status: 'success',
      recordsSynced: 1 + result.daily.length,
      durationMs: Date.now() - start,
    });

    return result;
  } catch (err) {
    recordSyncLog({
      provider: 'Open-Meteo API',
      dataset: 'weather',
      status: 'error',
      recordsSynced: 0,
      durationMs: Date.now() - start,
      errorMessage: err instanceof Error ? err.message : 'Coordinate weather sync error',
    });
    if (existing) {
      return { ...existing.data, cached: true, staleFallback: true };
    }
    throw err;
  }
}

export interface CurrencyRatesResult {
  base: string;
  rates: Record<string, number>;
  history?: Array<{ date: string; rate: number }>;
  target?: string;
  provider: string;
  lastUpdated: string;
  cached: boolean;
  staleFallback?: boolean;
}

export async function fetchCurrencyRates(
  rawBase = 'USD',
  rawTarget?: string,
  forceRefresh = false,
): Promise<CurrencyRatesResult> {
  const base = rawBase.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'USD';
  const target = rawTarget ? rawTarget.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) : undefined;
  const cacheKey = `currency:${base}:${target ?? 'ALL'}`;
  const existing = cache.get(cacheKey) as CacheRecord<CurrencyRatesResult> | undefined;

  if (!forceRefresh && existing && existing.expiresAt > Date.now()) {
    return { ...existing.data, cached: true };
  }

  const start = Date.now();
  try {
    // Primary: Open Exchange Rates free endpoint supports 160+ world currencies
    const res = await fetchWithRetry(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`);
    const json = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };

    if (json.result !== 'success' || !json.rates) {
      throw new Error(`Currency provider unavailable for base ${base}`);
    }

    let history: Array<{ date: string; rate: number }> | undefined;
    if (target && target !== base) {
      try {
        const end = new Date();
        const startDate = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
        const startStr = startDate.toISOString().slice(0, 10);
        const endStr = end.toISOString().slice(0, 10);
        const histRes = await fetchWithRetry(
          `https://api.frankfurter.app/${startStr}..${endStr}?from=${encodeURIComponent(base)}&to=${encodeURIComponent(target)}`,
          1,
          5000,
        );
        const histJson = (await histRes.json()) as {
          rates?: Record<string, Record<string, number>>;
        };
        if (histJson.rates) {
          history = Object.entries(histJson.rates)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, obj]) => ({
              date,
              rate: obj[target] ?? 0,
            }))
            .filter((item) => item.rate > 0);
        }
      } catch {
        // Historical chart is optional for non-ECB currencies; live rates still succeed
      }
    }

    const result: CurrencyRatesResult = {
      base,
      rates: json.rates,
      history,
      target,
      provider: history ? 'Open ER-API + Frankfurter ECB' : 'Open ER-API',
      lastUpdated: json.time_last_update_utc ? new Date(json.time_last_update_utc).toISOString() : new Date().toISOString(),
      cached: false,
    };

    cache.set(cacheKey, {
      data: result,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + 30 * 60 * 1000,
      provider: result.provider,
    });

    recordSyncLog({
      provider: result.provider,
      dataset: 'currency',
      status: 'success',
      recordsSynced: Object.keys(result.rates).length,
      durationMs: Date.now() - start,
    });

    return result;
  } catch (err) {
    recordSyncLog({
      provider: 'Open ER-API',
      dataset: 'currency',
      status: 'error',
      recordsSynced: 0,
      durationMs: Date.now() - start,
      errorMessage: err instanceof Error ? err.message : 'Currency sync error',
    });
    if (existing) {
      return { ...existing.data, cached: true, staleFallback: true };
    }
    throw err;
  }
}

export interface CountrySummary {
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

export async function fetchCountries(forceRefresh = false): Promise<{
  countries: CountrySummary[];
  provider: string;
  lastUpdated: string;
  cached: boolean;
  staleFallback?: boolean;
}> {
  const cacheKey = 'countries:all';
  const existing = cache.get(cacheKey) as
    | CacheRecord<{ countries: CountrySummary[]; provider: string; lastUpdated: string }>
    | undefined;
  if (!forceRefresh && existing && existing.expiresAt > Date.now()) {
    return { ...existing.data, cached: true };
  }

  const start = Date.now();
  try {
    const res = await fetchWithRetry(
      'https://restcountries.com/v3.1/all?fields=name,cca2,cca3,capital,region,subregion,population,languages,currencies,flags,timezones,latlng,area',
      2,
      10000,
    );
    const raw = (await res.json()) as Array<{
      name: { common: string; official: string };
      cca2: string;
      cca3: string;
      capital?: string[];
      region: string;
      subregion?: string;
      population: number;
      area?: number;
      languages?: Record<string, string>;
      currencies?: Record<string, { name: string; symbol?: string }>;
      flags?: { svg?: string; png?: string };
      timezones?: string[];
      latlng?: [number, number];
    }>;

    const countries: CountrySummary[] = raw
      .map((c) => ({
        name: c.name.common,
        officialName: c.name.official,
        cca2: c.cca2,
        cca3: c.cca3,
        capital: c.capital?.[0] || 'N/A',
        region: c.region || 'Other',
        subregion: c.subregion || '',
        population: c.population || 0,
        area: c.area || 0,
        languages: c.languages ? Object.values(c.languages) : [],
        currencies: c.currencies
          ? Object.entries(c.currencies).map(([code, v]) => ({
              code,
              name: v.name,
              symbol: v.symbol || code,
            }))
          : [],
        flagSvg: c.flags?.svg || c.flags?.png || '',
        timezones: c.timezones || ['UTC'],
        latlng: (c.latlng && c.latlng.length === 2 ? [c.latlng[0], c.latlng[1]] : [0, 0]) as [number, number],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const payload = {
      countries,
      provider: 'REST Countries v3.1',
      lastUpdated: new Date().toISOString(),
    };

    cache.set(cacheKey, {
      data: payload,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      provider: payload.provider,
    });

    recordSyncLog({
      provider: payload.provider,
      dataset: 'countries',
      status: 'success',
      recordsSynced: countries.length,
      durationMs: Date.now() - start,
    });

    return { ...payload, cached: false };
  } catch (err) {
    recordSyncLog({
      provider: 'REST Countries v3.1',
      dataset: 'countries',
      status: 'error',
      recordsSynced: 0,
      durationMs: Date.now() - start,
      errorMessage: err instanceof Error ? err.message : 'Countries sync error',
    });
    if (existing) {
      return { ...existing.data, cached: true, staleFallback: true };
    }
    throw err;
  }
}

export interface HolidayItem {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  global: boolean;
  types: string[];
}

export async function fetchPublicHolidays(
  rawCountryCode: string,
  year: number,
): Promise<{
  countryCode: string;
  year: number;
  holidays: HolidayItem[];
  provider: string;
  lastUpdated: string;
  cached: boolean;
  staleFallback?: boolean;
}> {
  const countryCode = rawCountryCode.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  if (countryCode.length !== 2) {
    throw new Error('Valid 2-letter ISO country code is required');
  }
  const safeYear = Math.min(2035, Math.max(2000, Math.floor(year)));
  const cacheKey = `holidays:${countryCode}:${safeYear}`;
  const existing = cache.get(cacheKey) as
    | CacheRecord<{ countryCode: string; year: number; holidays: HolidayItem[]; provider: string; lastUpdated: string }>
    | undefined;
  if (existing && existing.expiresAt > Date.now()) {
    return { ...existing.data, cached: true };
  }

  const start = Date.now();
  try {
    const res = await fetchWithRetry(
      `https://date.nager.at/api/v3/PublicHolidays/${safeYear}/${encodeURIComponent(countryCode)}`,
    );
    if (res.status === 204) {
      return {
        countryCode,
        year: safeYear,
        holidays: [],
        provider: 'Nager.Date Public Holiday API',
        lastUpdated: new Date().toISOString(),
        cached: false,
      };
    }
    const holidays = (await res.json()) as HolidayItem[];
    const payload = {
      countryCode,
      year: safeYear,
      holidays: Array.isArray(holidays) ? holidays : [],
      provider: 'Nager.Date Public Holiday API',
      lastUpdated: new Date().toISOString(),
    };

    cache.set(cacheKey, {
      data: payload,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + 12 * 60 * 60 * 1000,
      provider: payload.provider,
    });

    recordSyncLog({
      provider: payload.provider,
      dataset: 'holidays',
      status: 'success',
      recordsSynced: payload.holidays.length,
      durationMs: Date.now() - start,
    });

    return { ...payload, cached: false };
  } catch (err) {
    recordSyncLog({
      provider: 'Nager.Date Public Holiday API',
      dataset: 'holidays',
      status: 'error',
      recordsSynced: 0,
      durationMs: Date.now() - start,
      errorMessage: err instanceof Error ? err.message : 'Holidays sync error',
    });
    if (existing) {
      return { ...existing.data, cached: true, staleFallback: true };
    }
    throw err;
  }
}

let syncTimer: NodeJS.Timeout | null = null;

export function startScheduledSync() {
  if (syncTimer) return;
  // Warm critical global datasets silently in background on startup
  void Promise.allSettled([
    fetchCurrencyRates('USD', 'EUR'),
    fetchCountries(),
    fetchWeatherForCity('London'),
    fetchPublicHolidays('US', new Date().getUTCFullYear()),
  ]);

  // Periodic background synchronization every 30 minutes
  syncTimer = setInterval(() => {
    void Promise.allSettled([
      fetchCurrencyRates('USD', 'EUR', true),
      fetchCountries(true),
    ]);
  }, 30 * 60 * 1000);
}

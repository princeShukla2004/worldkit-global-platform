import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatLocaleCurrency,
  formatLocaleDateTime,
  formatLocaleNumber,
  getLocaleCode,
} from '../i18n/translations';
import { CopyButton } from './TimeDateTools';

const MAJOR_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD', 'CHF', 'CNY', 'SGD', 'AED', 'BRL'];
const PRESET_AMOUNTS = [10, 100, 1000, 10000];

export function CurrencyConverterTool() {
  const { language } = useApp();
  const locale = getLocaleCode(language);
  const [amount, setAmount] = useState('100');
  const [base, setBase] = useState('USD');
  const [target, setTarget] = useState('EUR');
  const [rates, setRates] = useState<Record<string, number>>({});
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [provider, setProvider] = useState<string>('');
  const [staleFallback, setStaleFallback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currencyNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: 'currency' });
    } catch {
      return null;
    }
  }, [locale]);

  const getCurrencyLabel = (code: string) => {
    try {
      const name = currencyNames?.of(code);
      return name && name !== code ? `${code} — ${name}` : code;
    } catch {
      return code;
    }
  };

  const loadRates = async (baseCode: string, force = false) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/world/currency?base=${encodeURIComponent(baseCode)}&target=${encodeURIComponent(target)}${force ? '&refresh=1' : ''}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load rates');
      setRates(data.rates || {});
      setLastUpdated(data.lastUpdated || '');
      setProvider(data.provider || 'Live FX API');
      setStaleFallback(Boolean(data.staleFallback));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load exchange rates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRates(base);
  }, [base]);

  const numAmount = Math.max(0, Number(amount) || 0);
  const rate = rates[target] ?? 0;
  const converted = numAmount * rate;
  const availableCodes = Object.keys(rates).length > 0 ? Object.keys(rates).sort() : MAJOR_CURRENCIES;
  const crossRateCodes = ['USD', 'EUR', 'GBP', 'JPY', 'INR', 'AED']
    .filter((c) => c !== base && rates[c] !== undefined)
    .slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Amount</label>
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">From</label>
          <select
            value={base}
            onChange={(e) => setBase(e.target.value)}
            aria-label="From currency"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            {availableCodes.map((c) => (
              <option key={c} value={c}>
                {getCurrencyLabel(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => {
              setBase(target);
              setTarget(base);
            }}
            aria-label="Swap currencies"
            className="rounded-lg border border-slate-300 dark:border-slate-700 p-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <div className="flex-1 min-w-0">
            <label className="block text-xs text-slate-500 mb-1">To</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              aria-label="To currency"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {availableCodes.map((c) => (
                <option key={c} value={c}>
                  {getCurrencyLabel(c)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() => loadRates(base, true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Rate</span>
        </button>
      </div>

      {/* Quick Amount Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">Quick amount:</span>
        {PRESET_AMOUNTS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setAmount(String(preset))}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
              Number(amount) === preset
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {preset.toLocaleString()}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          {error} — Try Refresh Rate, or use offline unit converters while upstream free FX limits reset.
        </div>
      )}

      <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            1 {base} = {rate ? formatLocaleNumber(rate, language, 5) : '—'} {target}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {rate ? formatLocaleCurrency(converted, target, language) : error ? 'Unavailable' : 'Loading...'}
          </p>
          {lastUpdated && (
            <p className="mt-1 text-[11px] text-slate-500">
              {staleFallback ? 'Cached fallback · ' : ''}Source: {provider} · Updated {formatLocaleDateTime(lastUpdated, language)}
            </p>
          )}
        </div>
        {rate > 0 && <CopyButton text={converted.toFixed(4)} />}
      </div>

      {crossRateCodes.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Major rates for {formatLocaleCurrency(numAmount || 1, base, language)} (click to select target)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {crossRateCodes.map((code) => {
              const r = rates[code];
              const isSelected = code === target;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setTarget(code)}
                  className={`rounded-xl border p-3 text-start transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-blue-500/40'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{code}</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums truncate">
                    {formatLocaleNumber((numAmount || 1) * r, language, 2)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface LinearUnitSpec {
  id: string;
  label: string;
  toBase: number;
}

function LinearUnitConverter({
  units,
  defaultFrom,
  defaultTo,
}: {
  units: LinearUnitSpec[];
  defaultFrom: string;
  defaultTo: string;
}) {
  const { language } = useApp();
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);

  const num = Number(val);
  const fromUnit = units.find((u) => u.id === from) || units[0];
  const toUnit = units.find((u) => u.id === to) || units[1];
  const result = Number.isFinite(num) ? (num * fromUnit.toBase) / toUnit.toBase : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Value</label>
          <input
            type="number"
            step="any"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">From Unit</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">To Unit</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{toUnit.label}</p>
          <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatLocaleNumber(result, language, 6)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
          >
            Swap
          </button>
          <CopyButton text={String(result)} />
        </div>
      </div>
    </div>
  );
}

export function LengthConverterTool() {
  return (
    <LinearUnitConverter
      defaultFrom="km"
      defaultTo="mi"
      units={[
        { id: 'mm', label: 'Millimeters (mm)', toBase: 0.001 },
        { id: 'cm', label: 'Centimeters (cm)', toBase: 0.01 },
        { id: 'm', label: 'Meters (m)', toBase: 1 },
        { id: 'km', label: 'Kilometers (km)', toBase: 1000 },
        { id: 'in', label: 'Inches (in)', toBase: 0.0254 },
        { id: 'ft', label: 'Feet (ft)', toBase: 0.3048 },
        { id: 'yd', label: 'Yards (yd)', toBase: 0.9144 },
        { id: 'mi', label: 'Miles (mi)', toBase: 1609.344 },
        { id: 'nmi', label: 'Nautical Miles (nmi)', toBase: 1852 },
      ]}
    />
  );
}

export function WeightConverterTool() {
  return (
    <LinearUnitConverter
      defaultFrom="kg"
      defaultTo="lb"
      units={[
        { id: 'mg', label: 'Milligrams (mg)', toBase: 0.000001 },
        { id: 'g', label: 'Grams (g)', toBase: 0.001 },
        { id: 'kg', label: 'Kilograms (kg)', toBase: 1 },
        { id: 't', label: 'Metric Tons (t)', toBase: 1000 },
        { id: 'oz', label: 'Ounces (oz)', toBase: 0.028349523125 },
        { id: 'lb', label: 'Pounds (lb)', toBase: 0.45359237 },
        { id: 'st', label: 'Stones (st)', toBase: 6.35029318 },
      ]}
    />
  );
}

export function TemperatureConverterTool() {
  const [val, setVal] = useState('25');
  const [from, setFrom] = useState<'C' | 'F' | 'K' | 'R'>('C');
  const num = Number(val);

  const toCelsius = (v: number, unit: 'C' | 'F' | 'K' | 'R') => {
    if (unit === 'C') return v;
    if (unit === 'F') return ((v - 32) * 5) / 9;
    if (unit === 'K') return v - 273.15;
    return ((v - 491.67) * 5) / 9;
  };

  const c = Number.isFinite(num) ? toCelsius(num, from) : 0;
  const f = (c * 9) / 5 + 32;
  const k = c + 273.15;
  const r = ((c + 273.15) * 9) / 5;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
        <input
          type="number"
          step="any"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
        />
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value as 'C' | 'F' | 'K' | 'R')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
        >
          <option value="C">Celsius (°C)</option>
          <option value="F">Fahrenheit (°F)</option>
          <option value="K">Kelvin (K)</option>
          <option value="R">Rankine (°R)</option>
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Celsius (°C)', value: c.toFixed(2) },
          { label: 'Fahrenheit (°F)', value: f.toFixed(2) },
          { label: 'Kelvin (K)', value: k.toFixed(2) },
          { label: 'Rankine (°R)', value: r.toFixed(2) },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpeedConverterTool() {
  return (
    <LinearUnitConverter
      defaultFrom="kmh"
      defaultTo="mph"
      units={[
        { id: 'ms', label: 'Meters / second (m/s)', toBase: 1 },
        { id: 'kmh', label: 'Kilometers / hour (km/h)', toBase: 1 / 3.6 },
        { id: 'mph', label: 'Miles / hour (mph)', toBase: 0.44704 },
        { id: 'kn', label: 'Knots (kn)', toBase: 0.514444 },
        { id: 'mach', label: 'Mach (Sea Level)', toBase: 340.29 },
      ]}
    />
  );
}

export function DataStorageConverterTool() {
  return (
    <LinearUnitConverter
      defaultFrom="gb"
      defaultTo="gib"
      units={[
        { id: 'b', label: 'Bytes (B)', toBase: 1 },
        { id: 'kb', label: 'Kilobytes (KB, 10³)', toBase: 1e3 },
        { id: 'mb', label: 'Megabytes (MB, 10⁶)', toBase: 1e6 },
        { id: 'gb', label: 'Gigabytes (GB, 10⁹)', toBase: 1e9 },
        { id: 'tb', label: 'Terabytes (TB, 10¹²)', toBase: 1e12 },
        { id: 'pb', label: 'Petabytes (PB, 10¹⁵)', toBase: 1e15 },
        { id: 'kib', label: 'Kibibytes (KiB, 2¹⁰)', toBase: 1024 },
        { id: 'mib', label: 'Mebibytes (MiB, 2²⁰)', toBase: 1048576 },
        { id: 'gib', label: 'Gibibytes (GiB, 2³⁰)', toBase: 1073741824 },
      ]}
    />
  );
}

export function TimeUnitConverterTool() {
  return (
    <LinearUnitConverter
      defaultFrom="hr"
      defaultTo="s"
      units={[
        { id: 'ms', label: 'Milliseconds (ms)', toBase: 0.001 },
        { id: 's', label: 'Seconds (s)', toBase: 1 },
        { id: 'min', label: 'Minutes (min)', toBase: 60 },
        { id: 'hr', label: 'Hours (hr)', toBase: 3600 },
        { id: 'day', label: 'Days (24h)', toBase: 86400 },
        { id: 'wk', label: 'Weeks (7d)', toBase: 604800 },
        { id: 'mo', label: 'Months (avg 30.44d)', toBase: 2629746 },
        { id: 'yr', label: 'Years (365.25d)', toBase: 31557600 },
      ]}
    />
  );
}

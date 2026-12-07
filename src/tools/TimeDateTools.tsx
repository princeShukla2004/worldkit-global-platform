import { useEffect, useMemo, useState } from 'react';
import { Copy, Play, Pause, RotateCcw, Plus, Trash2, Check, Sun, Moon, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLocaleCode } from '../i18n/translations';

const COMMON_TIMEZONES = [
  { label: 'UTC (Coordinated Universal Time)', tz: 'UTC' },
  { label: 'New York (Eastern Time)', tz: 'America/New_York' },
  { label: 'San Francisco / Los Angeles (Pacific)', tz: 'America/Los_Angeles' },
  { label: 'Chicago (Central Time)', tz: 'America/Chicago' },
  { label: 'São Paulo (Brasília)', tz: 'America/Sao_Paulo' },
  { label: 'London (GMT/BST)', tz: 'Europe/London' },
  { label: 'Paris / Berlin (CET/CEST)', tz: 'Europe/Berlin' },
  { label: 'Cairo (EET)', tz: 'Africa/Cairo' },
  { label: 'Nairobi (EAT)', tz: 'Africa/Nairobi' },
  { label: 'Dubai (GST)', tz: 'Asia/Dubai' },
  { label: 'New Delhi / Mumbai (IST)', tz: 'Asia/Kolkata' },
  { label: 'Singapore (SGT)', tz: 'Asia/Singapore' },
  { label: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
  { label: 'Seoul (KST)', tz: 'Asia/Seoul' },
  { label: 'Sydney (AEST/AEDT)', tz: 'Australia/Sydney' },
];

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

function getZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const val = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
  const h = val('hour') === 24 ? 0 : val('hour');
  const asUtc = Date.UTC(val('year'), val('month') - 1, val('day'), h, val('minute'), val('second'));
  return Math.round((asUtc - date.getTime()) / 60000);
}

function formatRelativeDiff(diffMinutes: number): string {
  if (diffMinutes === 0) return 'Same as local';
  const sign = diffMinutes > 0 ? '+' : '-';
  const abs = Math.abs(diffMinutes);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins === 0 ? `${sign}${hrs}h vs local` : `${sign}${hrs}h ${mins}m vs local`;
}

export function WorldClockTool() {
  const { language } = useApp();
  const locale = getLocaleCode(language);
  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(true);
  const [cities, setCities] = useState<string[]>([
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo',
    'Asia/Kolkata',
    'Australia/Sydney',
  ]);
  const [addTz, setAddTz] = useState('Europe/Berlin');

  const localTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    [],
  );

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const addCity = () => {
    if (!cities.includes(addTz)) {
      setCities((prev) => [...prev, addTz]);
    }
  };

  const localOffsetMins = getZoneOffsetMinutes(now, localTz);
  const localTimeStr = new Intl.DateTimeFormat(locale, {
    timeZone: localTz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  }).format(now);
  const localDateStr = new Intl.DateTimeFormat(locale, {
    timeZone: localTz,
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(now);

  return (
    <div className="space-y-5">
      {/* Local Time Summary + Controls */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your Local Time · {localTz}
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {localTimeStr}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400">{localDateStr}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setUse24Hour(true)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                use24Hour ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              24h
            </button>
            <button
              type="button"
              onClick={() => setUse24Hour(false)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                !use24Hour ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              12h
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={addTz}
          onChange={(e) => setAddTz(e.target.value)}
          aria-label="Choose timezone to add"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
        >
          {COMMON_TIMEZONES.map((z) => (
            <option key={z.tz} value={z.tz}>
              {z.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={addCity}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Clock</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cities.map((tz) => {
          const timeStr = new Intl.DateTimeFormat(locale, {
            timeZone: tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: !use24Hour,
          }).format(now);
          const dateStr = new Intl.DateTimeFormat(locale, {
            timeZone: tz,
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          }).format(now);
          const tzOffsetLabel =
            new Intl.DateTimeFormat('en-US', {
              timeZone: tz,
              timeZoneName: 'shortOffset',
            })
              .formatToParts(now)
              .find((p) => p.type === 'timeZoneName')?.value || tz;

          const hourNum = Number(
            new Intl.DateTimeFormat('en-US', {
              timeZone: tz,
              hour: 'numeric',
              hour12: false,
            }).format(now),
          );
          const isDaylight = hourNum >= 6 && hourNum < 19;
          const diffMins = getZoneOffsetMinutes(now, tz) - localOffsetMins;

          return (
            <div
              key={tz}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                    {tz.split('/').pop()?.replace(/_/g, ' ') || tz}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tzOffsetLabel} · {formatRelativeDiff(diffMins)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {isDaylight ? (
                    <Sun className="h-3.5 w-3.5 text-amber-500" aria-label="Daytime" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-indigo-400" aria-label="Nighttime" />
                  )}
                  {cities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setCities((prev) => prev.filter((c) => c !== tz))}
                      aria-label={`Remove ${tz}`}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                  {timeStr}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {dateStr}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TimezoneConverterTool() {
  const { language } = useApp();
  const locale = getLocaleCode(language);
  const [dateTime, setDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [fromTz, setFromTz] = useState('America/New_York');
  const [toTz, setToTz] = useState('Asia/Tokyo');

  const converted = useMemo(() => {
    if (!dateTime) return null;
    try {
      const [datePart, timePart] = dateTime.split('T');
      const [y, m, d] = datePart.split('-').map(Number);
      const [hh, mm] = timePart.split(':').map(Number);
      const utcGuess = new Date(Date.UTC(y, m - 1, d, hh, mm));
      // Calculate source timezone offset at utcGuess
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: fromTz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(utcGuess);
      const getPart = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
      const tzDateAsUtc = Date.UTC(
        getPart('year'),
        getPart('month') - 1,
        getPart('day'),
        getPart('hour') === 24 ? 0 : getPart('hour'),
        getPart('minute'),
      );
      const offsetMs = tzDateAsUtc - utcGuess.getTime();
      const actualInstant = new Date(utcGuess.getTime() - offsetMs);

      return new Intl.DateTimeFormat(locale, {
        timeZone: toTz,
        dateStyle: 'full',
        timeStyle: 'medium',
      }).format(actualInstant);
    } catch {
      return null;
    }
  }, [dateTime, fromTz, toTz, locale]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Date &amp; Time
          </label>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            From Timezone
          </label>
          <select
            value={fromTz}
            onChange={(e) => setFromTz(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            {COMMON_TIMEZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            To Timezone
          </label>
          <select
            value={toTz}
            onChange={(e) => setToTz(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          >
            {COMMON_TIMEZONES.map((z) => (
              <option key={z.tz} value={z.tz}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Converted Local Time ({toTz})</p>
          <p className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
            {converted || 'Enter a valid date and time'}
          </p>
        </div>
        {converted && <CopyButton text={converted} />}
      </div>
    </div>
  );
}

export function MeetingPlannerTool() {
  const [zones, setZones] = useState(['America/New_York', 'Europe/London', 'Asia/Kolkata']);
  const [selectedHourUtc, setSelectedHourUtc] = useState(14);
  const [newZone, setNewZone] = useState('Asia/Tokyo');

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getLocalHour = (utcHour: number, tz: string) => {
    const base = new Date();
    base.setUTCHours(utcHour, 0, 0, 0);
    const h = Number(
      new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: 'numeric',
        hour12: false,
      }).format(base),
    );
    return h === 24 ? 0 : h;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={newZone}
          onChange={(e) => setNewZone(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
        >
          {COMMON_TIMEZONES.map((z) => (
            <option key={z.tz} value={z.tz}>
              {z.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (zones.length < 5 && !zones.includes(newZone)) {
              setZones((prev) => [...prev, newZone]);
            }
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          Add Location (max 5)
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <th className="p-3 text-start font-semibold text-slate-700 dark:text-slate-200">City / Zone</th>
              {hours.map((h) => (
                <th key={h} className="p-1.5 text-center font-mono text-slate-500">
                  {String(h).padStart(2, '0')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {zones.map((tz) => (
              <tr key={tz} className="border-b border-slate-200 dark:border-slate-800/70">
                <td className="p-3 font-medium text-slate-900 dark:text-white whitespace-nowrap flex items-center justify-between gap-2">
                  <span>{tz.split('/').pop()?.replace(/_/g, ' ')}</span>
                  {zones.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setZones((prev) => prev.filter((z) => z !== tz))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </td>
                {hours.map((h) => {
                  const localH = getLocalHour(h, tz);
                  const isWork = localH >= 9 && localH <= 17;
                  const isSelected = h === selectedHourUtc;
                  return (
                    <td key={h} className="p-1 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedHourUtc(h)}
                        className={`w-7 h-7 rounded font-mono text-[11px] tabular-nums transition-colors ${
                          isSelected
                            ? 'ring-2 ring-blue-500 bg-blue-600 text-white font-semibold'
                            : isWork
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                        }`}
                      >
                        {String(localH).padStart(2, '0')}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Green cells mark 09:00–17:00 business hours. Selected slot:{' '}
        <span className="font-mono font-semibold text-slate-900 dark:text-white">
          {String(selectedHourUtc).padStart(2, '0')}:00 UTC
        </span>
      </p>
    </div>
  );
}

export function DateCalculatorTool() {
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [baseDate, setBaseDate] = useState('2026-12-07');
  const [offsetDays, setOffsetDays] = useState(45);

  const diff = useMemo(() => {
    const a = new Date(startDate);
    const b = new Date(endDate);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const ms = Math.abs(b.getTime() - a.getTime());
    const days = Math.round(ms / (1000 * 60 * 60 * 24));
    const weeks = (days / 7).toFixed(1);
    return { days, weeks, hours: days * 24 };
  }, [startDate, endDate]);

  const shiftedDate = useMemo(() => {
    const d = new Date(baseDate);
    if (Number.isNaN(d.getTime())) return '—';
    d.setUTCDate(d.getUTCDate() + Number(offsetDays || 0));
    return d.toISOString().slice(0, 10);
  }, [baseDate, offsetDays]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
          Difference Between Two Dates
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        {diff && (
          <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-3 text-sm space-y-1">
            <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
              {diff.days} days
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {diff.weeks} weeks · {diff.hours.toLocaleString()} hours
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
          Add or Subtract Days
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Base Date</label>
            <input
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Days (+/-)</label>
            <input
              type="number"
              value={offsetDays}
              onChange={(e) => setOffsetDays(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Result Date</p>
            <p className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">{shiftedDate}</p>
          </div>
          <CopyButton text={shiftedDate} />
        </div>
      </div>
    </div>
  );
}

export function AgeCalculatorTool() {
  const [birthDate, setBirthDate] = useState('1998-06-15');

  const stats = useMemo(() => {
    const dob = new Date(birthDate);
    const today = new Date();
    if (Number.isNaN(dob.getTime()) || dob > today) return null;

    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((today.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
    const nextBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBday < today) nextBday.setFullYear(today.getFullYear() + 1);
    const daysToNext = Math.ceil((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return { years, months, days, totalDays, daysToNext };
  }, [birthDate]);

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
          Date of Birth
        </label>
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
        />
      </div>

      {stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <p className="text-xs text-slate-500">Exact Age</p>
            <p className="mt-1 font-display text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {stats.years}y {stats.months}m {stats.days}d
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <p className="text-xs text-slate-500">Total Days Lived</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {stats.totalDays.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <p className="text-xs text-slate-500">Next Birthday In</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {stats.daysToNext} days
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-rose-500">Please select a valid birth date in the past.</p>
      )}
    </div>
  );
}

export function CountdownTimerTool() {
  const [minutesInput, setMinutesInput] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      // Gentle Web Audio chime
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.7);
      } catch {
        // Audio context blocked
      }
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [running, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Minutes:
          <input
            type="number"
            min={1}
            max={999}
            value={minutesInput}
            onChange={(e) => {
              const v = Math.max(1, Math.min(999, Number(e.target.value) || 1));
              setMinutesInput(v);
              if (!running) setSecondsLeft(v * 60);
            }}
            className="ms-2 w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-white"
          />
        </label>
        <div className="flex gap-2">
          {[1, 5, 15, 25].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setRunning(false);
                setMinutesInput(preset);
                setSecondsLeft(preset * 60);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {preset}m
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-8 text-center">
        <div className="font-mono text-5xl sm:text-6xl font-bold text-white tabular-nums tracking-tight">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(minutesInput * 60);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CalendarTool() {
  const { language } = useApp();
  const locale = getLocaleCode(language);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday first

  const cells: Array<number | null> = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(firstDay);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{monthTitle}</h4>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (month === 0) {
                setMonth(11);
                setYear((y) => y - 1);
              } else setMonth((m) => m - 1);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => {
              setYear(today.getFullYear());
              setMonth(today.getMonth());
            }}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              if (month === 11) {
                setMonth(0);
                setYear((y) => y + 1);
              } else setMonth((m) => m + 1);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} className="py-2 font-semibold text-slate-500">
            {d}
          </div>
        ))}
        {cells.map((day, idx) => {
          const isToday =
            day !== null &&
            year === today.getFullYear() &&
            month === today.getMonth() &&
            day === today.getDate();
          return (
            <div
              key={idx}
              className={`h-11 flex items-center justify-center rounded-lg font-mono tabular-nums ${
                day === null
                  ? 'bg-transparent'
                  : isToday
                    ? 'bg-blue-600 text-white font-bold'
                    : 'border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              {day ?? ''}
            </div>
          );
        })}
      </div>
    </div>
  );
}

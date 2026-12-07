import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  CheckSquare,
  Wrench,
  ArrowRightLeft,
  GraduationCap,
  Sliders,
  ArrowRight,
} from 'lucide-react';
import { useApp, type DashboardWidgetId } from '../context/AppContext';
import { TOOLS_CATALOG } from '../tools/toolsRegistry';
import { formatLocaleDateTime, formatLocaleNumber, getLocaleCode } from '../i18n/translations';
import { WeatherWidget } from '../components/WeatherWidget';

export function DashboardPage() {
  const { user, setAuthModalOpen, language, workspace, saveWorkspace } = useApp();
  const locale = getLocaleCode(language);
  const cfg = workspace.dashboardConfig;

  const [now, setNow] = useState(() => new Date());
  const [fxRate, setFxRate] = useState<number | null>(null);
  const [fxUpdated, setFxUpdated] = useState('');
  const [fxStale, setFxStale] = useState(false);
  const [fxErr, setFxErr] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadFx = () => {
    if (cfg.baseCurrency === cfg.targetCurrency) {
      setFxRate(1);
      setFxErr(false);
      return;
    }
    setFxErr(false);
    fetch(`/api/world/currency?base=${cfg.baseCurrency}&target=${cfg.targetCurrency}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unavailable'))))
      .then((d) => {
        if (d?.rates?.[cfg.targetCurrency]) {
          setFxRate(d.rates[cfg.targetCurrency]);
          setFxUpdated(d.lastUpdated || '');
          setFxStale(Boolean(d.staleFallback));
        } else {
          setFxErr(true);
        }
      })
      .catch(() => setFxErr(true));
  };

  useEffect(() => {
    loadFx();
  }, [cfg.baseCurrency, cfg.targetCurrency]);

  const toggleTask = async (id: string) => {
    await saveWorkspace({
      tasks: workspace.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    });
  };

  const enabledWidgets = cfg.widgets.filter((w) => w.enabled);
  const padCls = cfg.density === 'compact' ? 'p-4' : 'p-6';

  const renderWidget = (id: DashboardWidgetId) => {
    if (id === 'weather') {
      return (
        <WeatherWidget
          key={id}
          compact
          defaultCity={cfg.weatherCity || 'London'}
          className="md:col-span-2"
        />
      );
    }

    if (id === 'clock') {
      const zones = [
        { label: 'Local Time', tz: Intl.DateTimeFormat().resolvedOptions().timeZone },
        { label: 'UTC', tz: 'UTC' },
        { label: 'London', tz: 'Europe/London' },
        { label: 'Tokyo', tz: 'Asia/Tokyo' },
      ];
      return (
        <div key={id} className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${padCls} space-y-3`}>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Global Time Watch</span>
            <Clock className="h-4 w-4 text-sky-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {zones.map((z) => {
              const formatted = new Intl.DateTimeFormat(locale, {
                timeZone: z.tz,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              }).format(now);
              return (
                <div key={z.label}>
                  <p className="text-[11px] text-slate-500 truncate">{z.label}</p>
                  <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">{formatted}</p>
                </div>
              );
            })}
          </div>
          <Link to="/tools?tool=world-clock" className="block text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Full World Clock →
          </Link>
        </div>
      );
    }

    if (id === 'tasks') {
      const openTasks = workspace.tasks.slice(0, 4);
      return (
        <div key={id} className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${padCls} flex flex-col justify-between space-y-3`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Daily Tasks ({workspace.tasks.filter((t) => !t.completed).length} pending)</span>
              <CheckSquare className="h-4 w-4 text-emerald-500" />
            </div>
            {openTasks.length === 0 ? (
              <p className="text-xs text-slate-500">No tasks added yet. Plan your day in Personal Productivity.</p>
            ) : (
              <ul className="space-y-1.5">
                {openTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => void toggleTask(t.id)}
                      className="h-3.5 w-3.5 accent-blue-600"
                    />
                    <span className={`truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {t.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/productivity" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Open Productivity Suite →
          </Link>
        </div>
      );
    }

    if (id === 'tools') {
      const saved = (user?.savedTools || [])
        .map((slug) => TOOLS_CATALOG.find((t) => t.slug === slug))
        .filter(Boolean)
        .slice(0, 4);
      return (
        <div key={id} className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${padCls} flex flex-col justify-between space-y-3`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Saved Tools</span>
              <Wrench className="h-4 w-4 text-violet-500" />
            </div>
            {saved.length === 0 ? (
              <p className="text-xs text-slate-500">
                {user ? 'Save favorite utilities inside the Tools directory to pin them here.' : 'Sign in and bookmark favorite utilities to pin shortcuts here.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-1.5">
                {saved.map((tool) => (
                  <Link
                    key={tool!.slug}
                    to={`/tools?tool=${tool!.slug}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs hover:border-blue-500"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">{tool!.name}</span>
                    <ArrowRight className="h-3 w-3 text-blue-500" />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link to="/tools" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Browse 35+ Tools →
          </Link>
        </div>
      );
    }

    if (id === 'currency') {
      return (
        <div key={id} className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${padCls} flex flex-col justify-between space-y-3`}>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Currency Watch ({cfg.baseCurrency} → {cfg.targetCurrency})</span>
            <ArrowRightLeft className="h-4 w-4 text-amber-500" />
          </div>
          {fxRate !== null ? (
            <div>
              <p className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {formatLocaleNumber(fxRate, language, 4)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                1 {cfg.baseCurrency} = {formatLocaleNumber(fxRate, language, 4)} {cfg.targetCurrency}
              </p>
              {fxUpdated && (
                <p className="mt-2 text-[11px] text-slate-400">
                  {fxStale ? 'Cached fallback · ' : ''}Updated {formatLocaleDateTime(fxUpdated, language)}
                </p>
              )}
            </div>
          ) : fxErr ? (
            <div className="space-y-2">
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Live FX feed temporarily unavailable.
              </p>
              <button type="button" onClick={loadFx} className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Retry rate fetch
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Loading ECB currency rate...</p>
          )}
          <Link to="/world?tab=currency" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Open Currency Analytics →
          </Link>
        </div>
      );
    }

    // learning
    return (
      <div key={id} className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] ${padCls} flex flex-col justify-between space-y-3`}>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Learning Progress</span>
          <GraduationCap className="h-4 w-4 text-indigo-500" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2">
            <p className="font-mono text-lg font-bold tabular-nums">{workspace.learningProgress.quizHistory.length}</p>
            <p className="text-[10px] text-slate-500">Quizzes</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2">
            <p className="font-mono text-lg font-bold tabular-nums">{workspace.learningProgress.masteredVocabIds.length}</p>
            <p className="text-[10px] text-slate-500">Vocab</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2">
            <p className="font-mono text-lg font-bold tabular-nums">{workspace.learningProgress.completedArticleSlugs.length}</p>
            <p className="text-[10px] text-slate-500">Articles</p>
          </div>
        </div>
        <Link to="/learning" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
          Continue Learning →
        </Link>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 08 · My Daily Dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            {user ? `${user.fullName}'s Daily Dashboard` : 'My Daily Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Your customized live weather, global clocks, daily tasks, pinned utilities, FX watch, and learning summary.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!user && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Sign In to Sync Layout
            </button>
          )}
          <Link
            to="/workspace"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Customize Widgets</span>
          </Link>
        </div>
      </div>

      {enabledWidgets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-10 text-center space-y-3">
          <p className="text-sm text-slate-500">All dashboard widgets are currently hidden.</p>
          <Link to="/workspace" className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
            Enable Widgets in Custom Workspace
          </Link>
        </div>
      ) : (
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${cfg.density === 'compact' ? 'gap-4' : 'gap-6'}`}>
          {enabledWidgets.map((w) => renderWidget(w.id))}
        </div>
      )}
    </div>
  );
}

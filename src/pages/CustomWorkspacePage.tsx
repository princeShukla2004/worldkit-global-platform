import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sliders, ArrowUp, ArrowDown, Save, RotateCcw, Lock } from 'lucide-react';
import {
  DEFAULT_WIDGETS,
  useApp,
  type DashboardWidgetConfig,
} from '../context/AppContext';

export function CustomWorkspacePage() {
  const { user, setAuthModalOpen, workspace, saveWorkspace } = useApp();
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>(workspace.dashboardConfig.widgets);
  const [density, setDensity] = useState<'comfortable' | 'compact'>(workspace.dashboardConfig.density);
  const [weatherCity, setWeatherCity] = useState(workspace.dashboardConfig.weatherCity);
  const [baseCurrency, setBaseCurrency] = useState(workspace.dashboardConfig.baseCurrency);
  const [targetCurrency, setTargetCurrency] = useState(workspace.dashboardConfig.targetCurrency);
  const [focusMinutes, setFocusMinutes] = useState(workspace.dashboardConfig.focusMinutes);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const dc = workspace.dashboardConfig;
    setWidgets(dc.widgets);
    setDensity(dc.density);
    setWeatherCity(dc.weatherCity);
    setBaseCurrency(dc.baseCurrency);
    setTargetCurrency(dc.targetCurrency);
    setFocusMinutes(dc.focusMinutes);
  }, [workspace.dashboardConfig]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-8 text-center space-y-4">
          <Lock className="h-8 w-8 text-blue-500 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Sign In to Customize Your Workspace
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Arrange dashboard widgets, toggle modules, set default weather cities and currency pairs, and save your personal workspace configuration.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Sign In or Use Demo Account
          </button>
        </div>
      </div>
    );
  }

  const moveWidget = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= widgets.length) return;
    const next = [...widgets];
    [next[idx], next[target]] = [next[target], next[idx]];
    setWidgets(next);
  };

  const toggleWidget = (idx: number) => {
    setWidgets((prev) =>
      prev.map((w, i) => (i === idx ? { ...w, enabled: !w.enabled } : w)),
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setError('');
    try {
      await saveWorkspace({
        dashboardConfig: {
          density,
          weatherCity: weatherCity.trim() || 'London',
          baseCurrency,
          targetCurrency,
          focusMinutes,
          widgets,
        },
      });
      setStatusMsg('Workspace layout & defaults saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save workspace configuration.');
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = async () => {
    const defaults = {
      density: 'comfortable' as const,
      weatherCity: 'London',
      baseCurrency: 'USD',
      targetCurrency: 'EUR',
      focusMinutes: 25,
      widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })),
    };
    setWidgets(defaults.widgets);
    setDensity(defaults.density);
    setWeatherCity(defaults.weatherCity);
    setBaseCurrency(defaults.baseCurrency);
    setTargetCurrency(defaults.targetCurrency);
    setFocusMinutes(defaults.focusMinutes);
    await saveWorkspace({ dashboardConfig: defaults });
    setStatusMsg('Reset workspace to default widget arrangement.');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 10 · Custom Workspace</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Custom Workspace &amp; Widget Arrangement
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure widget visibility, display order, layout density, and default telemetry feeds for My Daily Dashboard.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          View My Daily Dashboard →
        </Link>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Widget Order & Visibility */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="h-4 w-4 text-blue-500" />
            <span>Dashboard Widgets &amp; Order</span>
          </h2>

          <ul className="space-y-2.5">
            {widgets.map((w, idx) => (
              <li
                key={w.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs"
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={w.enabled}
                    onChange={() => toggleWidget(idx)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span className="font-semibold text-slate-900 dark:text-white">{w.label}</span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveWidget(idx, -1)}
                    aria-label={`Move ${w.label} up`}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:text-blue-500 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === widgets.length - 1}
                    onClick={() => moveWidget(idx, 1)}
                    aria-label={`Move ${w.label} down`}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:text-blue-500 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Right: Preferences & Telemetry Defaults */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Layout &amp; Telemetry Defaults
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Dashboard Density</label>
              <select
                value={density}
                onChange={(e) => setDensity(e.target.value as 'comfortable' | 'compact')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 mb-1">Default Weather City</label>
              <input
                type="text"
                value={weatherCity}
                onChange={(e) => setWeatherCity(e.target.value)}
                placeholder="London, Tokyo, New York..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">Base Currency</label>
                <select
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
                >
                  {['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Target Currency</label>
                <select
                  value={targetCurrency}
                  onChange={(e) => setTargetCurrency(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
                >
                  {['EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD', 'CHF', 'USD'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1">Default Focus Timer (minutes)</label>
              <input
                type="number"
                min={5}
                max={90}
                value={focusMinutes}
                onChange={(e) => setFocusMinutes(Number(e.target.value) || 25)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Workspace'}</span>
            </button>
            <button
              type="button"
              onClick={() => void resetDefaults()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}

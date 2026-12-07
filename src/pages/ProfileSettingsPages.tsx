import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, type SupportedLanguage } from '../i18n/translations';
import { TOOLS_CATALOG } from '../tools/toolsRegistry';

function AuthGate({ title }: { title: string }) {
  const { setAuthModalOpen, signInDemo } = useApp();
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
      <Shield className="h-10 w-10 text-blue-500 mx-auto" />
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Sign in to manage your saved tools, bookmarked articles, and personal workspace preferences.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white"
        >
          Sign In / Sign Up
        </button>
        <button
          type="button"
          onClick={() => signInDemo()}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-medium"
        >
          Demo Member (Alex Mercer)
        </button>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, verifyEmail } = useApp();
  if (!user) return <AuthGate title="Member Profile" />;

  const savedToolItems = TOOLS_CATALOG.filter((t) => user.savedTools.includes(t.slug));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold capitalize">Free Edition · {user.role}</p>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">{user.fullName}</h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user.emailVerified ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
              <CheckCircle2 className="h-4 w-4" /> Email Verified
            </span>
          ) : (
            <button
              type="button"
              onClick={verifyEmail}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Verify Email Now
            </button>
          )}
          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            My Daily Dashboard
          </Link>
          <Link
            to="/workspace"
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Custom Workspace
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Saved Tools ({savedToolItems.length})
          </h2>
          {savedToolItems.length === 0 ? (
            <p className="text-xs text-slate-500">No saved tools yet. Save tools from the Tools directory.</p>
          ) : (
            <ul className="space-y-2">
              {savedToolItems.map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/tools?tool=${t.slug}`}
                    className="block rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-medium hover:border-blue-500"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Bookmarked Articles ({user.bookmarks.length})
          </h2>
          {user.bookmarks.length === 0 ? (
            <p className="text-xs text-slate-500">No bookmarked articles yet. Bookmark guides in the Learning Hub.</p>
          ) : (
            <ul className="space-y-2">
              {user.bookmarks.map((slug) => (
                <li key={slug}>
                  <Link
                    to={`/resources/${slug}`}
                    className="block rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm font-medium hover:border-blue-500 truncate"
                  >
                    {slug.replace(/-/g, ' ')}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const {
    user,
    theme,
    setTheme,
    language,
    setLanguage,
    reducedMotion,
    setReducedMotion,
    updatePreferences,
  } = useApp();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [currency, setCurrency] = useState(user?.preferences.preferredCurrency || 'USD');
  const [savedNotice, setSavedNotice] = useState('');

  if (!user) return <AuthGate title="Account Settings" />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePreferences({
      fullName,
      theme,
      language,
      reducedMotion,
      preferredCurrency: currency,
    });
    setSavedNotice('Preferences updated.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Personalization &amp; Accessibility</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize your interface theme, preferred language (including Arabic RTL), default currency, and reduced-motion accessibility.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Display Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Theme</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Default Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {['USD', 'EUR', 'GBP', 'JPY', 'INR', 'CAD', 'AUD'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
          />
          <span>Enable Reduced Motion (minimizes 3D rotation &amp; UI transitions)</span>
        </label>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Save Preferences
          </button>
          {savedNotice && <span className="text-xs text-emerald-500">{savedNotice}</span>}
        </div>
      </form>
    </div>
  );
}

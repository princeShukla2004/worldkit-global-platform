import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Globe,
  Menu,
  Moon,
  Sun,
  X,
  User,
  LogOut,
  Settings,
  Bookmark,
  ChevronDown,
  FileText,
  Plane,
  PenTool,
  CheckSquare,
  GraduationCap,
  Newspaper,
  Map as MapIcon,
  LayoutDashboard,
  Mic,
  Sliders,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../i18n/translations';
import { WorldkitLogo } from './WorldkitLogo';
import { AuthModal } from './AuthModal';

export const EXPANSION_MODULES = [
  { to: '/dashboard', label: 'My Daily Dashboard', desc: 'Customizable personal telemetry & widgets', icon: LayoutDashboard },
  { to: '/documents', label: 'AI Document Intelligence', desc: 'PDF chat, notes, OCR & document compare', icon: FileText },
  { to: '/writing', label: 'AI Writing Studio', desc: 'Emails, grammar, resumes & cover letters', icon: PenTool },
  { to: '/voice-ai', label: 'Voice AI', desc: 'Multilingual speech-to-text & neural TTS', icon: Mic },
  { to: '/travel', label: 'Global Travel Assistant', desc: 'Itineraries, FX budget & official visa links', icon: Plane },
  { to: '/productivity', label: 'Personal Productivity', desc: 'Tasks, notes, habits, timer & goals', icon: CheckSquare },
  { to: '/learning', label: 'Learning Hub', desc: 'Quizzes, vocabulary flashcards & guides', icon: GraduationCap },
  { to: '/news', label: 'Global News & Discover', desc: 'Verified international RSS news feeds', icon: Newspaper },
  { to: '/knowledge-map', label: 'World Knowledge Map', desc: 'Interactive cultures, geography & comparison', icon: MapIcon },
  { to: '/workspace', label: 'Custom Workspace', desc: 'Arrange widgets, density & dashboard defaults', icon: Sliders },
] as const;

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    user,
    signOut,
    setAuthModalOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [modulesOpen, setModulesOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t.navHome },
    { to: '/tools', label: t.navTools },
    { to: '/world', label: t.navWorld },
    { to: '/ai-assistant', label: t.navAI },
  ];

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#050814] dark:text-slate-100 transition-colors duration-200">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#050814]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8 h-16">
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
            <WorldkitLogo size="md" animated />
          </Link>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-blue-600 dark:border-blue-400 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Modules Mega-Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setModulesOpen((v) => !v);
                  setLangOpen(false);
                  setUserMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>Modules</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${modulesOpen ? 'rotate-180' : ''}`} />
              </button>

              {modulesOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setModulesOpen(false)} />
                  <div className="absolute start-1/2 -translate-x-1/2 mt-3 w-[560px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1328] p-3 shadow-2xl z-50">
                    <div className="grid grid-cols-2 gap-1.5">
                      {EXPANSION_MODULES.map((mod) => {
                        const Icon = mod.icon;
                        return (
                          <Link
                            key={mod.to}
                            to={mod.to}
                            onClick={() => setModulesOpen(false)}
                            className="flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                          >
                            <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {mod.label}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {mod.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-2 text-xs">
                      <Link
                        to="/resources"
                        onClick={() => setModulesOpen(false)}
                        className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
                      >
                        Editorial Articles &amp; Guides →
                      </Link>
                      <Link
                        to="/free-tier"
                        onClick={() => setModulesOpen(false)}
                        className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        Free Stack &amp; Limits
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Zone 3: Primary Action & Compact Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Language Dropdown */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setUserMenuOpen(false);
                  setModulesOpen(false);
                }}
                aria-label="Select language"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>{currentLang.code.toUpperCase()}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
              {langOpen && (
                <div className="absolute end-0 mt-2 w-44 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1328] p-1.5 shadow-xl z-50">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLanguage(l.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs text-start transition-colors ${
                        language === l.code
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{l.nativeName}</span>
                      <span className="font-mono opacity-75">{l.code.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
            </button>

            {/* Primary CTA: Sign In or User Menu */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((v) => !v);
                    setLangOpen(false);
                    setModulesOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[110px] truncate">{user.fullName}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute end-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1328] p-1.5 shadow-xl z-50">
                    <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.fullName}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/dashboard');
                      }}
                      className="mt-1 w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-blue-500" />
                      <span>My Daily Dashboard</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/workspace');
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Custom Workspace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Profile &amp; Saved</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Account Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        signOut();
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                {t.signIn}
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070B19] px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                ...navItems,
                { to: '/weather', label: 'Weather' },
                { to: '/resources', label: t.navResources },
                { to: '/free-tier', label: t.navPricing },
                { to: '/about', label: t.navAbout },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Modules &amp; Workspaces
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {EXPANSION_MODULES.map((m) => (
                  <Link
                    key={m.to}
                    to={m.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 truncate"
                  >
                    {m.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    language === l.code
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {l.nativeName}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Professional Global Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#040711] text-slate-600 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-3">
              <WorldkitLogo size="md" animated={false} />
              <p className="text-sm leading-relaxed max-w-sm text-slate-600 dark:text-slate-400">
                One World. One Platform. Practical everyday tools, verified global telemetry, educational resources, and intelligent AI assistance built for people everywhere.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500 pt-1">
                Founded &amp; Created by <span className="font-medium text-slate-800 dark:text-slate-200">Prince Kumar</span>
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <h4 className="font-display font-semibold text-slate-900 dark:text-white">AI &amp; Productivity</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/documents" className="hover:text-blue-600 dark:hover:text-blue-400">AI Document Intelligence</Link></li>
                <li><Link to="/writing" className="hover:text-blue-600 dark:hover:text-blue-400">AI Writing Studio</Link></li>
                <li><Link to="/voice-ai" className="hover:text-blue-600 dark:hover:text-blue-400">Voice AI</Link></li>
                <li><Link to="/productivity" className="hover:text-blue-600 dark:hover:text-blue-400">Personal Productivity</Link></li>
                <li><Link to="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">My Daily Dashboard</Link></li>
                <li><Link to="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400">Custom Workspace</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm">
              <h4 className="font-display font-semibold text-slate-900 dark:text-white">Global &amp; Learning</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/tools" className="hover:text-blue-600 dark:hover:text-blue-400">35+ Daily Utilities</Link></li>
                <li><Link to="/travel" className="hover:text-blue-600 dark:hover:text-blue-400">Global Travel Assistant</Link></li>
                <li><Link to="/knowledge-map" className="hover:text-blue-600 dark:hover:text-blue-400">World Knowledge Map</Link></li>
                <li><Link to="/news" className="hover:text-blue-600 dark:hover:text-blue-400">Global News &amp; Discover</Link></li>
                <li><Link to="/learning" className="hover:text-blue-600 dark:hover:text-blue-400">Interactive Learning Hub</Link></li>
                <li><Link to="/world" className="hover:text-blue-600 dark:hover:text-blue-400">World Telemetry</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm">
              <h4 className="font-display font-semibold text-slate-900 dark:text-white">Company &amp; Legal</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/free-tier" className="hover:text-blue-600 dark:hover:text-blue-400">Free Stack &amp; Limits</Link></li>
                <li><Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400">About WORLDKIT</Link></li>
                <li><Link to="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">Contact</Link></li>
                <li><Link to="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-400">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getUTCFullYear()} WORLDKIT. All rights reserved.</p>
            <p>Prince Kumar · Founder &amp; Creator of WORLDKIT</p>
          </div>
        </div>
      </footer>

      <AuthModal />
    </div>
  );
}

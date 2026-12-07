import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Calculator,
  Clock,
  Coins,
  FileText,
  LayoutGrid,
  PanelLeft,
  QrCode,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS_CATALOG, type ToolCategoryId } from '../tools/toolsRegistry';
import { ToolRenderer } from '../tools/ToolRenderer';
import { useApp } from '../context/AppContext';

const ESSENTIAL_TOOLS: Array<{ slug: string; icon: LucideIcon; subtitle: string }> = [
  { slug: 'world-clock', icon: Clock, subtitle: 'Global IANA cities' },
  { slug: 'currency-converter', icon: Coins, subtitle: 'Live FX rates' },
  { slug: 'scientific-calculator', icon: Calculator, subtitle: 'Trig, logs & powers' },
  { slug: 'word-counter', icon: FileText, subtitle: 'Words & top terms' },
  { slug: 'qr-code-generator', icon: QrCode, subtitle: 'PNG & SVG export' },
];

export function ToolsPage() {
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, toggleSavedTool } = useApp();

  const mappedCategory: ToolCategoryId | 'all' = useMemo(() => {
    if (!routeCategory) return 'all';
    if (routeCategory === 'converters') return 'currency';
    if (['time', 'currency', 'calculators', 'text', 'pdf'].includes(routeCategory)) {
      return routeCategory as ToolCategoryId;
    }
    return 'all';
  }, [routeCategory]);

  const [activeCategory, setActiveCategory] = useState<ToolCategoryId | 'all'>(mappedCategory);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [layoutMode, setLayoutMode] = useState<'workspace' | 'grid'>('workspace');

  useEffect(() => {
    setActiveCategory(mappedCategory);
  }, [mappedCategory]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const catOk = activeCategory === 'all' || tool.category === activeCategory;
      const qOk =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCategory, search]);

  const requestedSlug = searchParams.get('tool');
  const activeTool =
    filteredTools.find((t) => t.slug === requestedSlug) ||
    (activeCategory === 'all' && !search.trim()
      ? TOOLS_CATALOG.find((t) => t.slug === requestedSlug)
      : undefined) ||
    filteredTools[0] ||
    TOOLS_CATALOG[0];

  const selectTool = (slug: string, switchToWorkspace = false) => {
    setSearchParams({ tool: slug });
    if (switchToWorkspace) setLayoutMode('workspace');
  };

  const handleCategoryChange = (cat: ToolCategoryId | 'all') => {
    setActiveCategory(cat);
    const firstInCat =
      cat === 'all' ? TOOLS_CATALOG[0] : TOOLS_CATALOG.find((t) => t.category === cat);
    if (firstInCat) {
      setSearchParams({ tool: firstInCat.slug });
    }
  };

  const isSaved = user?.savedTools.includes(activeTool.slug) ?? false;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            {TOOLS_CATALOG.length} Working Utilities
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white text-balance">
            WORLDKIT Global Tools
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select any tool below to run calculations, conversions, text analysis, or local document tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tools..."
              aria-label="Filter tools"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1224] ps-9 pe-3 py-2 text-sm text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
          </div>

          <div
            role="group"
            aria-label="Layout view"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('workspace')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layoutMode === 'workspace'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
              <span>Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                layoutMode === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* Essential 5 Tools Quick-Launch Grid */}
      <section aria-labelledby="essential-tools-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="essential-tools-heading"
            className="font-display text-sm font-semibold text-slate-900 dark:text-white"
          >
            Essential Tools
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            5 core daily utilities
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ESSENTIAL_TOOLS.map((item) => {
            const tool = TOOLS_CATALOG.find((t) => t.slug === item.slug);
            if (!tool) return null;
            const Icon = item.icon;
            const isActive = activeTool.slug === tool.slug && layoutMode === 'workspace';
            return (
              <button
                key={tool.slug}
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearch('');
                  selectTool(tool.slug, true);
                }}
                className={`group flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'border-blue-600 bg-blue-600/10 dark:bg-blue-500/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] hover:border-blue-500/50'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    isActive
                      ? 'border-blue-500/40 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {tool.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeCategory === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
          }`}
        >
          All Tools ({TOOLS_CATALOG.length})
        </button>
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === cat.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid Directory Mode OR Workspace Split */}
      {layoutMode === 'grid' ? (
        <section className="space-y-4">
          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No tools matched "{search}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('all');
                }}
                className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => (
                <button
                  key={tool.slug}
                  type="button"
                  onClick={() => selectTool(tool.slug, true)}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 text-start hover:border-blue-500/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tool.categoryLabel}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Open tool →
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Directory */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-3 max-h-[680px] overflow-y-auto space-y-1">
            {filteredTools.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">No tools matched "{search}".</p>
            ) : (
              filteredTools.map((tool) => {
                const selected = tool.slug === activeTool.slug;
                return (
                  <button
                    key={tool.slug}
                    type="button"
                    onClick={() => selectTool(tool.slug)}
                    className={`w-full text-start rounded-xl px-3.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold truncate">
                        {tool.name}
                      </span>
                      <span
                        className={`text-[11px] shrink-0 ${
                          selected ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {tool.categoryLabel.split(' ')[0]}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-xs line-clamp-1 ${
                        selected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tool.description}
                    </p>
                  </button>
                );
              })
            )}
          </aside>

          {/* Active Tool Panel */}
          <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  {activeTool.categoryLabel}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {activeTool.name}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {activeTool.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleSavedTool(activeTool.slug)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isSaved ? 'Saved' : 'Save Tool'}</span>
              </button>
            </div>

            <ToolRenderer slug={activeTool.slug} />
          </section>
        </div>
      )}
    </div>
  );
}

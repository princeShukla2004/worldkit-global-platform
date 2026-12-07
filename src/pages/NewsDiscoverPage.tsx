import React, { useCallback, useEffect, useState } from 'react';
import { Newspaper, RefreshCw, ExternalLink, Sparkles, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocaleDateTime } from '../i18n/translations';

interface NewsArticle {
  id: string;
  title: string;
  link: string;
  summary: string;
  source: string;
  category: 'world' | 'science' | 'technology' | 'events';
  publishedAt: string;
}

export function NewsDiscoverPage() {
  const { authToken, language } = useApp();
  const [category, setCategory] = useState<'all' | 'world' | 'science' | 'technology' | 'events'>('all');
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [lastUpdated, setLastUpdated] = useState('');
  const [sourcesChecked, setSourcesChecked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Per-article AI context brief state
  const [briefId, setBriefId] = useState<string | null>(null);
  const [briefText, setBriefText] = useState('');
  const [briefBusy, setBriefBusy] = useState(false);

  const loadNews = useCallback(async (cat: string, searchQuery: string, force = false) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ category: cat });
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (force) params.set('refresh', '1');
      const res = await fetch(`/api/news?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to fetch news feeds.');
      setArticles(data.articles || []);
      setLastUpdated(data.lastUpdated || '');
      setSourcesChecked(data.sourcesChecked || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load verified news.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews(category, query, false);
  }, [category, loadNews]);

  const loadContextBrief = async (article: NewsArticle) => {
    setBriefId(article.id);
    setBriefText('');
    setBriefBusy(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          language,
          messages: [
            {
              role: 'user',
              content: `Provide concise background context (historical, scientific, or policy context) to help a general reader understand this news headline and summary. Do not invent facts beyond established background knowledge.\n\nSource: ${article.source}\nHeadline: ${article.title}\nSummary: ${article.summary}`,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to generate context brief.');
      setBriefText(data.reply);
    } catch (err) {
      setBriefText(err instanceof Error ? err.message : 'Context brief unavailable.');
    } finally {
      setBriefBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 06 · Verified RSS Feeds</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Global News &amp; Discover
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live dispatches from verified international, science, technology, and UN public RSS feeds with full source attribution.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadNews(category, query, true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Feeds</span>
        </button>
      </div>

      {/* Category Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
          {[
            { id: 'all', label: 'All Feeds' },
            { id: 'world', label: 'World News' },
            { id: 'science', label: 'Science' },
            { id: 'technology', label: 'Technology' },
            { id: 'events', label: 'International Events' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id as typeof category)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                category === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadNews(category, query, false);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter headlines or source..."
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 ps-8 pe-3 py-2 text-xs w-56"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Attribution Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-b border-slate-200 dark:border-slate-800 pb-3">
        <span>
          Sources: {sourcesChecked.length > 0 ? sourcesChecked.join(' · ') : 'BBC World, BBC Science, BBC Tech, NASA, UN News'}
        </span>
        {lastUpdated && <span>Synced {formatLocaleDateTime(lastUpdated, language)}</span>}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 h-44 animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-10 text-center text-sm text-slate-500">
          No news articles matched your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((art) => (
            <article
              key={art.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 flex flex-col justify-between space-y-4 hover:border-blue-500/60 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{art.source}</span>
                  <span className="capitalize">{art.category}</span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {art.title}
                </h2>
                {art.summary && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {art.summary}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    {art.publishedAt ? new Date(art.publishedAt).toLocaleDateString() : 'Recent'}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void loadContextBrief(art)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Context Brief</span>
                    </button>
                    {art.link && (
                      <a
                        href={art.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span>Read Source</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {briefId === art.id && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {briefBusy ? (
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Newspaper className="h-3.5 w-3.5" /> Generating neutral background context...
                      </span>
                    ) : (
                      briefText
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

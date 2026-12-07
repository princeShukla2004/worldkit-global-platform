import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ArrowLeft, ExternalLink, Plus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocaleDate } from '../i18n/translations';
import { useSeoArticle } from '../components/SeoManager';

interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string[];
  category: string;
  coverImage: string;
  readingTimeMinutes: number;
  status: 'published' | 'scheduled' | 'draft';
  featured: boolean;
  publishedAt: string;
  updatedAt: string;
  references: Array<{ title: string; url: string }>;
}

export function ResourcesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { user, authToken, toggleBookmark, language } = useApp();

  const [categories, setCategories] = useState<string[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<{ article: Article; related: Article[] } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailMissing, setDetailMissing] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useSeoArticle(slug, detail?.article, detailMissing);

  // Admin CMS drawer state
  const [cmsOpen, setCmsOpen] = useState(false);
  const [cmsTitle, setCmsTitle] = useState('');
  const [cmsSummary, setCmsSummary] = useState('');
  const [cmsCategory, setCmsCategory] = useState('Technology');
  const [cmsBody, setCmsBody] = useState('');
  const [cmsStatus, setCmsStatus] = useState<'published' | 'scheduled' | 'draft'>('published');
  const [cmsMsg, setCmsMsg] = useState('');

  const loadList = () => {
    setLoading(true);
    const headers: Record<string, string> = authToken ? { Authorization: `Bearer ${authToken}` } : {};
    const url = user?.role === 'admin' ? '/api/articles?includeAll=1' : '/api/articles';
    fetch(url, { headers })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Failed'))))
      .then((d) => {
        setCategories(d.categories || []);
        setArticles(d.articles || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadList();
  }, [user?.role, authToken]);

  useEffect(() => {
    if (!slug) {
      setDetail(null);
      setDetailMissing(false);
      setDetailLoading(false);
      return;
    }
    setDetailLoading(true);
    setDetailMissing(false);
    const headers: Record<string, string> = authToken ? { Authorization: `Bearer ${authToken}` } : {};
    fetch(`/api/articles/${encodeURIComponent(slug)}`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.article) {
          setDetail(d);
        } else {
          setDetail(null);
          setDetailMissing(true);
        }
      })
      .catch(() => {
        setDetail(null);
        setDetailMissing(true);
      })
      .finally(() => setDetailLoading(false));
  }, [slug, authToken]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = activeCategory === 'All' || a.category === activeCategory;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [articles, activeCategory, search]);

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setCmsMsg('');
    const res = await fetch('/api/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: cmsTitle,
        summary: cmsSummary,
        category: cmsCategory,
        content: cmsBody,
        status: cmsStatus,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCmsMsg(data.error || 'Failed to publish');
      return;
    }
    setCmsTitle('');
    setCmsSummary('');
    setCmsBody('');
    setCmsMsg('Article saved to CMS store.');
    loadList();
  };

  if (slug && detailLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 text-sm text-slate-500">
        Loading article...
      </div>
    );
  }

  if (slug && detailMissing) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Article Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The requested educational guide could not be found or is not currently published.
        </p>
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Browse All Resources</span>
        </Link>
      </div>
    );
  }

  if (slug && detail) {
    const { article, related } = detail;
    const isBookmarked = user?.bookmarks.includes(article.slug) ?? false;

    return (
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Learning Hub</span>
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {article.category} · {article.readingTimeMinutes} min read · Published{' '}
              {formatLocaleDate(article.publishedAt, language)} · Updated{' '}
              {formatLocaleDate(article.updatedAt, language)}
            </p>
            <button
              type="button"
              onClick={() => toggleBookmark(article.slug)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isBookmarked
                  ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
            {article.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{article.summary}</p>
        </header>

        <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
          {!brokenImages[article.id] ? (
            <img
              src={article.coverImage}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={() => setBrokenImages((prev) => ({ ...prev, [article.id]: true }))}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex flex-col justify-end p-6 bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 text-white">
              <p className="text-xs text-blue-300 font-semibold">{article.category}</p>
              <p className="font-display text-xl font-bold mt-1">{article.title}</p>
            </div>
          )}
        </div>

        <div className="space-y-5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {article.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {article.references.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1224] p-5 space-y-2">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Reliable References
            </h2>
            <ul className="space-y-1.5 text-xs">
              {article.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>{ref.title}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {related.length > 0 && (
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/resources/${r.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-blue-500 transition-colors"
                >
                  <p className="text-[11px] text-slate-500">{r.category} · {r.readingTimeMinutes} min read</p>
                  <p className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-white">{r.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Educational Knowledge Base</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Learning &amp; Resource Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Original guides on technology, artificial intelligence, science, productivity, digital skills, and personal finance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1224] ps-9 pe-3 py-2 text-sm"
            />
          </div>
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setCmsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>CMS Publisher</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin CMS Panel (visible only to signed-in admins) */}
      {cmsOpen && user?.role === 'admin' && (
        <form
          onSubmit={handleCreateArticle}
          className="rounded-2xl border border-blue-500/40 bg-white dark:bg-[#0B1224] p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Publish or Schedule New Resource Article
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={cmsTitle}
              onChange={(e) => setCmsTitle(e.target.value)}
              placeholder="Article Title"
              className="md:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={cmsCategory}
              onChange={(e) => setCmsCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            value={cmsSummary}
            onChange={(e) => setCmsSummary(e.target.value)}
            placeholder="Concise editorial summary"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            required
            value={cmsBody}
            onChange={(e) => setCmsBody(e.target.value)}
            placeholder="Write paragraphs separated by blank lines..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={cmsStatus}
              onChange={(e) => setCmsStatus(e.target.value as 'published' | 'scheduled' | 'draft')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="published">Publish Immediately</option>
              <option value="scheduled">Scheduled Queue</option>
              <option value="draft">Save Draft</option>
            </select>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
              Save Article
            </button>
          </div>
          {cmsMsg && <p className="text-xs text-emerald-500">{cmsMsg}</p>}
        </form>
      )}

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-1.5">
        {['All', ...categories].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading educational resources...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art) => {
            const bookmarked = user?.bookmarks.includes(art.slug) ?? false;
            return (
              <div
                key={art.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <Link to={`/resources/${art.slug}`} className="block aspect-video bg-slate-900 overflow-hidden">
                    {!brokenImages[art.id] ? (
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [art.id]: true }))}
                        className="h-full w-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col justify-end p-4 bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 text-white">
                        <p className="text-[11px] text-blue-300 font-semibold">{art.category}</p>
                      </div>
                    )}
                  </Link>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{art.category} · {art.readingTimeMinutes} min read</span>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(art.slug)}
                        aria-label={`Bookmark ${art.title}`}
                        className={bookmarked ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 hover:text-blue-500'}
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                    </div>
                    <Link to={`/resources/${art.slug}`}>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 leading-snug">
                        {art.title}
                      </h2>
                    </Link>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{art.summary}</p>
                  </div>
                </div>
                <div className="px-5 pb-4 pt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Updated {formatLocaleDate(art.updatedAt, language)}</span>
                  <Link to={`/resources/${art.slug}`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                    Read article →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type NewsCategory = 'world' | 'science' | 'technology' | 'events';

export interface NewsArticleItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  category: NewsCategory;
  publishedAt: string;
}

interface FeedSource {
  id: string;
  source: string;
  category: NewsCategory;
  url: string;
}

// Strictly allowlisted public RSS feeds (no arbitrary user-supplied URLs)
const VERIFIED_FEEDS: FeedSource[] = [
  {
    id: 'bbc-world',
    source: 'BBC World News',
    category: 'world',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  },
  {
    id: 'bbc-science',
    source: 'BBC Science & Environment',
    category: 'science',
    url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
  },
  {
    id: 'bbc-tech',
    source: 'BBC Technology',
    category: 'technology',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
  },
  {
    id: 'nasa-news',
    source: 'NASA Breaking News',
    category: 'science',
    url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss',
  },
  {
    id: 'un-news',
    source: 'UN News Global',
    category: 'events',
    url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
  },
];

interface CachedNews {
  articles: NewsArticleItem[];
  lastUpdated: string;
  sourcesChecked: string[];
  failedSources: string[];
  expiresAt: number;
}

let newsCache: CachedNews | null = null;

function decodeEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });
}

function stripTags(html: string): string {
  return decodeEntities(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match ? match[1] : '';
}

function sanitizeHttpUrl(raw: string): string | null {
  const cleaned = decodeEntities(raw).trim();
  try {
    const u = new URL(cleaned);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

function parseRssXml(xml: string, feed: FeedSource): NewsArticleItem[] {
  const items: NewsArticleItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (const block of itemMatches.slice(0, 12)) {
    const title = stripTags(extractTag(block, 'title'));
    const rawLink = extractTag(block, 'link');
    const link = sanitizeHttpUrl(rawLink);
    const description = stripTags(extractTag(block, 'description'));
    const pubRaw = stripTags(extractTag(block, 'pubDate'));
    const parsedDate = pubRaw ? new Date(pubRaw) : null;
    const publishedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : new Date().toISOString();

    if (!title || !link) continue;

    items.push({
      id: `${feed.id}-${Buffer.from(link).toString('base64url').slice(0, 18)}`,
      title: title.slice(0, 220),
      summary: (description || title).slice(0, 320),
      link,
      source: feed.source,
      category: feed.category,
      publishedAt,
    });
  }
  return items;
}

export async function fetchVerifiedNews(force = false): Promise<{
  articles: NewsArticleItem[];
  lastUpdated: string;
  sourcesChecked: string[];
  failedSources: string[];
  cached: boolean;
}> {
  if (!force && newsCache && newsCache.expiresAt > Date.now()) {
    return {
      articles: newsCache.articles,
      lastUpdated: newsCache.lastUpdated,
      sourcesChecked: newsCache.sourcesChecked,
      failedSources: newsCache.failedSources,
      cached: true,
    };
  }

  const results = await Promise.allSettled(
    VERIFIED_FEEDS.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'WORLDKIT/1.0 (+https://worldkit.app)' },
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) throw new Error(`${feed.source} HTTP ${res.status}`);
      const xml = await res.text();
      return { feed, items: parseRssXml(xml, feed) };
    }),
  );

  const allArticles: NewsArticleItem[] = [];
  const sourcesChecked: string[] = [];
  const failedSources: string[] = [];

  results.forEach((res, idx) => {
    const feed = VERIFIED_FEEDS[idx];
    if (res.status === 'fulfilled') {
      sourcesChecked.push(feed.source);
      allArticles.push(...res.value.items);
    } else {
      failedSources.push(feed.source);
    }
  });

  if (allArticles.length === 0 && newsCache) {
    return {
      articles: newsCache.articles,
      lastUpdated: newsCache.lastUpdated,
      sourcesChecked: newsCache.sourcesChecked,
      failedSources,
      cached: true,
    };
  }

  allArticles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const lastUpdated = new Date().toISOString();
  newsCache = {
    articles: allArticles,
    lastUpdated,
    sourcesChecked,
    failedSources,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };

  return {
    articles: allArticles,
    lastUpdated,
    sourcesChecked,
    failedSources,
    cached: false,
  };
}

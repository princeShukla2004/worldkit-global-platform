export interface SeoToolInfo {
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
}

export interface SeoArticleInfo {
  slug: string;
  title: string;
  summary: string;
  category: string;
  coverImage: string;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ResolvedSeoMetadata {
  title: string;
  ogTitle: string;
  description: string;
  canonicalPath: string;
  robots: string;
  ogType: 'website' | 'article';
  imagePath: string;
  imageAlt: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  isNotFound?: boolean;
  structuredData: Record<string, unknown>;
}

export const SITE_NAME = 'WORLDKIT';
export const SITE_TAGLINE = 'One World. One Platform.';
export const FOUNDER_NAME = 'Prince Kumar';
export const DEFAULT_SOCIAL_IMAGE = '/images/resource_ai_computing_1796658856660.jpg';
export const DEFAULT_IMAGE_ALT = 'WORLDKIT — One World. One Platform. Global AI Tools and Live World Information';

export const SUPPORTED_OG_LOCALES: Record<string, string> = {
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  hi: 'hi_IN',
  ja: 'ja_JP',
  ar: 'ar_SA',
};

export interface SitemapEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export const SITEMAP_PUBLIC_ROUTES: SitemapEntry[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/tools', changefreq: 'weekly', priority: '0.9' },
  { path: '/tools/time', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/currency', changefreq: 'daily', priority: '0.8' },
  { path: '/tools/calculators', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/text', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools/pdf', changefreq: 'weekly', priority: '0.8' },
  { path: '/weather', changefreq: 'daily', priority: '0.9' },
  { path: '/world', changefreq: 'daily', priority: '0.9' },
  { path: '/ai-assistant', changefreq: 'weekly', priority: '0.9' },
  { path: '/documents', changefreq: 'weekly', priority: '0.8' },
  { path: '/travel', changefreq: 'weekly', priority: '0.8' },
  { path: '/writing', changefreq: 'weekly', priority: '0.8' },
  { path: '/productivity', changefreq: 'weekly', priority: '0.8' },
  { path: '/learning', changefreq: 'weekly', priority: '0.8' },
  { path: '/news', changefreq: 'daily', priority: '0.8' },
  { path: '/knowledge-map', changefreq: 'weekly', priority: '0.8' },
  { path: '/voice-ai', changefreq: 'weekly', priority: '0.8' },
  { path: '/resources', changefreq: 'daily', priority: '0.9' },
  { path: '/free-tier', changefreq: 'monthly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.5' },
  { path: '/terms', changefreq: 'monthly', priority: '0.5' },
];

interface RouteSeoSpec {
  title: string;
  description: string;
  canonicalPath?: string;
  robots?: string;
  breadcrumbs: BreadcrumbItem[];
  schemaType:
    | 'Home'
    | 'CollectionPage'
    | 'WebApplication'
    | 'FreeTierFAQ'
    | 'AboutPage'
    | 'ContactPage'
    | 'WebPage';
  appCategory?: string;
}

const ROUTE_SPECS: Record<string, RouteSeoSpec> = {
  '/': {
    title: 'WORLDKIT — One World. One Platform. Free AI Tools',
    description:
      'Access 35+ free global tools, live weather, currency rates, world clocks, country data, learning guides, and Gemini AI online.',
    breadcrumbs: [{ name: 'Home', path: '/' }],
    schemaType: 'Home',
  },
  '/tools': {
    title: '35+ Free Global Digital Tools & Utilities | WORLDKIT',
    description:
      'Use 35+ free browser utilities on WORLDKIT: world clocks, FX converter, scientific calculator, QR codes, PDF merger, and image tools.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'UtilitiesApplication',
  },
  '/tools/time': {
    title: 'Free World Clock, Time Zone & Date Tools | WORLDKIT',
    description:
      'Track live IANA city clocks, convert international time zones, plan cross-border meetings, and calculate exact date ranges.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Time & Date', path: '/tools/time' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'UtilitiesApplication',
  },
  '/tools/currency': {
    title: 'Currency & Unit Converters — Live FX | WORLDKIT',
    description:
      'Convert 150+ world currencies with live exchange rates plus length, weight, temperature, speed, data storage, and time units.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Currency & Converters', path: '/tools/currency' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'FinanceApplication',
  },
  '/tools/converters': {
    title: 'Currency & Unit Converters — Live FX | WORLDKIT',
    description:
      'Convert 150+ world currencies with live exchange rates plus length, weight, temperature, speed, data storage, and time units.',
    canonicalPath: '/tools/currency',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Currency & Converters', path: '/tools/currency' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'FinanceApplication',
  },
  '/tools/calculators': {
    title: 'Scientific, Finance & Loan EMI Calculators | WORLDKIT',
    description:
      'Compute scientific trigonometry, percentages, retail discounts, group tips, loan EMIs, and compound interest in your browser.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Calculators', path: '/tools/calculators' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'UtilitiesApplication',
  },
  '/tools/text': {
    title: 'Word Counter, QR Code, JSON & Password Tools | WORLDKIT',
    description:
      'Analyze word counts, convert text cases, compare diffs, format JSON, encode URLs, and generate QR codes or passwords free.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Text & Productivity', path: '/tools/text' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'UtilitiesApplication',
  },
  '/tools/pdf': {
    title: 'Private In-Browser PDF & Image Utilities | WORLDKIT',
    description:
      'Merge PDFs, split pages, convert images to PDF, export PDF pages to PNG, and compress images privately with zero file uploads.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: 'Document & Image Tools', path: '/tools/pdf' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'UtilitiesApplication',
  },
  '/weather': {
    title: 'Live Global Weather & 5-Day Forecast | WORLDKIT',
    description:
      'Check real-time temperatures, humidity, wind speeds, weather conditions, and 5-day global forecasts powered by Open-Meteo.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Live Weather', path: '/weather' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'WeatherApplication',
  },
  '/world': {
    title: 'World Information — Countries, FX & Holidays | WORLDKIT',
    description:
      'Explore 250+ country profiles, public holidays, live exchange rate trends, world clocks, and global weather telemetry free.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'World Info', path: '/world' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'ReferenceApplication',
  },
  '/ai-assistant': {
    title: 'Free AI Assistant Powered by Gemini | WORLDKIT',
    description:
      'Ask questions, debug code, brainstorm ideas, and structure tasks using WORLDKIT AI Assistant with server-secured Gemini API.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'AI Assistant', path: '/ai-assistant' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'ProductivityApplication',
  },
  '/documents': {
    title: 'AI Document Intelligence — PDF Chat & OCR | WORLDKIT',
    description:
      'Summarize PDFs, chat with uploaded documents, generate structured notes, run OCR extraction, and compare files on WORLDKIT.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'AI Document Intelligence', path: '/documents' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'ProductivityApplication',
  },
  '/travel': {
    title: 'Global Travel Assistant & Budget Planner | WORLDKIT',
    description:
      'Plan international trips with country profiles, live local weather, FX budget estimates, and official visa resource links.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Travel Assistant', path: '/travel' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'TravelApplication',
  },
  '/writing': {
    title: 'AI Writing Studio — Emails, Resumes & Copy | WORLDKIT',
    description:
      'Draft polished emails, fix grammar, adjust tone, build tailored resumes, write cover letters, and create social captions free.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'AI Writing Studio', path: '/writing' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'ProductivityApplication',
  },
  '/productivity': {
    title: 'Personal Productivity — Tasks, Notes & Timer | WORLDKIT',
    description:
      'Organize daily tasks, pin markdown notes, track habits, run focus timers, and measure personal goals in one free workspace.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Personal Productivity', path: '/productivity' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'ProductivityApplication',
  },
  '/learning': {
    title: 'Interactive Learning Hub & Daily Quizzes | WORLDKIT',
    description:
      'Sharpen skills with interactive global quizzes, vocabulary flashcards, progress milestones, and curated learning guides free.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Hub', path: '/learning' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'EducationalApplication',
  },
  '/news': {
    title: 'Global News & Discover — Verified RSS Feeds | WORLDKIT',
    description:
      'Read verified international news, science breakthroughs, and technology updates aggregated live from BBC, NASA, and UN News.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Global News & Discover', path: '/news' },
    ],
    schemaType: 'CollectionPage',
    appCategory: 'NewsApplication',
  },
  '/knowledge-map': {
    title: 'World Knowledge Map — Cultures & Geography | WORLDKIT',
    description:
      'Compare countries side by side, inspect languages, capitals, currencies, geography, and regional profiles on the WORLDKIT Knowledge Map.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'World Knowledge Map', path: '/knowledge-map' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'EducationalApplication',
  },
  '/voice-ai': {
    title: 'Voice AI — Multilingual Speech & Neural TTS | WORLDKIT',
    description:
      'Transcribe spoken audio into clean text and synthesize natural multilingual speech using browser APIs and Gemini Voice AI.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Voice AI', path: '/voice-ai' },
    ],
    schemaType: 'WebApplication',
    appCategory: 'UtilitiesApplication',
  },
  '/resources': {
    title: 'Learning & Resource Guides Library | WORLDKIT',
    description:
      'Browse original guides on artificial intelligence, timezones, climate science, financial math, cybersecurity, and remote work.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Resources', path: '/resources' },
    ],
    schemaType: 'CollectionPage',
  },
  '/free-tier': {
    title: '100% Free Launch Stack & Public API Limits | WORLDKIT',
    description:
      'Explore WORLDKIT transparent free-tier architecture powered by Open-Meteo, REST Countries, Frankfurter FX, Vercel, and Gemini.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Stack', path: '/free-tier' },
    ],
    schemaType: 'FreeTierFAQ',
  },
  '/pricing': {
    title: '100% Free Launch Stack & Public API Limits | WORLDKIT',
    description:
      'Explore WORLDKIT transparent free-tier architecture powered by Open-Meteo, REST Countries, Frankfurter FX, Vercel, and Gemini.',
    canonicalPath: '/free-tier',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Stack', path: '/free-tier' },
    ],
    schemaType: 'FreeTierFAQ',
  },
  '/about': {
    title: 'About WORLDKIT & Founder Prince Kumar | WORLDKIT',
    description:
      'Learn about WORLDKIT — One World. One Platform. — founded by Prince Kumar to deliver free, privacy-first global tools and AI.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    schemaType: 'AboutPage',
  },
  '/contact': {
    title: 'Contact WORLDKIT & Platform Support | WORLDKIT',
    description:
      'Send feedback, report data sync issues, or reach out to WORLDKIT founder Prince Kumar through our verified contact form.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    schemaType: 'ContactPage',
  },
  '/privacy': {
    title: 'Privacy Policy — Local-First Protection | WORLDKIT',
    description:
      'Read how WORLDKIT processes PDFs and images locally in your browser, handles geolocation on request, and secures accounts.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
    schemaType: 'WebPage',
  },
  '/terms': {
    title: 'Terms of Service — Open Platform Rules | WORLDKIT',
    description:
      'Review WORLDKIT Terms of Service covering free global access, public data disclaimers, responsible AI usage, and licensing.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms of Service', path: '/terms' },
    ],
    schemaType: 'WebPage',
  },
  '/dashboard': {
    title: 'My Daily Dashboard — Personal Workspace | WORLDKIT',
    description:
      'Manage your customizable daily weather, world clocks, tasks, saved tools, currency watch, and learning widgets on WORLDKIT.',
    robots: 'noindex, follow',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Daily Dashboard', path: '/dashboard' },
    ],
    schemaType: 'WebPage',
  },
  '/workspace': {
    title: 'Custom Workspace — Layout & Widget Setup | WORLDKIT',
    description:
      'Customize your WORLDKIT dashboard widgets, density layout, preferred weather city, currency pair, and focus timer defaults.',
    robots: 'noindex, follow',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Custom Workspace', path: '/workspace' },
    ],
    schemaType: 'WebPage',
  },
  '/profile': {
    title: 'Member Profile & Saved Bookmarks | WORLDKIT',
    description:
      'View your WORLDKIT member account, verification status, saved productivity tools, and bookmarked learning resources online.',
    robots: 'noindex, follow',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Profile', path: '/profile' },
    ],
    schemaType: 'WebPage',
  },
  '/settings': {
    title: 'Account Preferences, Theme & Language | WORLDKIT',
    description:
      'Configure dark or light mode, interface language, reduced motion accessibility, default currency, and timezone preferences.',
    robots: 'noindex, follow',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Settings', path: '/settings' },
    ],
    schemaType: 'WebPage',
  },
};

function clampTitle(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 60) return clean;
  const maxContent = 47; // leaves room for "… | WORLDKIT" (12 chars)
  const suffix = ' | WORLDKIT';
  const base = clean.endsWith(suffix) ? clean.slice(0, -suffix.length) : clean;
  if (base.length <= maxContent) return `${base}${suffix}`;
  const clipped = base.slice(0, maxContent).replace(/\s+\S*$/, '').trim();
  return `${clipped || base.slice(0, maxContent)}…${suffix}`;
}

function clampDescription(raw: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length < 120) {
    clean = `${clean} Run this free global utility with instant results in your browser on WORLDKIT.`
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (clean.length <= 160) return clean;
  const sliced = clean.slice(0, 157).replace(/\s+\S*$/, '').trim();
  return `${sliced}...`;
}

function buildBreadcrumbSchema(origin: string, items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

function buildOrganizationSchema(origin: string) {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
    url: origin,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}${DEFAULT_SOCIAL_IMAGE}`,
    },
    founder: {
      '@type': 'Person',
      '@id': `${origin}/#founder`,
      name: FOUNDER_NAME,
      jobTitle: 'Founder & Creator of WORLDKIT',
    },
  };
}

export function resolveSeoMetadata(params: {
  pathname: string;
  origin: string;
  tool?: SeoToolInfo | null;
  article?: SeoArticleInfo | null;
  missingArticle?: boolean;
}): ResolvedSeoMetadata {
  const origin = params.origin.replace(/\/+$/, '');
  const normalizedPath =
    params.pathname.length > 1 ? params.pathname.replace(/\/+$/, '') : params.pathname || '/';

  // 1. Article detail route (/resources/:slug)
  if (normalizedPath.startsWith('/resources/')) {
    const slug = normalizedPath.slice('/resources/'.length);
    if (params.article) {
      const a = params.article;
      const canonicalPath = `/resources/${a.slug}`;
      const imagePath = a.coverImage || DEFAULT_SOCIAL_IMAGE;
      const absoluteImage = imagePath.startsWith('http') ? imagePath : `${origin}${imagePath}`;
      const description = clampDescription(a.summary);
      return {
        title: clampTitle(`${a.title} | ${SITE_NAME}`),
        ogTitle: a.title,
        description,
        canonicalPath,
        robots: 'index, follow, max-image-preview:large',
        ogType: 'article',
        imagePath,
        imageAlt: a.title,
        publishedTime: a.publishedAt,
        modifiedTime: a.updatedAt,
        section: a.category,
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: a.title,
              description,
              image: [absoluteImage],
              datePublished: a.publishedAt,
              dateModified: a.updatedAt,
              articleSection: a.category,
              timeRequired: `PT${Math.max(1, a.readingTimeMinutes)}M`,
              inLanguage: 'en',
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': `${origin}${canonicalPath}`,
              },
              author: {
                '@type': 'Organization',
                name: SITE_NAME,
                url: origin,
              },
              publisher: buildOrganizationSchema(origin),
            },
            buildBreadcrumbSchema(origin, [
              { name: 'Home', path: '/' },
              { name: 'Resources', path: '/resources' },
              { name: a.title, path: canonicalPath },
            ]),
          ],
        },
      };
    }

    if (params.missingArticle) {
      return {
        title: 'Article Not Found | WORLDKIT Resources',
        ogTitle: 'Article Not Found | WORLDKIT Resources',
        description:
          'The requested educational guide is unavailable or not currently published. Browse verified guides in the WORLDKIT Resource Hub.',
        canonicalPath: `/resources/${slug}`,
        robots: 'noindex, follow',
        ogType: 'website',
        imagePath: DEFAULT_SOCIAL_IMAGE,
        imageAlt: DEFAULT_IMAGE_ALT,
        isNotFound: true,
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              name: 'Article Not Found — WORLDKIT',
              url: `${origin}/resources/${slug}`,
            },
          ],
        },
      };
    }
  }

  // 2. Specific tool query on /tools?tool=<slug>
  if (normalizedPath === '/tools' && params.tool) {
    const tool = params.tool;
    const canonicalPath = `/tools?tool=${encodeURIComponent(tool.slug)}`;
    const description = clampDescription(tool.description);
    return {
      title: clampTitle(`${tool.name} — Free Online Tool | ${SITE_NAME}`),
      ogTitle: `${tool.name} | ${SITE_NAME}`,
      description,
      canonicalPath,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      imagePath: DEFAULT_SOCIAL_IMAGE,
      imageAlt: `${tool.name} on WORLDKIT`,
      structuredData: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: `${tool.name} — WORLDKIT`,
            description,
            url: `${origin}${canonicalPath}`,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            isPartOf: {
              '@type': 'WebSite',
              name: SITE_NAME,
              url: origin,
            },
          },
          buildBreadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Tools', path: '/tools' },
            { name: tool.categoryLabel, path: `/tools/${tool.category}` },
            { name: tool.name, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 3. Known static/module routes
  const spec = ROUTE_SPECS[normalizedPath];
  if (spec) {
    const canonicalPath = spec.canonicalPath || normalizedPath;
    const url = `${origin}${canonicalPath}`;
    const graph: Array<Record<string, unknown>> = [];

    if (spec.schemaType === 'Home') {
      graph.push(
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          name: SITE_NAME,
          alternateName: SITE_TAGLINE,
          url: origin,
          inLanguage: ['en', 'es', 'fr', 'de', 'hi', 'ja', 'ar'],
          potentialAction: {
            '@type': 'SearchAction',
            target: `${origin}/tools?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        buildOrganizationSchema(origin),
        {
          '@type': 'WebApplication',
          '@id': `${origin}/#webapp`,
          name: SITE_NAME,
          alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
          url: origin,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: spec.description,
          inLanguage: ['en', 'es', 'fr', 'de', 'hi', 'ja', 'ar'],
          creator: { '@id': `${origin}/#founder` },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      );
    } else if (spec.schemaType === 'AboutPage') {
      graph.push(
        {
          '@type': 'AboutPage',
          name: spec.title,
          description: spec.description,
          url,
          mainEntity: buildOrganizationSchema(origin),
        },
        buildBreadcrumbSchema(origin, spec.breadcrumbs),
      );
    } else if (spec.schemaType === 'FreeTierFAQ') {
      graph.push(
        {
          '@type': 'WebPage',
          name: spec.title,
          description: spec.description,
          url,
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Is WORLDKIT completely free to use?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. All 35+ utilities, world information feeds, weather forecasts, educational guides, and specialized productivity workspaces are 100% free with no subscriptions or paywalls.',
              },
            },
            {
              '@type': 'Question',
              name: 'Which free public APIs power WORLDKIT live data?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'WORLDKIT integrates Open-Meteo for weather, Open ER-API and Frankfurter ECB for currency rates, REST Countries and Nager.Date for country and holiday data, public RSS feeds for news, and optional server-side Gemini API free tier.',
              },
            },
            {
              '@type': 'Question',
              name: 'Do PDF and image tools upload my files to external servers?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. PDF merging, PDF splitting, image-to-PDF, PDF-to-image, and image compression execute locally inside your browser.',
              },
            },
          ],
        },
        buildBreadcrumbSchema(origin, spec.breadcrumbs),
      );
    } else if (spec.schemaType === 'WebApplication') {
      graph.push(
        {
          '@type': 'WebApplication',
          name: spec.title.replace(` | ${SITE_NAME}`, ''),
          description: spec.description,
          url,
          applicationCategory: spec.appCategory || 'UtilitiesApplication',
          operatingSystem: 'All',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          isPartOf: {
            '@type': 'WebSite',
            name: SITE_NAME,
            url: origin,
          },
        },
        buildBreadcrumbSchema(origin, spec.breadcrumbs),
      );
    } else {
      graph.push(
        {
          '@type': spec.schemaType,
          name: spec.title,
          description: spec.description,
          url,
          isPartOf: {
            '@type': 'WebSite',
            name: SITE_NAME,
            url: origin,
          },
        },
        buildBreadcrumbSchema(origin, spec.breadcrumbs),
      );
    }

    return {
      title: spec.title,
      ogTitle: spec.title,
      description: spec.description,
      canonicalPath,
      robots: spec.robots || 'index, follow, max-image-preview:large',
      ogType: 'website',
      imagePath: DEFAULT_SOCIAL_IMAGE,
      imageAlt: DEFAULT_IMAGE_ALT,
      structuredData: {
        '@context': 'https://schema.org',
        '@graph': graph,
      },
    };
  }

  // 4. Unknown / 404 route fallback (prevent Soft 404 indexing)
  return {
    title: 'Page Not Found (404) | WORLDKIT',
    ogTitle: 'Page Not Found (404) | WORLDKIT',
    description:
      'The page you requested could not be found on WORLDKIT. Return home or browse 35+ free global digital tools and resources.',
    canonicalPath: normalizedPath,
    robots: 'noindex, nofollow',
    ogType: 'website',
    imagePath: DEFAULT_SOCIAL_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    isNotFound: true,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'Page Not Found — WORLDKIT',
          url: `${origin}${normalizedPath}`,
        },
      ],
    },
  };
}

export interface ResourceArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string[];
  category:
    | 'Technology'
    | 'Artificial Intelligence'
    | 'Science'
    | 'Productivity'
    | 'Digital Skills'
    | 'Education'
    | 'Career Development'
    | 'Personal Finance Education';
  coverImage: string;
  readingTimeMinutes: number;
  status: 'published' | 'scheduled' | 'draft';
  featured: boolean;
  publishedAt: string;
  updatedAt: string;
  scheduledFor?: string;
  references: Array<{ title: string; url: string }>;
}

export const RESOURCE_CATEGORIES: ResourceArticle['category'][] = [
  'Technology',
  'Artificial Intelligence',
  'Science',
  'Productivity',
  'Digital Skills',
  'Education',
  'Career Development',
  'Personal Finance Education',
];

const articlesStore: ResourceArticle[] = [
  {
    id: 'art-1',
    slug: 'how-large-language-models-reason-and-where-they-fail',
    title: 'How Modern AI Models Reason — And Where Human Verification Remains Essential',
    summary:
      'A practical breakdown of token prediction, structured reasoning, retrieval grounding, and why human editorial verification stays vital in daily workflows.',
    content: [
      'Modern language models process text by breaking information into sub-word tokens and computing contextual relationships across billions of learned parameters. Rather than consulting a static database of facts, these systems synthesize probable continuations guided by attention weights and instruction tuning.',
      'Recent reasoning architectures allocate dedicated compute before emitting a final response, allowing the model to decompose multi-step math, code structure, or logical constraints. However, probabilistic fluency should never be confused with guaranteed empirical truth.',
      'For high-stakes decisions in engineering, medicine, or finance, pair AI assistants with primary data sources—such as live meteorological APIs, central bank exchange feeds, and peer-reviewed documentation. Grounding workflows verify calculations and surface explicit timestamps so readers can judge freshness directly.',
      'At WORLDKIT, every live statistic (weather, currency rates, public holidays, and country demographics) is fetched directly from external APIs with explicit synchronization timestamps, keeping generative assistance clearly separated from verified telemetry.',
    ],
    category: 'Artificial Intelligence',
    coverImage: '/images/resource_ai_computing_1796658856660.jpg',
    readingTimeMinutes: 6,
    status: 'published',
    featured: true,
    publishedAt: '2026-11-12T09:00:00Z',
    updatedAt: '2026-12-01T10:30:00Z',
    references: [
      { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
      { title: 'Google AI Responsible Practices', url: 'https://ai.google/responsibility/principles/' },
    ],
  },
  {
    id: 'art-2',
    slug: 'understanding-iana-timezones-and-cross-border-scheduling',
    title: 'Understanding IANA Timezones and Cross-Border Scheduling Without Confusion',
    summary:
      'Why static UTC offsets fail during daylight saving transitions, and how distributed global teams coordinate cleanly across continents.',
    content: [
      'Coordinating across London, Tokyo, São Paulo, and San Francisco requires more than adding or subtracting a fixed number of hours from UTC. Governments adjust daylight saving transitions on different calendar dates—or abolish them entirely—making static offsets brittle.',
      'The Internet Assigned Numbers Authority (IANA) maintains the tz database using Region/City identifiers such as Europe/London, Asia/Tokyo, and America/New_York. Each identifier encodes historical and upcoming legislative rules so software calculates the exact local wall-clock time for any future meeting date.',
      'When scheduling international calls, always store and share timestamps in ISO 8601 format with explicit IANA zone context, and inspect overlapping business hours rather than forcing one region into midnight meetings every week.',
    ],
    category: 'Productivity',
    coverImage: '/images/resource_productivity_systems_1796658858039.jpg',
    readingTimeMinutes: 5,
    status: 'published',
    featured: true,
    publishedAt: '2026-11-18T14:00:00Z',
    updatedAt: '2026-12-02T08:15:00Z',
    references: [
      { title: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' },
      { title: 'ECMA-402 Intl.DateTimeFormat Specification', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat' },
    ],
  },
  {
    id: 'art-3',
    slug: 'compound-interest-and-loan-amortization-explained',
    title: 'Compound Interest and Loan Amortization: The Mathematics Behind Every EMI',
    summary:
      'A clear mathematical guide to effective annual rates, compounding intervals, and how early principal prepayments reshape long-term loan schedules.',
    content: [
      'Financial literacy begins with understanding the exponential difference between simple interest and compound interest. When interest compounds monthly or daily, each period calculates growth on both the original principal and previously accrued interest.',
      'On the borrowing side, standard installment loans (EMIs) keep monthly payments constant while shifting the internal ratio from interest-heavy early payments toward principal reduction later in the term.',
      'Running scenarios in a transparent Loan EMI or Compound Interest calculator before signing an agreement shows exact total interest paid over 5, 15, or 30 years—empowering borrowers and savers across any currency.',
    ],
    category: 'Personal Finance Education',
    coverImage: '/images/resource_global_finance_1796658856377.jpg',
    readingTimeMinutes: 7,
    status: 'published',
    featured: true,
    publishedAt: '2026-11-22T11:00:00Z',
    updatedAt: '2026-12-03T12:00:00Z',
    references: [
      { title: 'OECD Financial Education Resources', url: 'https://www.oecd.org/financial/education/' },
    ],
  },
  {
    id: 'art-4',
    slug: 'how-satellite-atmospheric-models-measure-global-weather',
    title: 'How Numerical Weather Models Turn Orbital Telemetry Into 7-Day Forecasts',
    summary:
      'Inside the global observation grid of satellites, radiosondes, and numerical fluid dynamics that power real-time forecasts around the planet.',
    content: [
      'Every reliable local forecast starts with global atmospheric assimilation. Weather agencies combine geostationary satellite imagery, ocean buoys, commercial aircraft sensors, and surface weather stations into a three-dimensional snapshot of temperature, pressure, and humidity.',
      'Supercomputers solve Navier-Stokes fluid equations across nested spatial grids to project how pressure systems and moisture plumes evolve over the coming days.',
      'Open meteorological platforms aggregate national weather service models such as ECMWF, NOAA GFS, and DWD ICON, making accurate temperature, wind, and precipitation data freely accessible worldwide.',
    ],
    category: 'Science',
    coverImage: '/images/resource_climate_science_1796658856469.jpg',
    readingTimeMinutes: 6,
    status: 'published',
    featured: true,
    publishedAt: '2026-11-27T07:30:00Z',
    updatedAt: '2026-12-04T09:45:00Z',
    references: [
      { title: 'World Meteorological Organization (WMO)', url: 'https://public.wmo.int/' },
      { title: 'Open-Meteo Documentation', url: 'https://open-meteo.com/en/docs' },
    ],
  },
  {
    id: 'art-5',
    slug: 'client-side-document-processing-and-privacy-by-design',
    title: 'Client-Side Document Processing: Merging PDFs and Compressing Images Locally',
    summary:
      'Why modern WebAssembly and HTML5 Canvas APIs let you manipulate sensitive PDFs and images without uploading private files to remote servers.',
    content: [
      'For years, merging two PDF contracts or compressing a scanned passport meant uploading private documents to unknown third-party servers. Today, modern browsers execute cryptographic, PDF-byte, and image-encoding operations directly inside local memory.',
      'Using standards-compliant libraries like pdf-lib and HTML5 Canvas, files stay on your own device while pages are reordered, split, converted, or resized at native speed.',
      'Privacy by design reduces server bandwidth, eliminates storage retention risks, and works reliably even on constrained connections.',
    ],
    category: 'Technology',
    coverImage: '/images/resource_ai_computing_1796658856660.jpg',
    readingTimeMinutes: 4,
    status: 'published',
    featured: false,
    publishedAt: '2026-11-29T16:00:00Z',
    updatedAt: '2026-12-05T11:20:00Z',
    references: [
      { title: 'MDN Web APIs: Canvas & FileReader', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API' },
    ],
  },
  {
    id: 'art-6',
    slug: 'essential-digital-hygiene-entropy-passwords-and-url-safety',
    title: 'Essential Digital Hygiene: Password Entropy, Encoding, and URL Verification',
    summary:
      'Practical security habits for everyday internet users—from high-entropy passphrases to inspecting encoded links before clicking.',
    content: [
      'Password strength is governed by mathematical entropy rather than unpredictable punctuation substitutions. A 16-character randomly generated string drawn from uppercase, lowercase, digits, and symbols offers orders of magnitude more resistance against offline brute-force attacks than an 8-character word.',
      'Similarly, understanding URL percent-encoding helps engineers and everyday users inspect tracking parameters, redirect targets, and structured JSON payloads safely.',
      'Developing a habit of generating unique credentials and verifying links protects personal accounts across borders and platforms.',
    ],
    category: 'Digital Skills',
    coverImage: '/images/resource_productivity_systems_1796658858039.jpg',
    readingTimeMinutes: 5,
    status: 'published',
    featured: false,
    publishedAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-06T08:00:00Z',
    references: [
      { title: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
    ],
  },
  {
    id: 'art-7',
    slug: 'active-recall-and-spaced-repetition-for-lifelong-learning',
    title: 'Active Recall and Spaced Repetition: Evidence-Based Methods for Mastery',
    summary:
      'Cognitive science findings on how testing yourself and spacing study intervals dramatically improves long-term retention over passive re-reading.',
    content: [
      'Cognitive psychology research consistently demonstrates that passive re-reading creates an illusion of competence while yielding weak long-term recall. Active recall—forcing the brain to retrieve concepts without looking at notes—strengthens neural retrieval pathways.',
      'Combining active recall with spaced repetition schedules reviews right before forgetting occurs, cutting total study hours while boosting retention across languages, sciences, and technical certifications.',
      'Tools like structured timers, concise summarization prompts, and distraction-free study blocks help learners turn theory into consistent daily progress.',
    ],
    category: 'Education',
    coverImage: '/images/resource_climate_science_1796658856469.jpg',
    readingTimeMinutes: 5,
    status: 'published',
    featured: false,
    publishedAt: '2026-12-03T13:00:00Z',
    updatedAt: '2026-12-06T14:00:00Z',
    references: [
      { title: 'APA: Cognitive Strategies for Learning', url: 'https://www.apa.org/' },
    ],
  },
  {
    id: 'art-8',
    slug: 'building-a-globally-portable-career-in-remote-engineering',
    title: 'Building a Globally Portable Career: Communication, Documentation, and Output',
    summary:
      'How professionals working across borders thrive through clear asynchronous writing, timezone empathy, and measurable technical execution.',
    content: [
      'Remote and international organizations evaluate contributors differently from co-located offices. When teammates span eight timezones, clarity in written specifications, pull requests, and decision logs becomes your highest-leverage professional skill.',
      'Asynchronous fluency—documenting context, trade-offs, and concrete next steps—reduces unnecessary status meetings and respects colleagues’ local working hours.',
      'Pairing strong foundational problem-solving with cross-cultural awareness opens opportunities across every major technology and knowledge hub worldwide.',
    ],
    category: 'Career Development',
    coverImage: '/images/resource_global_finance_1796658856377.jpg',
    readingTimeMinutes: 6,
    status: 'published',
    featured: false,
    publishedAt: '2026-12-05T09:00:00Z',
    updatedAt: '2026-12-07T06:00:00Z',
    references: [
      { title: 'UNESCO Digital Skills Framework', url: 'https://www.unesco.org/' },
    ],
  },
];

// Automatic publishing check: promotes scheduled articles whose scheduledFor timestamp has passed
export function runScheduledArticlePublisher() {
  const now = Date.now();
  let promoted = 0;
  for (const article of articlesStore) {
    if (
      article.status === 'scheduled' &&
      article.scheduledFor &&
      new Date(article.scheduledFor).getTime() <= now
    ) {
      article.status = 'published';
      article.publishedAt = new Date().toISOString();
      article.updatedAt = new Date().toISOString();
      promoted++;
    }
  }
  return promoted;
}

export function listArticles(includeUnpublished = false): ResourceArticle[] {
  runScheduledArticlePublisher();
  const list = includeUnpublished
    ? articlesStore
    : articlesStore.filter((a) => a.status === 'published');
  return [...list].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function getArticleBySlug(slug: string): ResourceArticle | undefined {
  runScheduledArticlePublisher();
  return articlesStore.find((a) => a.slug === slug);
}

export function createArticle(input: {
  title: string;
  summary: string;
  content: string[];
  category: ResourceArticle['category'];
  status: 'published' | 'scheduled' | 'draft';
  scheduledFor?: string;
}): ResourceArticle {
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  const wordCount = input.content.join(' ').split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(2, Math.ceil(wordCount / 180));
  const now = new Date().toISOString();

  const coverMap: Record<string, string> = {
    'Artificial Intelligence': '/images/resource_ai_computing_1796658856660.jpg',
    Technology: '/images/resource_ai_computing_1796658856660.jpg',
    'Personal Finance Education': '/images/resource_global_finance_1796658856377.jpg',
    'Career Development': '/images/resource_global_finance_1796658856377.jpg',
    Science: '/images/resource_climate_science_1796658856469.jpg',
    Education: '/images/resource_climate_science_1796658856469.jpg',
  };

  const article: ResourceArticle = {
    id: `art-${Date.now()}`,
    slug,
    title: input.title.trim(),
    summary: input.summary.trim(),
    content: input.content.filter((p) => p.trim().length > 0),
    category: input.category,
    coverImage:
      coverMap[input.category] ||
      '/images/resource_productivity_systems_1796658858039.jpg',
    readingTimeMinutes,
    status: input.status,
    featured: false,
    publishedAt: input.status === 'published' ? now : input.scheduledFor || now,
    updatedAt: now,
    scheduledFor: input.status === 'scheduled' ? input.scheduledFor : undefined,
    references: [],
  };
  articlesStore.unshift(article);
  return article;
}

export function updateArticleStatus(
  id: string,
  status: 'published' | 'scheduled' | 'draft',
): ResourceArticle | null {
  const article = articlesStore.find((a) => a.id === id);
  if (!article) return null;
  article.status = status;
  article.updatedAt = new Date().toISOString();
  if (status === 'published') {
    article.publishedAt = new Date().toISOString();
  }
  return article;
}

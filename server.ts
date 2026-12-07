import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  fetchCountries,
  fetchCurrencyRates,
  fetchPublicHolidays,
  fetchWeatherForCity,
  fetchWeatherForCoordinates,
  getCacheFreshnessSummary,
  getSyncLogs,
  startScheduledSync,
} from './server/syncEngine.ts';
import {
  RESOURCE_CATEGORIES,
  createArticle,
  getArticleBySlug,
  listArticles,
  updateArticleStatus,
  type ResourceArticle,
} from './server/articlesData.ts';
import {
  loginDemoMember,
  loginLocalUser,
  registerLocalUser,
  sanitizeUser,
  toggleUserBookmark,
  toggleUserSavedTool,
  updateUserPreferences,
  verifySessionToken,
  verifyUserEmail,
} from './server/authStore.ts';
import { getUserWorkspace, updateUserWorkspace } from './server/workspaceStore.ts';
import { fetchVerifiedNews } from './server/newsEngine.ts';
import { resolveSeoMetadata, SITEMAP_PUBLIC_ROUTES } from './shared/seoMetadata.ts';
import { TOOLS_CATALOG } from './src/tools/toolsRegistry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use('/api/ai/ocr', express.json({ limit: '8mb' }));
app.use('/api/ai/transcribe', express.json({ limit: '10mb' }));
app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Sliding window rate limiter for API routes
const rateHits = new Map<string, number[]>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const history = (rateHits.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    history.push(now);
    rateHits.set(ip, history);
    next();
  };
}

app.use('/api/', rateLimit(120, 60 * 1000));

const newsletterList = new Set<string>();
const contactMessages: Array<{
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}> = [];

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getGeminiTtsClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getAuthenticatedUser(req: express.Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

function checkAiAccess(res: express.Response): {
  ai: GoogleGenAI | null;
} | null {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      demoMode: true,
      error:
        'Gemini API free-tier key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI responses, or continue using WORLDKIT’s built-in offline tools.',
    });
    return null;
  }
  return { ai };
}

function sendAiError(res: express.Response, err: unknown, fallbackLabel: string) {
  const message = err instanceof Error ? err.message : fallbackLabel;
  if (/429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(message)) {
    res.status(429).json({
      rateLimited: true,
      error:
        'Gemini API free-tier rate limit reached. Wait a minute and retry, or continue using WORLDKIT’s offline tools.',
    });
    return;
  }
  res.status(502).json({ error: message });
}

// Live service readiness health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'ready',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Integration readiness flags (booleans only, never secrets)
app.get('/api/config/integrations', (_req, res) => {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseAnon = process.env.SUPABASE_ANON_KEY?.trim();
  res.json({
    geminiConfigured: Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'),
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnon),
    freeLaunchMode: true,
  });
});

// Live World Information APIs
app.get('/api/world/weather', async (req, res) => {
  try {
    const latParam = req.query.lat !== undefined ? Number(req.query.lat) : undefined;
    const lonParam = req.query.lon !== undefined ? Number(req.query.lon) : undefined;
    if (latParam !== undefined && lonParam !== undefined) {
      const data = await fetchWeatherForCoordinates(latParam, lonParam);
      res.json(data);
      return;
    }
    const city = String(req.query.city || 'London').trim();
    const data = await fetchWeatherForCity(city);
    res.json(data);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to fetch weather data.',
    });
  }
});

app.get('/api/world/currency', async (req, res) => {
  try {
    const base = String(req.query.base || 'USD');
    const target = req.query.target ? String(req.query.target) : undefined;
    const force = req.query.refresh === '1';
    const data = await fetchCurrencyRates(base, target, force);
    res.json(data);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch live currency rates.',
    });
  }
});

app.get('/api/world/countries', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const region = String(req.query.region || '').trim().toLowerCase();
    const force = req.query.refresh === '1';
    const payload = await fetchCountries(force);
    let filtered = payload.countries;
    if (q) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.capital.toLowerCase().includes(q) ||
          c.cca2.toLowerCase() === q ||
          c.cca3.toLowerCase() === q,
      );
    }
    if (region && region !== 'all') {
      filtered = filtered.filter((c) => c.region.toLowerCase() === region);
    }
    res.json({
      countries: filtered,
      total: filtered.length,
      provider: payload.provider,
      lastUpdated: payload.lastUpdated,
      cached: payload.cached,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch global country data.',
    });
  }
});

app.get('/api/world/holidays', async (req, res) => {
  try {
    const country = String(req.query.country || 'US');
    const year = Number(req.query.year || new Date().getUTCFullYear());
    const data = await fetchPublicHolidays(country, Number.isFinite(year) ? year : 2026);
    res.json(data);
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to fetch public holidays.',
    });
  }
});

// Automatic Sync & Data Freshness Telemetry
app.get('/api/sync/status', (_req, res) => {
  res.json({
    datasets: getCacheFreshnessSummary(),
    logs: getSyncLogs(),
  });
});

app.post('/api/sync/trigger', async (req, res) => {
  const dataset = String(req.body?.dataset || '');
  try {
    if (dataset === 'currency') {
      const data = await fetchCurrencyRates('USD', 'EUR', true);
      res.json({ ok: true, dataset, lastUpdated: data.lastUpdated });
      return;
    }
    if (dataset === 'countries') {
      const data = await fetchCountries(true);
      res.json({ ok: true, dataset, lastUpdated: data.lastUpdated });
      return;
    }
    if (dataset === 'weather') {
      const city = String(req.body?.city || 'London');
      const data = await fetchWeatherForCity(city);
      res.json({ ok: true, dataset, lastUpdated: data.lastUpdated });
      return;
    }
    res.status(400).json({ error: 'Unsupported dataset for manual sync trigger.' });
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Sync failed.' });
  }
});

// Gemini AI Assistant Route
app.post('/api/ai/chat', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const language = String(req.body?.language || 'English');
  const trimmedMessages = rawMessages
    .filter((m): m is { role: 'user' | 'assistant'; content: string } => {
      if (!m || typeof m !== 'object') return false;
      const obj = m as Record<string, unknown>;
      return (
        (obj.role === 'user' || obj.role === 'assistant') &&
        typeof obj.content === 'string'
      );
    })
    .slice(-14);

  if (trimmedMessages.length === 0) {
    res.status(400).json({ error: 'Please provide a message to start the conversation.' });
    return;
  }

  try {
    const contents = trimmedMessages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 8000) }],
    }));

    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: `You are WORLDKIT AI, an intelligent, accurate, globally-minded digital assistant created for the WORLDKIT platform. Answer clearly, concisely, and helpfully using clean markdown formatting. Respect the user's preferred language (${language}) when appropriate or respond in the language of their prompt. Never fabricate live real-time weather, stock prices, or breaking news; instead guide users to WORLDKIT's live World Information tools when real-time telemetry is needed.`,
      },
    });

    const text = response.text?.trim() || 'I could not generate a response for that prompt.';
    res.json({
      reply: text,
      model: 'gemini-4-hydrogen',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendAiError(res, err, 'Unable to reach Gemini AI service.');
  }
});

// 1. AI Document Intelligence (Chat, Summarize, Notes, Compare)
app.post('/api/ai/document', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const task = String(req.body?.task || 'summarize');
  const docText = String(req.body?.documentText || '').trim().slice(0, 32000);
  const compareText = String(req.body?.compareText || '').trim().slice(0, 16000);
  const question = String(req.body?.question || '').trim().slice(0, 2000);

  if (!docText) {
    res.status(400).json({ error: 'Document text is required.' });
    return;
  }

  let prompt = '';
  if (task === 'chat') {
    if (!question) {
      res.status(400).json({ error: 'Please enter a question about the document.' });
      return;
    }
    prompt = `Answer the user's question based strictly on the provided document. If the document does not contain the answer, state that clearly.\n\nQuestion: ${question}\n\nDocument:\n${docText}`;
  } else if (task === 'notes') {
    prompt = `Convert the following document into clean, structured study/meeting notes with sections: Key Concepts, Important Definitions or Figures, and Action Items.\n\nDocument:\n${docText}`;
  } else if (task === 'compare') {
    if (!compareText) {
      res.status(400).json({ error: 'Second document text is required for comparison.' });
      return;
    }
    prompt = `Compare Document A and Document B accurately. Summarize: (1) Major Additions/Changes, (2) Removed or Contradicted Points, and (3) Shared Themes.\n\nDocument A:\n${docText.slice(0, 16000)}\n\nDocument B:\n${compareText}`;
  } else {
    prompt = `Provide a clear, accurate executive summary of this document followed by 4-6 concise bullet takeaways.\n\nDocument:\n${docText}`;
  }

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are WORLDKIT Document Intelligence. Be strictly faithful to the supplied text; never invent statistics or claims absent from the source.',
      },
    });
    res.json({
      result: response.text?.trim() || 'No output generated.',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendAiError(res, err, 'Document analysis failed.');
  }
});

// 1b. AI OCR (Image to Text)
app.post('/api/ai/ocr', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const mimeType = String(req.body?.mimeType || 'image/png');
  const data = String(req.body?.base64Data || '').trim();
  const allowedMimes = ['image/png', 'image/jpeg', 'image/webp'];

  if (!allowedMimes.includes(mimeType) || !data) {
    res.status(400).json({ error: 'Valid PNG, JPEG, or WebP image data is required.' });
    return;
  }

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          {
            text: 'Extract all visible text from this image accurately, preserving headings, lists, and table structure in clean plain text or Markdown. Do not invent illegible text; mark uncertain words as [unclear].',
          },
        ],
      },
    });
    res.json({
      text: response.text?.trim() || 'No readable text detected in the image.',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendAiError(res, err, 'OCR extraction failed.');
  }
});

// 2. AI Travel Itinerary Planner
app.post('/api/ai/travel-plan', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const destination = String(req.body?.destination || '').trim().slice(0, 120);
  const days = Math.max(1, Math.min(14, Number(req.body?.days) || 4));
  const interests = String(req.body?.interests || 'culture, food, local landmarks').slice(0, 300);
  const pace = String(req.body?.pace || 'balanced').slice(0, 40);

  if (!destination) {
    res.status(400).json({ error: 'Destination is required.' });
    return;
  }

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Create a practical ${days}-day ${pace} travel itinerary for ${destination} focusing on: ${interests}. Include morning, afternoon, and evening suggestions plus practical transit and local etiquette tips. Do not invent specific flight prices or hotel room rates.`,
    });
    res.json({
      itinerary: response.text?.trim() || 'Unable to generate itinerary.',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendAiError(res, err, 'Travel planning failed.');
  }
});

// 3. AI Writing Studio (100% Free — all modes and multi-variation outputs enabled)
app.post('/api/ai/writing', rateLimit(15, 60 * 1000), async (req, res) => {
  const variations = Math.max(1, Math.min(3, Number(req.body?.variations) || 1));
  const access = checkAiAccess(res);
  if (!access) return;

  const mode = String(req.body?.mode || 'email');
  const tone = String(req.body?.tone || 'professional').slice(0, 40);
  const contextText = String(req.body?.input || '').trim().slice(0, 10000);
  const extra = String(req.body?.extra || '').trim().slice(0, 1000);

  if (!contextText) {
    res.status(400).json({ error: 'Please provide input details or text to write.' });
    return;
  }

  const modePrompts: Record<string, string> = {
    email: `Write a clear, ready-to-send ${tone} email based on these details (${extra || 'general recipient'}):\n\n${contextText}`,
    grammar: `Fix grammar, spelling, punctuation, and clarity in this text while preserving the author's voice. After the corrected text, list the key edits made:\n\n${contextText}`,
    rewrite: `Rewrite this text in a ${tone} tone${variations > 1 ? ` with ${variations} distinct variations` : ''}:\n\n${contextText}`,
    resume: `Generate a clean, ATS-friendly Markdown resume using only the facts provided below (do not invent employers, degrees, or metrics). Target role: ${extra || 'General'}:\n\n${contextText}`,
    cover_letter: `Write a persuasive, tailored ${tone} cover letter using only the applicant details provided below. Role/Company: ${extra || 'Not specified'}:\n\n${contextText}`,
    social: `Write ${variations > 1 ? variations : 3} concise, engaging social media captions in a ${tone} tone for ${extra || 'LinkedIn / X'} based on:\n\n${contextText}`,
  };

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: modePrompts[mode] || modePrompts.email,
      config: {
        systemInstruction:
          'You are WORLDKIT Writing Studio. Write crisp, natural, human prose. Never fabricate biographical credentials, dates, or statistics.',
      },
    });
    res.json({
      output: response.text?.trim() || 'No output generated.',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendAiError(res, err, 'Writing generation failed.');
  }
});

// 5. Learning Hub Interactive Quiz Generator
app.post('/api/ai/quiz', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const topic = String(req.body?.topic || 'World Geography').trim().slice(0, 120);
  const count = Math.max(3, Math.min(8, Number(req.body?.count) || 5));

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate ${count} accurate, educational multiple-choice questions about "${topic}". Each question must have 4 options, 1 unambiguously correct answer index (0-3), and a brief factual explanation.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
          },
        },
      },
    });
    const parsed = JSON.parse((response.text ?? '[]').trim());
    res.json({ questions: Array.isArray(parsed) ? parsed : [] });
  } catch (err) {
    sendAiError(res, err, 'Quiz generation failed.');
  }
});

// 9a. Voice AI — Audio Transcription (gemini-3.5-transcribe)
app.post('/api/ai/transcribe', rateLimit(15, 60 * 1000), async (req, res) => {
  const access = checkAiAccess(res);
  if (!access) return;

  const mimeType = String(req.body?.mimeType || 'audio/webm');
  const data = String(req.body?.base64Audio || '').trim();
  const languageHint = String(req.body?.language || 'auto').slice(0, 40);

  if (!mimeType.startsWith('audio/') || !data) {
    res.status(400).json({ error: 'Valid audio recording or file is required.' });
    return;
  }

  try {
    const response = await access.ai!.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          {
            text: `Transcribe this audio accurately${languageHint !== 'auto' ? ` (language hint: ${languageHint})` : ''}. Return only the clean transcript.`,
          },
        ],
      },
    });
    res.json({
      transcript: response.text?.trim() || '',
      model: 'gemini-3.5-transcribe',
    });
  } catch (err) {
    sendAiError(res, err, 'Audio transcription failed.');
  }
});

// 9b. Voice AI — Neural Text-to-Speech (gemini-3.8-flash-lite-tts via v1beta)
app.post('/api/ai/tts', rateLimit(15, 60 * 1000), async (req, res) => {
  const ttsAi = getGeminiTtsClient();
  if (!ttsAi) {
    res.status(503).json({
      demoMode: true,
      error: 'Gemini API free-tier key is not configured on the server. Using browser speech synthesis fallback.',
    });
    return;
  }

  const text = String(req.body?.text || '').trim().slice(0, 2000);
  const voiceName = String(req.body?.voice || 'Kore');
  const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
  const selectedVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';

  if (!text) {
    res.status(400).json({ error: 'Text is required for speech generation.' });
    return;
  }

  try {
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text,
              speechMetadata: { style: 'Clear, natural, multilingual studio narrator' },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'TTS model returned empty audio.' });
      return;
    }
    res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      model: 'gemini-3.8-flash-lite-tts',
    });
  } catch (err) {
    sendAiError(res, err, 'TTS generation failed.');
  }
});

// 6. Global News & Discover (Verified Public RSS Feeds)
app.get('/api/news', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const category = String(req.query.category || 'all').toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();
    const data = await fetchVerifiedNews(force);

    let articles = data.articles;
    if (category !== 'all') {
      articles = articles.filter((a) => a.category === category);
    }
    if (q) {
      articles = articles.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q),
      );
    }

    res.json({
      articles,
      total: articles.length,
      lastUpdated: data.lastUpdated,
      sourcesChecked: data.sourcesChecked,
      failedSources: data.failedSources,
      cached: data.cached,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch verified news feeds.',
    });
  }
});

// Learning & Resource Hub CMS
app.get('/api/articles', (req, res) => {
  const includeAll = req.query.includeAll === '1';
  const user = getAuthenticatedUser(req);
  const canViewAll = includeAll && user?.role === 'admin';
  res.json({
    categories: RESOURCE_CATEGORIES,
    articles: listArticles(canViewAll),
  });
});

app.get('/api/articles/:slug', (req, res) => {
  const article = getArticleBySlug(req.params.slug);
  if (!article || article.status !== 'published') {
    const user = getAuthenticatedUser(req);
    if (!article || user?.role !== 'admin') {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
  }
  const related = listArticles(false)
    .filter((a) => a.slug !== article.slug && a.category === article.category)
    .slice(0, 3);
  res.json({ article, related });
});

app.post('/api/articles', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator sign-in required to publish resources.' });
    return;
  }
  const title = String(req.body?.title || '').trim();
  const summary = String(req.body?.summary || '').trim();
  const bodyText = String(req.body?.content || '').trim();
  const category = String(req.body?.category || 'Technology') as ResourceArticle['category'];
  const status = (req.body?.status || 'published') as 'published' | 'scheduled' | 'draft';
  const scheduledFor = req.body?.scheduledFor ? String(req.body.scheduledFor) : undefined;

  if (!title || !summary || !bodyText || !RESOURCE_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Title, summary, valid category, and content are required.' });
    return;
  }

  const created = createArticle({
    title,
    summary,
    content: bodyText.split(/\n{2,}/),
    category,
    status,
    scheduledFor,
  });
  res.status(201).json({ article: created });
});

app.patch('/api/articles/:id', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator sign-in required.' });
    return;
  }
  const status = String(req.body?.status || '') as 'published' | 'scheduled' | 'draft';
  if (!['published', 'scheduled', 'draft'].includes(status)) {
    res.status(400).json({ error: 'Invalid article status.' });
    return;
  }
  const updated = updateArticleStatus(req.params.id, status);
  if (!updated) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ article: updated });
});

// Authentication & User Workspace Routes
app.post('/api/auth/signup', (req, res) => {
  try {
    const email = String(req.body?.email || '');
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.fullName || '');
    const result = registerLocalUser(email, password, fullName);
    res.status(201).json({ ...result, mode: 'local-demo' });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Signup failed.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const email = String(req.body?.email || '');
    const password = String(req.body?.password || '');
    const result = loginLocalUser(email, password);
    res.json({ ...result, mode: 'local-demo' });
  } catch (err) {
    res.status(401).json({ error: err instanceof Error ? err.message : 'Login failed.' });
  }
});

app.post('/api/auth/demo-login', (_req, res) => {
  const result = loginDemoMember();
  res.json({ ...result, mode: 'local-demo' });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  res.json({
    ok: true,
    message:
      'If an account exists for that email, password reset instructions have been prepared (connect Supabase Auth in production to send live verification emails).',
  });
});

app.post('/api/auth/verify-email', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const updated = verifyUserEmail(user.id);
  res.json({ user: updated });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

app.put('/api/user/preferences', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const updated = updateUserPreferences(user.id, req.body || {});
  res.json({ user: updated });
});

app.post('/api/user/saved-tools', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required to save tools.' });
    return;
  }
  const toolSlug = String(req.body?.toolSlug || '').trim();
  if (!toolSlug) {
    res.status(400).json({ error: 'toolSlug is required.' });
    return;
  }
  const savedTools = toggleUserSavedTool(user.id, toolSlug);
  res.json({ savedTools });
});

app.post('/api/user/bookmarks', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required to bookmark articles.' });
    return;
  }
  const articleSlug = String(req.body?.articleSlug || '').trim();
  if (!articleSlug) {
    res.status(400).json({ error: 'articleSlug is required.' });
    return;
  }
  const bookmarks = toggleUserBookmark(user.id, articleSlug);
  res.json({ bookmarks });
});

// Authenticated User Workspace (Productivity, Travel, Writing Drafts, Learning Progress, Dashboard Layout)
app.get('/api/workspace', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required to access your personal workspace.' });
    return;
  }
  res.json({ workspace: getUserWorkspace(user.id) });
});

app.put('/api/workspace', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required to save workspace changes.' });
    return;
  }
  const updated = updateUserWorkspace(user.id, req.body || {});
  res.json({ workspace: updated });
});

// Newsletter & Contact
app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  newsletterList.add(email);
  res.json({
    ok: true,
    message: 'Subscribed to WORLDKIT weekly global digest.',
    subscriberCount: newsletterList.size,
  });
});

app.post('/api/contact', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    res.status(400).json({ error: 'Please provide your name, a valid email, and a message (10+ characters).' });
    return;
  }
  contactMessages.push({
    id: `msg-${Date.now()}`,
    name: name.slice(0, 80),
    email: email.slice(0, 120),
    subject: subject.slice(0, 120) || 'General Inquiry',
    message: message.slice(0, 2000),
    createdAt: new Date().toISOString(),
  });
  res.json({
    ok: true,
    message: 'Your inquiry has been logged for the WORLDKIT team.',
  });
});

// Free Launch Stack & Usage Limits Metadata
app.get('/api/free-tier/limits', (_req, res) => {
  res.json({
    freeLaunchMode: true,
    hosting: 'Vercel Free Tier (Hobby: 100 GB bandwidth/mo, Serverless API functions)',
    databaseAndAuth: 'Optional Supabase Free Tier (500 MB database, 50,000 MAU) or built-in local session store',
    services: [
      { name: 'Open-Meteo Weather & Geocoding', limit: '10,000 free non-commercial calls/day · 15-min cache' },
      { name: 'Open ER-API & Frankfurter ECB', limit: 'Free public FX endpoints · 30-min cache' },
      { name: 'REST Countries v3.1 & Nager.Date', limit: 'Free public APIs · 6h / 12h cache' },
      { name: 'Public RSS Feeds (BBC, NASA, UN)', limit: 'Free syndication feeds · 15-min cache' },
      { name: 'Google Gemini API Free Tier (Optional)', limit: '15 RPM server-side rate guard · offline fallback' },
    ],
  });
});

// Unmatched API endpoints return structured 404 JSON rather than falling through to SPA HTML
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

function getRequestOrigin(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  const base = configured && configured !== 'MY_APP_URL' ? configured : `${req.protocol}://${req.get('host')}`;
  return base.replace(/\/+$/, '');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceMetaTag(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const safe = escapeHtmlAttr(content);
  const pattern = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[\\s\\S]*?"\\s*/?>`, 'i');
  const replacement = `<meta ${attr}="${key}" content="${safe}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function injectServerSeoIntoHtml(baseHtml: string, req: express.Request): { html: string; statusCode: number } {
  const origin = getRequestOrigin(req);
  const pathname = req.path || '/';
  const toolSlug = pathname === '/tools' && typeof req.query.tool === 'string' ? req.query.tool : null;
  const activeTool = toolSlug ? TOOLS_CATALOG.find((t) => t.slug === toolSlug) || null : null;

  let article: ResourceArticle | null = null;
  let missingArticle = false;
  if (pathname.startsWith('/resources/')) {
    const slug = pathname.slice('/resources/'.length);
    const found = getArticleBySlug(slug);
    if (found && found.status === 'published') {
      article = found;
    } else {
      missingArticle = true;
    }
  }

  const seo = resolveSeoMetadata({
    pathname,
    origin,
    tool: activeTool,
    article,
    missingArticle,
  });

  const canonicalUrl = `${origin}${seo.canonicalPath}`;
  const imageUrl = seo.imagePath.startsWith('http') ? seo.imagePath : `${origin}${seo.imagePath}`;
  const safeJsonLd = JSON.stringify(seo.structuredData).replace(/</g, '\\u003c');

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(seo.title)}</title>`);
  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`;
  if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i.test(html)) {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, canonicalTag);
  } else {
    html = html.replace('</head>', `    ${canonicalTag}\n  </head>`);
  }
  html = replaceMetaTag(html, 'name', 'description', seo.description);
  html = replaceMetaTag(html, 'name', 'robots', seo.robots);
  html = replaceMetaTag(html, 'property', 'og:type', seo.ogType);
  html = replaceMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:title', seo.ogTitle);
  html = replaceMetaTag(html, 'property', 'og:description', seo.description);
  html = replaceMetaTag(html, 'property', 'og:image', imageUrl);
  html = replaceMetaTag(html, 'property', 'og:image:alt', seo.imageAlt);
  html = replaceMetaTag(html, 'name', 'twitter:title', seo.ogTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', seo.description);
  html = replaceMetaTag(html, 'name', 'twitter:image', imageUrl);
  html = replaceMetaTag(html, 'name', 'twitter:image:alt', seo.imageAlt);

  if (seo.ogType === 'article' && seo.publishedTime) {
    html = replaceMetaTag(html, 'property', 'article:published_time', seo.publishedTime);
    if (seo.modifiedTime) {
      html = replaceMetaTag(html, 'property', 'article:modified_time', seo.modifiedTime);
    }
    if (seo.section) {
      html = replaceMetaTag(html, 'property', 'article:section', seo.section);
    }
  }

  html = html.replace(
    /<script\s+id="worldkit-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="worldkit-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  );

  return { html, statusCode: seo.isNotFound ? 404 : 200 };
}

// SEO: robots.txt & sitemap.xml
app.get('/robots.txt', (req, res) => {
  const origin = getRequestOrigin(req);
  res
    .type('text/plain')
    .send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const origin = getRequestOrigin(req);
  const staticUrls = SITEMAP_PUBLIC_ROUTES.map(
    (entry) =>
      `  <url><loc>${escapeXml(`${origin}${entry.path}`)}</loc><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`,
  );
  const toolUrls = TOOLS_CATALOG.map(
    (tool) =>
      `  <url><loc>${escapeXml(`${origin}/tools?tool=${encodeURIComponent(tool.slug)}`)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
  );
  const articleUrls = listArticles(false).map(
    (a) =>
      `  <url><loc>${escapeXml(`${origin}/resources/${a.slug}`)}</loc><lastmod>${escapeXml(a.updatedAt)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
  );

  const urls = [...staticUrls, ...toolUrls, ...articleUrls].join('\n');

  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    );
});

async function startServer() {
  startScheduledSync();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexFile = path.join(distDir, 'index.html');
    const cachedDistHtml = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, 'utf-8') : null;

    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const baseHtml = cachedDistHtml || (fs.existsSync(indexFile) ? fs.readFileSync(indexFile, 'utf-8') : null);
      if (!baseHtml) {
        res.status(404).send('Production build not found. Run npm run build first.');
        return;
      }
      const { html, statusCode } = injectServerSeoIntoHtml(baseHtml, req);
      res.status(statusCode).type('html').send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WORLDKIT server listening on http://localhost:${PORT}`);
  });
}

export default app;

if (!process.env.VERCEL) {
  startServer();
}

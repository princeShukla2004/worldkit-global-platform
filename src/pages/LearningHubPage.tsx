import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Volume2,
  CheckCircle2,
  BookOpen,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const STARTER_QUIZZES: Record<string, QuizQuestion[]> = {
  'World Geography & Capitals': [
    {
      question: 'Which city is the capital of Australia?',
      options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'],
      correctIndex: 2,
      explanation: 'Canberra was selected as Australia’s capital in 1908 as a compromise between Sydney and Melbourne.',
    },
    {
      question: 'Which river passes through Cairo, Egypt?',
      options: ['Tigris', 'Nile', 'Zambezi', 'Danube'],
      correctIndex: 1,
      explanation: 'The Nile flows northward through northeastern Africa into the Mediterranean Sea.',
    },
    {
      question: 'What is the official ISO 3166-1 alpha-2 country code for Switzerland?',
      options: ['SW', 'SZ', 'CH', 'SR'],
      correctIndex: 2,
      explanation: 'CH stands for Confoederatio Helvetica, Switzerland’s Latin official designation.',
    },
    {
      question: 'Which mountain range separates Europe and Asia across western Russia and Kazakhstan?',
      options: ['Alps', 'Ural Mountains', 'Andes', 'Carpathians'],
      correctIndex: 1,
      explanation: 'The Ural Mountains form a traditional physiographic boundary between Europe and Asia.',
    },
  ],
  'Global Finance & Currencies': [
    {
      question: 'Which currency uses the ISO 4217 code JPY?',
      options: ['Chinese Yuan', 'Japanese Yen', 'Jordanian Dinar', 'South Korean Won'],
      correctIndex: 1,
      explanation: 'JPY is the ISO 4217 code for the Japanese Yen.',
    },
    {
      question: 'Why does compounding accelerate returns over long investment horizons?',
      options: [
        'Returns are earned on both principal and previously accumulated returns',
        'Inflation always reverses after 10 years',
        'Principal doubles automatically every year',
        'Taxes are eliminated after 5 years',
      ],
      correctIndex: 0,
      explanation: 'Compound growth applies the rate of return to an expanding balance that includes prior gains.',
    },
    {
      question: 'What does a 3-letter currency code such as CHF denote?',
      options: ['Chilean Franc', 'Swiss Franc', 'Chinese Florin', 'Czech Halier'],
      correctIndex: 1,
      explanation: 'CHF is the ISO 4217 code for the Swiss Franc.',
    },
  ],
};

interface VocabCard {
  id: string;
  lang: string;
  langCode: string;
  phrase: string;
  pronunciation: string;
  meaning: string;
}

const VOCAB_DECK: VocabCard[] = [
  { id: 'v-es-1', lang: 'Spanish', langCode: 'es-ES', phrase: 'Buenos días, ¿cómo estás?', pronunciation: 'BWEH-nos DEE-as, KOH-moh es-TAS', meaning: 'Good morning, how are you?' },
  { id: 'v-es-2', lang: 'Spanish', langCode: 'es-ES', phrase: 'Muchas gracias por tu ayuda', pronunciation: 'MOO-chas GRAH-syas por too ah-YOO-da', meaning: 'Thank you very much for your help' },
  { id: 'v-fr-1', lang: 'French', langCode: 'fr-FR', phrase: 'Bonjour, enchanté de vous rencontrer', pronunciation: 'bon-ZHOOR, on-shon-TAY duh voo ron-kon-TRAY', meaning: 'Hello, pleased to meet you' },
  { id: 'v-de-1', lang: 'German', langCode: 'de-DE', phrase: 'Könnten Sie mir bitte helfen?', pronunciation: 'KUHN-ten zee meer BIT-te HEL-fen', meaning: 'Could you please help me?' },
  { id: 'v-hi-1', lang: 'Hindi', langCode: 'hi-IN', phrase: 'नमस्ते, आपका स्वागत है', pronunciation: 'Namaste, aapka swagat hai', meaning: 'Hello, you are welcome' },
  { id: 'v-ja-1', lang: 'Japanese', langCode: 'ja-JP', phrase: 'ありがとうございます', pronunciation: 'Arigatō gozaimasu', meaning: 'Thank you very much (polite)' },
  { id: 'v-ar-1', lang: 'Arabic', langCode: 'ar-SA', phrase: 'مرحباً، كيف حالك؟', pronunciation: 'Marhaban, kayfa haluk?', meaning: 'Hello, how are you?' },
  { id: 'v-fr-2', lang: 'French', langCode: 'fr-FR', phrase: 'Où se trouve la gare ?', pronunciation: 'oo suh troov la gar', meaning: 'Where is the train station?' },
];

interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  readingTimeMinutes: number;
}

export function LearningHubPage() {
  const { authToken, user, setAuthModalOpen, workspace, saveWorkspace } = useApp();
  const [tab, setTab] = useState<'quizzes' | 'vocab' | 'articles'>('quizzes');

  // Quiz state
  const [topic, setTopic] = useState('World Geography & Capitals');
  const [customTopic, setCustomTopic] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>(STARTER_QUIZZES['World Geography & Capitals']);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizErr, setQuizErr] = useState('');

  // Articles state
  const [articles, setArticles] = useState<ArticleItem[]>([]);

  useEffect(() => {
    fetch('/api/articles')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.articles)) setArticles(d.articles);
      })
      .catch(() => {});
  }, []);

  const selectStarterQuiz = (key: string) => {
    setTopic(key);
    setQuestions(STARTER_QUIZZES[key]);
    setAnswers({});
    setSubmitted(false);
    setQuizErr('');
  };

  const generateAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;
    setQuizBusy(true);
    setQuizErr('');
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ topic: customTopic.trim(), count: 5 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to generate custom quiz.');
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('No questions returned.');
      }
      setTopic(customTopic.trim());
      setQuestions(data.questions);
      setAnswers({});
      setSubmitted(false);
    } catch (err) {
      setQuizErr(err instanceof Error ? err.message : 'Quiz generation failed.');
    } finally {
      setQuizBusy(false);
    }
  };

  const submitQuiz = async () => {
    setSubmitted(true);
    const score = questions.reduce(
      (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
      0,
    );
    const attempt = {
      id: `quiz-${Date.now()}`,
      topic,
      score,
      total: questions.length,
      takenAt: new Date().toISOString(),
    };
    await saveWorkspace({
      learningProgress: {
        ...workspace.learningProgress,
        quizHistory: [attempt, ...workspace.learningProgress.quizHistory],
      },
    });
  };

  const toggleVocabMastered = async (id: string) => {
    const exists = workspace.learningProgress.masteredVocabIds.includes(id);
    const next = exists
      ? workspace.learningProgress.masteredVocabIds.filter((x) => x !== id)
      : [...workspace.learningProgress.masteredVocabIds, id];
    await saveWorkspace({
      learningProgress: {
        ...workspace.learningProgress,
        masteredVocabIds: next,
      },
    });
  };

  const toggleArticleDone = async (slug: string) => {
    const exists = workspace.learningProgress.completedArticleSlugs.includes(slug);
    const next = exists
      ? workspace.learningProgress.completedArticleSlugs.filter((x) => x !== slug)
      : [...workspace.learningProgress.completedArticleSlugs, slug];
    await saveWorkspace({
      learningProgress: {
        ...workspace.learningProgress,
        completedArticleSlugs: next,
      },
    });
  };

  const pronounce = (text: string, langCode: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode;
    window.speechSynthesis.speak(u);
  };

  const quizHistory = workspace.learningProgress.quizHistory;
  const masteredCount = workspace.learningProgress.masteredVocabIds.length;
  const readCount = workspace.learningProgress.completedArticleSlugs.length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 05 · Learning Hub</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Interactive Learning Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Practice knowledge quizzes, multilingual vocabulary flashcards, and curated educational guides with tracked progress.
          </p>
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Sign In to Save Progress
          </button>
        )}
      </div>

      {/* Real Computed Progress Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4">
          <p className="text-xs text-slate-500">Quizzes Completed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {quizHistory.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4">
          <p className="text-xs text-slate-500">Vocabulary Mastered</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {masteredCount} / {VOCAB_DECK.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4">
          <p className="text-xs text-slate-500">Articles Completed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {readCount} {articles.length > 0 ? `/ ${articles.length}` : ''}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        {[
          { id: 'quizzes', label: 'Interactive Quizzes', icon: Award },
          { id: 'vocab', label: 'Multilingual Vocabulary', icon: GraduationCap },
          { id: 'articles', label: 'Daily Articles', icon: BookOpen },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* QUIZZES */}
      {tab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">Curated Decks</h2>
              {Object.keys(STARTER_QUIZZES).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => selectStarterQuiz(k)}
                  className={`w-full text-start rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    topic === k
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  {k}
                </button>
              ))}

              <form onSubmit={generateAiQuiz} className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Generate Custom AI Quiz</p>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Topic (e.g., Renewable Energy, HTML5)..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={quizBusy || !customTopic.trim()}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{quizBusy ? 'Generating...' : 'Generate 5 Questions'}</span>
                </button>
                {quizErr && <p className="text-[11px] text-rose-500">{quizErr}</p>}
              </form>
            </div>

            {quizHistory.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-2">
                <h3 className="font-display text-xs font-semibold text-slate-500 uppercase">Recent Attempts</h3>
                {quizHistory.slice(0, 5).map((q) => (
                  <div key={q.id} className="flex justify-between text-xs">
                    <span className="truncate text-slate-700 dark:text-slate-300">{q.topic}</span>
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      {q.score}/{q.total}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>

          <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{topic}</h2>
            <div className="space-y-5">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = answers[qIdx] === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let cls =
                        'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500';
                      if (submitted) {
                        if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                        else if (chosen) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                      } else if (chosen) {
                        cls = 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300';
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && <p className="text-xs text-slate-500 leading-relaxed">{q.explanation}</p>}
                </div>
              ))}
            </div>

            {!submitted ? (
              <button
                type="button"
                onClick={() => void submitQuiz()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Check Answers &amp; Record Score
              </button>
            ) : (
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                Score: {questions.reduce((acc, q, i) => (answers[i] === q.correctIndex ? acc + 1 : acc), 0)} / {questions.length}
              </p>
            )}
          </section>
        </div>
      )}

      {/* VOCABULARY */}
      {tab === 'vocab' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VOCAB_DECK.map((card) => {
            const mastered = workspace.learningProgress.masteredVocabIds.includes(card.id);
            return (
              <div
                key={card.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{card.lang}</span>
                    <button
                      type="button"
                      onClick={() => pronounce(card.phrase, card.langCode)}
                      aria-label={`Listen to ${card.phrase}`}
                      className="p-1 text-slate-500 hover:text-blue-500"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">{card.phrase}</p>
                  <p className="text-[11px] font-mono text-slate-500">{card.pronunciation}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{card.meaning}</p>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleVocabMastered(card.id)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    mastered
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ARTICLES */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {articles.map((art) => {
            const done = workspace.learningProgress.completedArticleSlugs.includes(art.slug);
            return (
              <div
                key={art.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500">
                    {art.category} · {art.readingTimeMinutes} min read
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{art.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{art.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                  <Link
                    to={`/resources/${art.slug}`}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Read Full Guide →
                  </Link>
                  <button
                    type="button"
                    onClick={() => void toggleArticleDone(art.slug)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {done ? 'Completed' : 'Mark Read'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

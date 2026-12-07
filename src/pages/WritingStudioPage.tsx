import React, { useState } from 'react';
import {
  PenTool,
  Sparkles,
  Download,
  Save,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useApp, type WritingDraft } from '../context/AppContext';
import { CopyButton } from '../tools/TimeDateTools';

type WritingMode = 'email' | 'grammar' | 'rewrite' | 'resume' | 'cover_letter' | 'social';

const MODES: Array<{ id: WritingMode; label: string; extraLabel: string; extraPlaceholder: string; inputPlaceholder: string }> = [
  {
    id: 'email',
    label: 'Email Writer',
    extraLabel: 'Recipient & Context',
    extraPlaceholder: 'e.g., Hiring manager, client update, support follow-up',
    inputPlaceholder: 'Describe the purpose of your email and the key points to cover...',
  },
  {
    id: 'grammar',
    label: 'Grammar & Clarity',
    extraLabel: 'Focus Area (Optional)',
    extraPlaceholder: 'e.g., Conciseness, punctuation, ESL polish',
    inputPlaceholder: 'Paste your paragraph or draft to check grammar, spelling, and readability...',
  },
  {
    id: 'rewrite',
    label: 'Rewriter',
    extraLabel: 'Target Audience',
    extraPlaceholder: 'e.g., Executive stakeholders, students, general readers',
    inputPlaceholder: 'Paste text to rewrite in your selected tone...',
  },
  {
    id: 'resume',
    label: 'Resume Builder',
    extraLabel: 'Target Role',
    extraPlaceholder: 'e.g., Senior Frontend Engineer, Data Analyst',
    inputPlaceholder: 'List your real experience, skills, projects, and education (only provided facts will be used)...',
  },
  {
    id: 'cover_letter',
    label: 'Cover Letter',
    extraLabel: 'Role & Company',
    extraPlaceholder: 'e.g., Product Designer at Northstar Labs',
    inputPlaceholder: 'Summarize your relevant background and why you want to apply...',
  },
  {
    id: 'social',
    label: 'Social Captions',
    extraLabel: 'Platform',
    extraPlaceholder: 'e.g., LinkedIn, X, Instagram',
    inputPlaceholder: 'Describe the announcement, article, or milestone you want to share...',
  },
];

export function WritingStudioPage() {
  const { authToken, user, setAuthModalOpen, integrations, workspace, saveWorkspace } = useApp();
  const [mode, setMode] = useState<WritingMode>('email');
  const [tone, setTone] = useState('professional');
  const [variations, setVariations] = useState(1);
  const [extra, setExtra] = useState('');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const activeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  const generate = async () => {
    if (!inputText.trim()) {
      setError('Enter your prompt details or draft text first.');
      return;
    }
    setBusy(true);
    setError('');
    setStatusMsg('');

    try {
      const res = await fetch('/api/ai/writing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          mode,
          tone,
          variations,
          extra,
          input: inputText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed.');
      setOutputText(data.output);
      if (!draftTitle) {
        setDraftTitle(`${activeMeta.label} · ${new Date().toLocaleDateString()}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate writing.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!outputText.trim()) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const draft: WritingDraft = {
        id: `draft-${Date.now()}`,
        mode,
        title: (draftTitle || `${activeMeta.label} Draft`).trim().slice(0, 120),
        content: outputText,
        createdAt: new Date().toISOString(),
      };
      await saveWorkspace({
        writingDrafts: [draft, ...workspace.writingDrafts],
      });
      setStatusMsg('Saved to your personal Writing Studio drafts.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  const deleteDraft = async (id: string) => {
    await saveWorkspace({
      writingDrafts: workspace.writingDrafts.filter((d) => d.id !== id),
    });
  };

  const downloadOutput = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(draftTitle || mode).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const outputWords = outputText.trim() ? outputText.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 03 · AI Writing Studio</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            AI Writing Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Draft clear emails, polish grammar, rewrite tone, structure factual resumes, write cover letters, and create social captions.
          </p>
        </div>
        {!integrations.geminiConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Configure `GEMINI_API_KEY` on the server to enable live AI generation.</span>
          </div>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === m.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Controls */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="concise">Concise</option>
                <option value="persuasive">Persuasive</option>
                <option value="academic">Academic</option>
                <option value="executive">Executive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Variations</label>
              <select
                value={variations}
                onChange={(e) => setVariations(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                <option value={1}>1 Output</option>
                <option value={3}>3 Variations</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">{activeMeta.extraLabel}</label>
            <input
              type="text"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder={activeMeta.extraPlaceholder}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Details or Source Draft</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              placeholder={activeMeta.inputPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs leading-relaxed"
            />
          </div>

          <button
            type="button"
            disabled={busy || !inputText.trim()}
            onClick={generate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{busy ? 'Generating...' : `Generate ${activeMeta.label}`}</span>
          </button>
        </section>

        {/* Output Editor & Saved Drafts */}
        <section className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <PenTool className="h-4 w-4 text-blue-500" />
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Draft title..."
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-2.5 py-1 text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">{outputWords} words</span>
            </div>

            <textarea
              value={outputText}
              onChange={(e) => setOutputText(e.target.value)}
              rows={13}
              placeholder="Your generated text will appear here. You can edit it freely before saving or downloading..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!outputText.trim() || saving}
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{user ? (saving ? 'Saving...' : 'Save Draft') : 'Sign In to Save Draft'}</span>
                </button>
                <button
                  type="button"
                  disabled={!outputText.trim()}
                  onClick={downloadOutput}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .md</span>
                </button>
              </div>
              <CopyButton text={outputText} />
            </div>
          </div>

          {/* Saved Drafts Drawer */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Saved Writing Drafts
              </h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Sign In to Sync Drafts
                </button>
              )}
            </div>

            {workspace.writingDrafts.length === 0 ? (
              <p className="text-xs text-slate-500">
                {user
                  ? 'No saved drafts yet. Generate or edit text above and click Save Draft.'
                  : 'Sign in to store and revisit your emails, resumes, and cover letter drafts across sessions.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {workspace.writingDrafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDraftTitle(d.title);
                        setOutputText(d.content);
                      }}
                      className="text-start min-w-0 flex-1"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{d.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {d.mode} · {new Date(d.createdAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDraft(d.id)}
                      aria-label={`Delete ${d.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

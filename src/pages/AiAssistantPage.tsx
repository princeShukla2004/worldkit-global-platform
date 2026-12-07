import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bot, Send, Trash2, Plus, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CopyButton } from '../tools/TimeDateTools';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

const SUGGESTED_PROMPTS = [
  'Explain quantum computing in simple language.',
  'Summarize this document: Global remote teams coordinate across IANA timezones to avoid scheduling mistakes during daylight saving shifts.',
  'Help me plan my day with deep work blocks and breaks.',
  'Translate this text into Spanish: Welcome to WORLDKIT, your global digital companion.',
  'Explain a difficult concept: How does compound interest grow faster over longer horizons?',
];

export function AiAssistantPage() {
  const { integrations, language } = useApp();
  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get('prompt') || '';

  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: 'session-1',
      title: 'New Conversation',
      messages: [],
    },
  ]);
  const [activeId, setActiveId] = useState('session-1');
  const [input, setInput] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoNotice, setDemoNotice] = useState(!integrations.geminiConfigured);

  useEffect(() => {
    setDemoNotice(!integrations.geminiConfigured);
  }, [integrations.geminiConfigured]);

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...activeSession.messages, userMsg];
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: s.messages.length === 0 ? content.slice(0, 40) : s.title,
              messages: nextMessages,
            }
          : s,
      ),
    );
    if (!textOverride) setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.demoMode) setDemoNotice(true);
        throw new Error(data.error || 'AI service returned an error.');
      }

      const assistantMsg: ChatMessage = {
        id: `m-${Date.now()}-ai`,
        role: 'assistant',
        content: data.reply,
        timestamp: data.timestamp || new Date().toISOString(),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSession.id ? { ...s, messages: [...nextMessages, assistantMsg] } : s,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setLoading(false);
    }
  };

  const createNewChat = () => {
    const id = `session-${Date.now()}`;
    setSessions((prev) => [{ id, title: 'New Conversation', messages: [] }, ...prev]);
    setActiveId(id);
    setError('');
  };

  const clearCurrent = () => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, title: 'New Conversation', messages: [] } : s)),
    );
    setError('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[620px]">
        {/* Chat History Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <button
              type="button"
              onClick={createNewChat}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              <span>New Conversation</span>
            </button>

            <div className="space-y-1">
              <p className="px-2 text-[11px] font-semibold text-slate-500">History</p>
              {sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveId(s.id)}
                  className={`w-full text-start rounded-lg px-3 py-2 text-xs truncate transition-colors ${
                    s.id === activeSession.id
                      ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={clearCurrent}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Conversation</span>
          </button>
        </aside>

        {/* Main Chat Panel */}
        <section className="lg:col-span-9 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] flex flex-col overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <div>
                <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  WORLDKIT AI Assistant
                </h1>
                <p className="text-xs text-slate-500">
                  {demoNotice ? 'Demo Mode (Configure GEMINI_API_KEY in Settings > Secrets)' : 'Connected via server-side Gemini integration'}
                </p>
              </div>
            </div>
          </div>

          {demoNotice && (
            <div className="mx-6 mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
              <div>
                <span className="font-semibold">AI Free-Tier Notice:</span> Live Gemini responses require `GEMINI_API_KEY` configured on the server. When unconfigured or rate-limited, requests report status honestly while all 35+ offline utilities remain active.
              </div>
            </div>
          )}

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {activeSession.messages.length === 0 ? (
              <div className="py-6 space-y-6">
                <div className="max-w-lg">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    How can WORLDKIT AI help you today?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Choose a suggested prompt below or ask any question in your preferred language.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendMessage(p)}
                      className="text-start rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Specialized AI Workspaces
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {[
                      { to: '/documents', label: 'AI Document Intelligence' },
                      { to: '/writing', label: 'AI Writing Studio' },
                      { to: '/voice-ai', label: 'Voice AI' },
                      { to: '/travel', label: 'Global Travel Assistant' },
                    ].map((ws) => (
                      <Link
                        key={ws.to}
                        to={ws.to}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 font-medium text-blue-600 dark:text-blue-400 hover:border-blue-500 transition-colors"
                      >
                        {ws.label} →
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    {msg.role === 'assistant' && (
                      <div className="pt-1 flex justify-end">
                        <CopyButton text={msg.content} />
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="border-t border-slate-200 dark:border-slate-800 p-4 flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything — explain a concept, translate, summarize, or plan..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

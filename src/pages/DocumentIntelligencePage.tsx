import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  FileText,
  Upload,
  Sparkles,
  MessageSquare,
  ListChecks,
  GitCompare,
  ScanText,
  Send,
  Download,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CopyButton } from '../tools/TimeDateTools';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type DocTab = 'summarize' | 'notes' | 'chat' | 'ocr' | 'compare';

interface DocChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

function computeLineDiff(textA: string, textB: string): DiffLine[] {
  const linesA = textA.split(/\r?\n/);
  const linesB = textB.split(/\r?\n/);
  const setA = new Set(linesA.map((l) => l.trim()).filter(Boolean));
  const setB = new Set(linesB.map((l) => l.trim()).filter(Boolean));
  const out: DiffLine[] = [];

  for (const line of linesA) {
    const t = line.trim();
    if (!t) continue;
    if (setB.has(t)) out.push({ type: 'same', text: line });
    else out.push({ type: 'removed', text: line });
  }
  for (const line of linesB) {
    const t = line.trim();
    if (!t) continue;
    if (!setA.has(t)) out.push({ type: 'added', text: line });
  }
  return out.slice(0, 200);
}

export function DocumentIntelligencePage() {
  const { authToken, integrations } = useApp();
  const [activeTab, setActiveTab] = useState<DocTab>('summarize');
  const [docTitle, setDocTitle] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [compareText, setCompareText] = useState('');
  const [pageImages, setPageImages] = useState<Array<{ pageNum: number; dataUrl: string }>>([]);
  const [extracting, setExtracting] = useState(false);

  const [aiResult, setAiResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Chat state
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<DocChatEntry[]>([]);

  // OCR state
  const [ocrPreview, setOcrPreview] = useState('');
  const [ocrMime, setOcrMime] = useState('image/png');
  const [ocrText, setOcrText] = useState('');

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'A' | 'B') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setExtracting(true);
    try {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const buf = new Uint8Array(await file.arrayBuffer());
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const extractedPages: string[] = [];
        const renderedPreviews: Array<{ pageNum: number; dataUrl: string }> = [];
        const maxTextPages = Math.min(pdf.numPages, 40);

        for (let i = 1; i <= maxTextPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (pageText) extractedPages.push(`[Page ${i}]\n${pageText}`);

          if (target === 'A' && i <= 3) {
            const viewport = page.getViewport({ scale: 1.25 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              await page.render({ canvasContext: ctx, canvas, viewport }).promise;
              renderedPreviews.push({ pageNum: i, dataUrl: canvas.toDataURL('image/png') });
            }
          }
        }

        const joined = extractedPages.join('\n\n');
        if (target === 'A') {
          setDocTitle(file.name);
          setDocumentText(
            joined ||
              'No embedded selectable text found in this PDF. Switch to the OCR tab below to extract text from the rendered PDF pages.',
          );
          setPageImages(renderedPreviews);
          if (!joined && renderedPreviews[0]) {
            setOcrPreview(renderedPreviews[0].dataUrl);
            setOcrMime('image/png');
          }
        } else {
          setCompareText(joined || '');
        }
      } else {
        const text = await file.text();
        if (target === 'A') {
          setDocTitle(file.name);
          setDocumentText(text.slice(0, 32000));
          setPageImages([]);
        } else {
          setCompareText(text.slice(0, 16000));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read the uploaded file.');
    } finally {
      setExtracting(false);
    }
  };

  const runDocumentAi = async (task: 'summarize' | 'notes' | 'compare') => {
    if (!documentText.trim()) {
      setError('Upload a PDF/text file or paste document text first.');
      return;
    }
    if (task === 'compare' && !compareText.trim()) {
      setError('Provide Document B text to run AI comparison.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai/document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          task,
          documentText,
          compareText: task === 'compare' ? compareText : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Document analysis failed.');
      setAiResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setBusy(false);
    }
  };

  const sendDocQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatQuestion.trim();
    if (!q || !documentText.trim() || busy) return;

    const userMsg: DocChatEntry = { id: `u-${Date.now()}`, role: 'user', text: q };
    setChatHistory((prev) => [...prev, userMsg]);
    setChatQuestion('');
    setBusy(true);
    setError('');

    try {
      const res = await fetch('/api/ai/document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          task: 'chat',
          documentText,
          question: q,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Document Q&A failed.');
      setChatHistory((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.result },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document chat failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleOcrFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Select a PNG, JPEG, or WebP image for OCR.');
      return;
    }
    setError('');
    setOcrMime(file.type);
    const reader = new FileReader();
    reader.onload = () => setOcrPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const runOcr = async () => {
    if (!ocrPreview) {
      setError('Select an image or PDF page preview first.');
      return;
    }
    const base64Data = ocrPreview.split(',')[1] || '';
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai/ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ mimeType: ocrMime, base64Data }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OCR failed.');
      setOcrText(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OCR extraction failed.');
    } finally {
      setBusy(false);
    }
  };

  const downloadMarkdown = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const localDiff =
    activeTab === 'compare' && documentText.trim() && compareText.trim()
      ? computeLineDiff(documentText, compareText)
      : [];

  const tabs: Array<{ id: DocTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'summarize', label: 'Summarize', icon: Sparkles },
    { id: 'notes', label: 'Notes Generator', icon: ListChecks },
    { id: 'chat', label: 'PDF / Doc Chat', icon: MessageSquare },
    { id: 'ocr', label: 'Image & PDF OCR', icon: ScanText },
    { id: 'compare', label: 'Compare Docs', icon: GitCompare },
  ];

  const wordCount = documentText.trim() ? documentText.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 01 · Document Intelligence</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            AI Document Intelligence
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Extract PDF text in-browser, run image &amp; scanned-page OCR, generate structured study notes, chat with documents, and compare drafts.
          </p>
        </div>
        {!integrations.geminiConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>AI operations require server `GEMINI_API_KEY`. Local PDF extraction and line-diff work offline.</span>
          </div>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Source Document Panel */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" />
              <span>{docTitle || 'Source Document (Document A)'}</span>
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">{wordCount} words</span>
          </div>

          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-4 cursor-pointer hover:border-blue-500 transition-colors text-xs font-medium text-slate-700 dark:text-slate-200">
            <Upload className="h-4 w-4 text-blue-500" />
            <span>{extracting ? 'Extracting document...' : 'Upload PDF, TXT, or Markdown file'}</span>
            <input
              type="file"
              accept=".pdf,.txt,.md,.csv,.json,application/pdf,text/plain"
              onChange={(e) => handleDocumentUpload(e, 'A')}
              className="hidden"
            />
          </label>

          <textarea
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            rows={14}
            placeholder="Paste document text here or upload a PDF above..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setDocumentText('');
                setDocTitle('');
                setPageImages([]);
                setAiResult('');
                setChatHistory([]);
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Document</span>
            </button>
            <CopyButton text={documentText} />
          </div>
        </section>

        {/* Right: Active Intelligence Workspace */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-5">
          {(activeTab === 'summarize' || activeTab === 'notes') && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {activeTab === 'summarize' ? 'Executive Summary & Takeaways' : 'Structured Study & Meeting Notes'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Grounded strictly in the uploaded or pasted source text.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy || !documentText.trim()}
                  onClick={() => runDocumentAi(activeTab)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{busy ? 'Analyzing...' : activeTab === 'summarize' ? 'Summarize Document' : 'Generate Notes'}</span>
                </button>
              </div>

              {aiResult ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                    {aiResult}
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <CopyButton text={aiResult} />
                    <button
                      type="button"
                      onClick={() => downloadMarkdown(aiResult, `worldkit-${activeTab}.md`)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download .md</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
                  Upload a PDF or paste text on the left, then run {activeTab === 'summarize' ? 'Summarize Document' : 'Generate Notes'}.
                </div>
              )}
            </>
          )}

          {activeTab === 'chat' && (
            <div className="flex flex-col h-full min-h-[420px] space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Interactive PDF &amp; Document Chat
                </h2>
                <p className="text-xs text-slate-500">Ask specific questions answered directly from your document text.</p>
              </div>

              <div className="flex-1 max-h-[340px] overflow-y-auto space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                {chatHistory.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No questions asked yet. Try asking for key dates, definitions, or action items from your document.
                  </p>
                ) : (
                  chatHistory.map((m) => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                          m.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={sendDocQuestion} className="flex gap-2">
                <input
                  type="text"
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  placeholder="Ask a question about this document..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={busy || !documentText.trim() || !chatQuestion.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Ask</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'ocr' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Optical Character Recognition (OCR)
                  </h2>
                  <p className="text-xs text-slate-500">Extract text from photos, receipts, screenshots, or rendered PDF pages.</p>
                </div>
                <button
                  type="button"
                  disabled={busy || !ocrPreview}
                  onClick={runOcr}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <ScanText className="h-3.5 w-3.5" />
                  <span>{busy ? 'Extracting...' : 'Run OCR'}</span>
                </button>
              </div>

              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-3 cursor-pointer hover:border-blue-500 text-xs font-medium">
                <Upload className="h-4 w-4 text-blue-500" />
                <span>Upload PNG, JPEG, or WebP image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleOcrFile} className="hidden" />
              </label>

              {pageImages.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500">Or select a rendered PDF page:</p>
                  <div className="flex gap-2">
                    {pageImages.map((p) => (
                      <button
                        key={p.pageNum}
                        type="button"
                        onClick={() => {
                          setOcrPreview(p.dataUrl);
                          setOcrMime('image/png');
                        }}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs hover:border-blue-500"
                      >
                        Page {p.pageNum}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {ocrPreview && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                  <img src={ocrPreview} alt="OCR preview" className="max-h-56 mx-auto rounded-lg object-contain" />
                </div>
              )}

              {ocrText && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                  <div className="whitespace-pre-wrap text-xs leading-relaxed">{ocrText}</div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setDocumentText((prev) => (prev ? `${prev}\n\n${ocrText}` : ocrText))}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Send to Document A
                    </button>
                    <CopyButton text={ocrText} />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'compare' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Document Comparison (Document A vs Document B)
                  </h2>
                  <p className="text-xs text-slate-500">Instant line-by-line diff in browser + optional AI semantic comparison.</p>
                </div>
                <button
                  type="button"
                  disabled={busy || !documentText.trim() || !compareText.trim()}
                  onClick={() => runDocumentAi('compare')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{busy ? 'Comparing...' : 'AI Semantic Compare'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Document B</span>
                <label className="text-xs font-medium text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                  Upload File B
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain"
                    onChange={(e) => handleDocumentUpload(e, 'B')}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                value={compareText}
                onChange={(e) => setCompareText(e.target.value)}
                rows={6}
                placeholder="Paste or upload Document B to compare against Document A..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs"
              />

              {localDiff.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Local Line Diff ({localDiff.filter((d) => d.type !== 'same').length} changed lines)
                  </p>
                  <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-[11px] space-y-1">
                    {localDiff.map((d, idx) => (
                      <div
                        key={idx}
                        className={`px-2 py-0.5 rounded ${
                          d.type === 'added'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : d.type === 'removed'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="me-2 select-none">{d.type === 'added' ? '+' : d.type === 'removed' ? '-' : ' '}</span>
                        <span>{d.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aiResult && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs whitespace-pre-wrap leading-relaxed">
                  {aiResult}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

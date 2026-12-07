import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { CopyButton } from './TimeDateTools';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'all', 'can', 'into',
  'about', 'our', 'their', 'they', 'will', 'one', 'use', 'any', 'more',
]);

const SAMPLE_WORD_TEXT =
  'WORLDKIT connects people across every country with practical tools, live global data, and intelligent AI assistance.\n\nWhether you are calculating time zones in Tokyo, checking currency exchange rates in London, or formatting technical notes in Berlin, reliable utilities save time every day.';

function formatDurationSeconds(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0s';
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function WordCounterTool() {
  const [text, setText] = useState(SAMPLE_WORD_TEXT);
  const [ignoreStopWords, setIgnoreStopWords] = useState(true);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordTokens = trimmed ? trimmed.match(/[\p{L}\p{N}'’-]+/gu) || [] : [];
    const words = wordTokens.length;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n{2,}/).filter((p) => p.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

    const totalLetters = wordTokens.reduce((acc, w) => acc + w.length, 0);
    const avgWordLen = words > 0 ? (totalLetters / words).toFixed(1) : '0.0';
    const longestWord = wordTokens.reduce(
      (best, w) => (w.length > best.length ? w : best),
      '',
    );

    const readSeconds = words ? Math.max(1, Math.round((words / 200) * 60)) : 0;
    const speakSeconds = words ? Math.max(1, Math.round((words / 130) * 60)) : 0;

    const freq = new Map<string, number>();
    for (const raw of wordTokens) {
      const clean = raw.toLowerCase().replace(/^['’-]+|['’-]+$/g, '');
      if (!clean || clean.length < 2) continue;
      if (ignoreStopWords && STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const topTerms = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([term, count]) => ({
        term,
        count,
        pct: words > 0 ? Math.round((count / words) * 1000) / 10 : 0,
      }));

    return {
      words,
      chars,
      charsNoSpaces,
      sentences,
      paragraphs,
      lines,
      avgWordLen,
      longestWord,
      readTime: formatDurationSeconds(readSeconds),
      speakTime: formatDurationSeconds(speakSeconds),
      topTerms,
    };
  }, [text, ignoreStopWords]);

  const summaryText = `Words: ${stats.words} | Characters: ${stats.chars} (${stats.charsNoSpaces} no spaces) | Sentences: ${stats.sentences} | Paragraphs: ${stats.paragraphs} | Read time: ${stats.readTime}`;

  return (
    <div className="space-y-5">
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here..."
        aria-label="Text input for word counter"
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Words', val: stats.words },
          { label: 'Characters', val: stats.chars },
          { label: 'No Spaces', val: stats.charsNoSpaces },
          { label: 'Sentences', val: stats.sentences },
          { label: 'Paragraphs', val: stats.paragraphs },
          { label: 'Lines', val: stats.lines },
          { label: 'Read Time', val: stats.readTime },
          { label: 'Avg Word Len', val: `${stats.avgWordLen} ch` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3"
          >
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.label}</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Top Terms Density Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Top Terms &amp; Speaking Pace
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Speaking time: {stats.speakTime}
              {stats.longestWord ? ` · Longest word: "${stats.longestWord}"` : ''}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={ignoreStopWords}
              onChange={(e) => setIgnoreStopWords(e.target.checked)}
            />
            <span>Filter common stop words</span>
          </label>
        </div>

        {stats.topTerms.length === 0 ? (
          <p className="text-xs text-slate-500">Enter text to inspect keyword frequency.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {stats.topTerms.map((item) => (
              <div
                key={item.term}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.term}
                </span>
                <span className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                  {item.count}× ({item.pct}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setText('')}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            Clear Text
          </button>
          <button
            type="button"
            onClick={() => setText(SAMPLE_WORD_TEXT)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Load Sample
          </button>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={summaryText} label="Copy Stats" />
          <CopyButton text={text} label="Copy Text" />
        </div>
      </div>
    </div>
  );
}

export function CharacterCounterTool() {
  const [text, setText] = useState('One World. One Platform.');
  const bytes = useMemo(() => new TextEncoder().encode(text).length, [text]);
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
  const noSpace = text.replace(/\s/g, '').length;

  return (
    <div className="space-y-4">
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text to analyze character and UTF-8 byte counts..."
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm font-mono text-slate-900 dark:text-white"
      />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Characters', val: text.length },
          { label: 'Without Spaces', val: noSpace },
          { label: 'UTF-8 Bytes', val: bytes },
          { label: 'Lines', val: lines },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">{s.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TextCaseConverterTool() {
  const [text, setText] = useState('worldkit global digital platform');

  const transform = (mode: string) => {
    const words = text.trim().split(/[\s_-]+/).filter(Boolean);
    if (mode === 'upper') setText(text.toUpperCase());
    else if (mode === 'lower') setText(text.toLowerCase());
    else if (mode === 'title') {
      setText(
        text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
      );
    } else if (mode === 'sentence') {
      setText(
        text
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase()),
      );
    } else if (mode === 'camel') {
      setText(
        words
          .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
          .join(''),
      );
    } else if (mode === 'pascal') {
      setText(words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''));
    } else if (mode === 'snake') {
      setText(words.map((w) => w.toLowerCase()).join('_'));
    } else if (mode === 'kebab') {
      setText(words.map((w) => w.toLowerCase()).join('-'));
    }
  };

  const modes = [
    { id: 'upper', label: 'UPPERCASE' },
    { id: 'lower', label: 'lowercase' },
    { id: 'title', label: 'Title Case' },
    { id: 'sentence', label: 'Sentence case' },
    { id: 'camel', label: 'camelCase' },
    { id: 'pascal', label: 'PascalCase' },
    { id: 'snake', label: 'snake_case' },
    { id: 'kebab', label: 'kebab-case' },
  ];

  return (
    <div className="space-y-4">
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-white"
      />
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => transform(m.id)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <CopyButton text={text} />
      </div>
    </div>
  );
}

export function RemoveDuplicateLinesTool() {
  const [input, setInput] = useState('London\nTokyo\nNew York\nLondon\nSingapore\nTokyo');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [sortLines, setSortLines] = useState(false);

  const { output, removedCount } = useMemo(() => {
    const rawLines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const line of rawLines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const key = caseSensitive ? trimmed : trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(trimmed);
      }
    }
    if (sortLines) unique.sort((a, b) => a.localeCompare(b));
    return {
      output: unique.join('\n'),
      removedCount: Math.max(0, rawLines.filter((l) => l.trim()).length - unique.length),
    };
  }, [input, caseSensitive, sortLines]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
          <span>Case-sensitive</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={sortLines} onChange={(e) => setSortLines(e.target.checked)} />
          <span>Sort A–Z</span>
        </label>
        <span className="text-slate-500">Duplicates removed: {removedCount}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs"
        />
        <textarea
          rows={7}
          readOnly
          value={output}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 font-mono text-xs"
        />
      </div>
      <div className="flex justify-end">
        <CopyButton text={output} label="Copy Unique Lines" />
      </div>
    </div>
  );
}

export function TextCompareTool() {
  const [left, setLeft] = useState('One World\nOne Platform\nBuilt for 2026');
  const [right, setRight] = useState('One World\nOne Global Platform\nBuilt for 2026\nFast & Private');

  const diffRows = useMemo(() => {
    const a = left.split(/\r?\n/);
    const b = right.split(/\r?\n/);
    const maxLen = Math.max(a.length, b.length);
    const rows: Array<{ line: number; aText?: string; bText?: string; status: 'same' | 'changed' | 'added' | 'removed' }> = [];
    for (let i = 0; i < maxLen; i++) {
      const av = a[i];
      const bv = b[i];
      if (av === bv) rows.push({ line: i + 1, aText: av, bText: bv, status: 'same' });
      else if (av === undefined) rows.push({ line: i + 1, bText: bv, status: 'added' });
      else if (bv === undefined) rows.push({ line: i + 1, aText: av, status: 'removed' });
      else rows.push({ line: i + 1, aText: av, bText: bv, status: 'changed' });
    }
    return rows;
  }, [left, right]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Original Text</label>
          <textarea
            rows={5}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Modified Text</label>
          <textarea
            rows={5}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden font-mono text-xs">
        {diffRows.map((row) => (
          <div
            key={row.line}
            className={`grid grid-cols-12 border-b border-slate-200 dark:border-slate-800/70 ${
              row.status === 'added'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : row.status === 'removed'
                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : row.status === 'changed'
                    ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                    : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <div className="col-span-1 p-2 text-center border-e border-slate-200 dark:border-slate-800">{row.line}</div>
            <div className="col-span-5 p-2 break-all border-e border-slate-200 dark:border-slate-800">{row.aText ?? '—'}</div>
            <div className="col-span-6 p-2 break-all">{row.bText ?? '—'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');

  const generate = () => {
    let pool = '';
    if (upper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (lower) pool += 'abcdefghijkmnopqrstuvwxyz';
    if (digits) pool += '23456789';
    if (symbols) pool += '!@#$%^&*()-_=+[]{}';
    if (!pool) pool = 'abcdefghijkmnopqrstuvwxyz23456789';

    const buf = new Uint32Array(length);
    window.crypto.getRandomValues(buf);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += pool[buf[i] % pool.length];
    }
    setPassword(out);
  };

  useEffect(() => {
    generate();
  }, [length, upper, lower, digits, symbols]);

  const poolSize = (upper ? 24 : 0) + (lower ? 25 : 0) + (digits ? 8 : 0) + (symbols ? 18 : 0) || 33;
  const entropyBits = Math.round(length * Math.log2(poolSize));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-lg sm:text-xl font-semibold text-white break-all">{password}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={generate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </button>
          <CopyButton text={password} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-xs">
        <label className="flex items-center gap-2">
          <span>Length: {length}</span>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
        </label>
        <label className="inline-flex items-center gap-1.5">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          <span>Uppercase</span>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          <span>Lowercase</span>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} />
          <span>Numbers</span>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
          <span>Symbols</span>
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Estimated entropy: <span className="font-mono font-semibold text-emerald-500">{entropyBits} bits</span> (generated via Web Crypto API)
      </p>
    </div>
  );
}

export function QrCodeGeneratorTool() {
  const [content, setContent] = useState('https://worldkit.app');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [size, setSize] = useState<number>(320);
  const [pngUrl, setPngUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');
  const [qrError, setQrError] = useState('');
  const [copiedImg, setCopiedImg] = useState(false);

  const presets = [
    { label: 'Website URL', value: 'https://worldkit.app' },
    { label: 'Wi-Fi Login', value: 'WIFI:T:WPA;S:WORLDKIT-Guest;P:OnePlatform2026;;' },
    { label: 'Email', value: 'mailto:hello@worldkit.app?subject=Hello%20WORLDKIT' },
    { label: 'Plain Text', value: 'WORLDKIT — One World. One Platform.' },
  ];

  useEffect(() => {
    let active = true;
    const val = content.trim() || 'https://worldkit.app';
    setQrError('');

    QRCode.toDataURL(val, {
      width: size,
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    })
      .then((url) => {
        if (active) setPngUrl(url);
      })
      .catch((err) => {
        if (active) setQrError(err instanceof Error ? err.message : 'Unable to encode QR payload');
      });

    QRCode.toString(val, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    })
      .then((svg) => {
        if (active) setSvgStr(svg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [content, fgColor, bgColor, errorLevel, size]);

  const downloadSvg = () => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'worldkit-qrcode.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyPngToClipboard = async () => {
    if (!pngUrl || typeof ClipboardItem === 'undefined') return;
    try {
      const res = await fetch(pngUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopiedImg(true);
      setTimeout(() => setCopiedImg(false), 1600);
    } catch {
      // Clipboard image write unsupported in some browsers
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      <div className="md:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Templates:</span>
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setContent(p.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">URL or Text Content</label>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter URL, Wi-Fi text, or contact string..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Foreground</label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                aria-label="QR foreground color"
                className="h-6 w-8 rounded cursor-pointer bg-transparent"
              />
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {fgColor}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Background</label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label="QR background color"
                className="h-6 w-8 rounded cursor-pointer bg-transparent"
              />
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {bgColor}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Correction</label>
            <select
              value={errorLevel}
              onChange={(e) => setErrorLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
              aria-label="QR error correction level"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">PNG Size</label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              aria-label="QR PNG size"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
            >
              <option value={256}>256 × 256</option>
              <option value={320}>320 × 320</option>
              <option value={512}>512 × 512</option>
              <option value={768}>768 × 768</option>
            </select>
          </div>
        </div>

        {qrError && <p className="text-xs text-rose-500">{qrError}</p>}

        <div className="flex flex-wrap gap-2">
          {pngUrl && (
            <a
              href={pngUrl}
              download="worldkit-qrcode.png"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PNG</span>
            </a>
          )}
          {svgStr && (
            <button
              type="button"
              onClick={downloadSvg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download SVG</span>
            </button>
          )}
          {pngUrl && typeof ClipboardItem !== 'undefined' && (
            <button
              type="button"
              onClick={copyPngToClipboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copiedImg ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedImg ? 'Copied PNG' : 'Copy PNG'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="md:col-span-5 flex flex-col items-center justify-center">
        <div
          className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm"
          style={{ backgroundColor: bgColor }}
        >
          {pngUrl ? (
            <img
              src={pngUrl}
              alt="Generated QR code"
              className="w-56 h-56 object-contain"
            />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-400">
              Generating QR...
            </div>
          )}
        </div>
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          {size}×{size}px · ECC {errorLevel}
        </p>
      </div>
    </div>
  );
}

export function JsonFormatterTool() {
  const [raw, setRaw] = useState('{"platform":"WORLDKIT","tagline":"One World. One Platform.","founder":"Prince Kumar","tools":35}');
  const [error, setError] = useState('');

  const format = (spaces: number) => {
    try {
      const parsed = JSON.parse(raw);
      setRaw(JSON.stringify(parsed, null, spaces));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => format(2)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
          Format (2 spaces)
        </button>
        <button type="button" onClick={() => format(4)} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium">
          Format (4 spaces)
        </button>
        <button type="button" onClick={() => format(0)} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium">
          Minify
        </button>
        <div className="ms-auto">
          <CopyButton text={raw} />
        </div>
      </div>
      <textarea
        rows={9}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100"
      />
      {error ? (
        <p className="text-xs text-rose-500">JSON Syntax Error: {error}</p>
      ) : (
        <p className="text-xs text-emerald-500">Valid JSON structure</p>
      )}
    </div>
  );
}

export function UrlEncoderDecoderTool() {
  const [input, setInput] = useState('https://worldkit.app/tools?category=time&city=New York');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const output = useMemo(() => {
    try {
      return mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch {
      return 'Invalid percent-encoded input';
    }
  }, [input, mode]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('encode')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === 'encode' ? 'bg-blue-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}
        >
          Encode URI Component
        </button>
        <button
          type="button"
          onClick={() => setMode('decode')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === 'decode' ? 'bg-blue-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}
        >
          Decode URI Component
        </button>
      </div>
      <textarea
        rows={3}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs"
      />
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 font-mono text-xs break-all">
        {output}
      </div>
      <div className="flex justify-end">
        <CopyButton text={output} />
      </div>
    </div>
  );
}

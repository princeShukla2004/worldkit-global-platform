import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ArrowUp, ArrowDown, Download, Trash2, Upload } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PdfMergerTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []).filter((f) => f.type === 'application/pdf' || f.name.endsWith('.pdf'));
    setFiles((prev) => [...prev, ...list]);
    setError('');
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const merge = async () => {
    if (files.length < 2) {
      setError('Select at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      triggerDownload(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'merged-worldkit.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to merge PDFs');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 cursor-pointer hover:border-blue-500 transition-colors">
        <Upload className="h-6 w-6 text-blue-500 mb-2" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Select PDF files (processed privately in browser)</span>
        <input type="file" accept="application/pdf" multiple onChange={handleFiles} className="hidden" />
      </label>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
              <span className="truncate font-medium">{i + 1}. {f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(i, -1)} className="p-1 hover:text-blue-500"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(i, 1)} className="p-1 hover:text-blue-500"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))} className="p-1 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="text-xs text-rose-500">{error}</p>}

      <button
        type="button"
        disabled={busy || files.length < 2}
        onClick={merge}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{busy ? 'Merging...' : 'Merge & Download PDF'}</span>
      </button>
    </div>
  );
}

export function PdfSplitterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeText, setRangeText] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError('');
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setPageCount(doc.getPageCount());
      setRangeText(`1-${doc.getPageCount()}`);
    } catch {
      setError('Invalid or encrypted PDF file.');
    }
  };

  const extractRange = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const indices: number[] = [];
      for (const token of rangeText.split(',')) {
        const part = token.trim();
        if (part.includes('-')) {
          const [a, b] = part.split('-').map(Number);
          for (let i = Math.max(1, a); i <= Math.min(pageCount, b); i++) indices.push(i - 1);
        } else {
          const p = Number(part);
          if (p >= 1 && p <= pageCount) indices.push(p - 1);
        }
      }
      if (indices.length === 0) throw new Error('No valid pages selected.');
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      triggerDownload(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'extracted-pages.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Split failed');
    } finally {
      setBusy(false);
    }
  };

  const splitAllZip = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const zip = new JSZip();
      for (let i = 0; i < src.getPageCount(); i++) {
        const single = await PDFDocument.create();
        const [page] = await single.copyPages(src, [i]);
        single.addPage(page);
        zip.file(`page-${i + 1}.pdf`, await single.save());
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, 'split-pages-worldkit.zip');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 cursor-pointer hover:border-blue-500">
        <Upload className="h-6 w-6 text-blue-500 mb-2" />
        <span className="text-sm font-medium">{file ? `${file.name} (${pageCount} pages)` : 'Choose a PDF file to split'}</span>
        <input type="file" accept="application/pdf" onChange={handleFile} className="hidden" />
      </label>

      {file && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Page Range (e.g. 1-3, 5)</label>
            <input
              type="text"
              value={rangeText}
              onChange={(e) => setRangeText(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={extractRange}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Extract Selected Range
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={splitAllZip}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium"
            >
              Split All Pages to ZIP
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
}

export function ImageToPdfTool() {
  const [images, setImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const convert = async () => {
    if (images.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const doc = await PDFDocument.create();
      for (const imgFile of images) {
        const bytes = await imgFile.arrayBuffer();
        const isPng = imgFile.type === 'image/png' || imgFile.name.toLowerCase().endsWith('.png');
        const embedded = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const page = doc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      const pdfBytes = await doc.save();
      triggerDownload(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }), 'images-worldkit.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ensure images are valid PNG or JPEG files.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 cursor-pointer hover:border-blue-500">
        <Upload className="h-6 w-6 text-blue-500 mb-2" />
        <span className="text-sm font-medium">Upload PNG or JPG images ({images.length} selected)</span>
        <input
          type="file"
          accept="image/png,image/jpeg"
          multiple
          onChange={(e) => setImages((prev) => [...prev, ...Array.from(e.target.files || [])])}
          className="hidden"
        />
      </label>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((f, idx) => (
            <span key={idx} className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1">
              {f.name}
            </span>
          ))}
        </div>
      )}
      {error && <p className="text-xs text-rose-500">{error}</p>}
      <button
        type="button"
        disabled={busy || images.length === 0}
        onClick={convert}
        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {busy ? 'Generating PDF...' : 'Convert & Download PDF'}
      </button>
    </div>
  );
}

export function PdfToImageTool() {
  const [pages, setPages] = useState<Array<{ pageNum: number; dataUrl: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setError('');
    setPages([]);
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const rendered: Array<{ pageNum: number; dataUrl: string }> = [];
      const maxPages = Math.min(pdf.numPages, 20);
      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, canvas, viewport }).promise;
        rendered.push({ pageNum: i, dataUrl: canvas.toDataURL('image/png') });
      }
      setPages(rendered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to render PDF pages.');
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    const zip = new JSZip();
    pages.forEach((p) => {
      const base64 = p.dataUrl.split(',')[1];
      zip.file(`page-${p.pageNum}.png`, base64, { base64: true });
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(blob, 'pdf-pages-png.zip');
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 cursor-pointer hover:border-blue-500">
        <Upload className="h-6 w-6 text-blue-500 mb-2" />
        <span className="text-sm font-medium">{busy ? 'Rendering pages...' : 'Upload PDF to convert pages to PNG'}</span>
        <input type="file" accept="application/pdf" onChange={handleFile} className="hidden" />
      </label>
      {error && <p className="text-xs text-rose-500">{error}</p>}
      {pages.length > 0 && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={downloadZip}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download All ({pages.length}) as ZIP</span>
          </button>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {pages.map((p) => (
              <div key={p.pageNum} className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 space-y-2">
                <img src={p.dataUrl} alt={`PDF page ${p.pageNum}`} className="w-full rounded-lg border border-slate-200 dark:border-slate-800" />
                <a
                  href={p.dataUrl}
                  download={`page-${p.pageNum}.png`}
                  className="block text-center text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Download Page {p.pageNum}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ImageCompressorTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/webp');
  const [outputUrl, setOutputUrl] = useState('');
  const [outputBytes, setOutputBytes] = useState(0);

  const compress = (file: File, q: number, maxW: number, fmt: 'image/jpeg' | 'image/webp') => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            setOutputBytes(blob.size);
            setOutputUrl(URL.createObjectURL(blob));
          },
          fmt,
          q / 100,
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setSourceFile(f);
    compress(f, quality, maxWidth, format);
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 cursor-pointer hover:border-blue-500">
        <Upload className="h-6 w-6 text-blue-500 mb-2" />
        <span className="text-sm font-medium">{sourceFile ? sourceFile.name : 'Choose an image (PNG, JPG, WebP)'}</span>
        <input type="file" accept="image/*" onChange={onSelect} className="hidden" />
      </label>

      <div className="flex flex-wrap items-center gap-5 text-xs">
        <label className="flex items-center gap-2">
          <span>Quality: {quality}%</span>
          <input
            type="range"
            min={10}
            max={100}
            value={quality}
            onChange={(e) => {
              const nextQ = Number(e.target.value);
              setQuality(nextQ);
              if (sourceFile) compress(sourceFile, nextQ, maxWidth, format);
            }}
          />
        </label>
        <label className="flex items-center gap-2">
          <span>Max Width:</span>
          <input
            type="number"
            min={320}
            max={4000}
            value={maxWidth}
            onChange={(e) => {
              const w = Number(e.target.value) || 1200;
              setMaxWidth(w);
              if (sourceFile) compress(sourceFile, quality, w, format);
            }}
            className="w-24 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 font-mono"
          />
        </label>
        <select
          value={format}
          onChange={(e) => {
            const fmt = e.target.value as 'image/jpeg' | 'image/webp';
            setFormat(fmt);
            if (sourceFile) compress(sourceFile, quality, maxWidth, fmt);
          }}
          className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1"
        >
          <option value="image/webp">WebP</option>
          <option value="image/jpeg">JPEG</option>
        </select>
      </div>

      {sourceFile && outputUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs space-y-1">
            <p>Original: <span className="font-mono font-semibold">{(sourceFile.size / 1024).toFixed(1)} KB</span></p>
            <p>
              Compressed: <span className="font-mono font-semibold text-emerald-500">{(outputBytes / 1024).toFixed(1)} KB</span>{' '}
              ({Math.round((1 - outputBytes / sourceFile.size) * 100)}% reduction)
            </p>
          </div>
          <a
            href={outputUrl}
            download={`compressed-worldkit.${format === 'image/webp' ? 'webp' : 'jpg'}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Compressed</span>
          </a>
        </div>
      )}
    </div>
  );
}

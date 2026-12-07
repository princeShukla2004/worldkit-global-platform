import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Upload,
  Sparkles,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CopyButton } from '../tools/TimeDateTools';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const VOICE_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ar-SA', label: 'Arabic' },
];

const NEURAL_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;

export function VoiceAiPage() {
  const { authToken, integrations, language } = useApp();
  const [voiceLang, setVoiceLang] = useState('en-US');

  // STT state
  const [liveDictating, setLiveDictating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [sttBusy, setSttBusy] = useState(false);
  const [sttModel, setSttModel] = useState('');

  // Voice AI Ask state
  const [aiReply, setAiReply] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  // TTS state
  const [ttsText, setTtsText] = useState(
    'Welcome to WORLDKIT Voice AI. Speak or enter text in any language for accurate transcription and speech synthesis.',
  );
  const [selectedVoice, setSelectedVoice] = useState<(typeof NEURAL_VOICES)[number]>('Kore');
  const [speechRate, setSpeechRate] = useState(1);
  const [ttsBusy, setTtsBusy] = useState(false);
  const [studioAudioUrl, setStudioAudioUrl] = useState('');
  const [speakingBrowser, setSpeakingBrowser] = useState(false);

  const [error, setError] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const speechRecSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const speechSynthSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (speechSynthSupported) window.speechSynthesis.cancel();
    };
  }, [speechSynthSupported]);

  const toggleLiveDictation = () => {
    setError('');
    if (liveDictating) {
      recognitionRef.current?.stop();
      setLiveDictating(false);
      return;
    }
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

    if (!Ctor) {
      setError('Live browser dictation is not supported in this browser. Use Record Studio Audio or upload an audio file instead.');
      return;
    }

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = voiceLang;
    rec.onresult = (ev) => {
      let combined = '';
      for (let i = 0; i < ev.results.length; i++) {
        combined += ev.results[i][0].transcript + ' ';
      }
      setTranscript(combined.trim());
    };
    rec.onerror = (ev) => {
      setError(`Microphone dictation notice: ${ev.error}`);
      setLiveDictating(false);
    };
    rec.onend = () => setLiveDictating(false);
    recognitionRef.current = rec;
    rec.start();
    setLiveDictating(true);
  };

  const transcribeAudioBlob = async (blob: Blob, mimeType: string) => {
    setSttBusy(true);
    setError('');
    try {
      const reader = new FileReader();
      const dataUrl: string = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Unable to read audio data.'));
        reader.readAsDataURL(blob);
      });
      const base64Audio = dataUrl.split(',')[1] || '';

      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          mimeType: mimeType || 'audio/webm',
          base64Audio,
          language: voiceLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Transcription failed.');
      setTranscript(data.transcript);
      setSttModel(data.model || 'gemini-3.5-transcribe');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to transcribe audio.');
    } finally {
      setSttBusy(false);
    }
  };

  const toggleStudioRecording = async () => {
    setError('');
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is unavailable in this browser context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        void transcribeAudioBlob(blob, mimeType);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone permission was denied or no audio device was detected.');
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setError('Please select a valid audio file (MP3, WAV, WebM, M4A, or OGG).');
      return;
    }
    void transcribeAudioBlob(file, file.type);
  };

  const askVoiceAi = async () => {
    if (!transcript.trim() || aiBusy) return;
    setAiBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          language,
          messages: [{ role: 'user', content: transcript }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice AI request failed.');
      setAiReply(data.reply);
      setTtsText(data.reply.slice(0, 1500));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setAiBusy(false);
    }
  };

  const speakBrowser = () => {
    if (!speechSynthSupported || !ttsText.trim()) return;
    window.speechSynthesis.cancel();
    if (speakingBrowser) {
      setSpeakingBrowser(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(ttsText);
    utter.lang = voiceLang;
    utter.rate = speechRate;
    utter.onend = () => setSpeakingBrowser(false);
    utter.onerror = () => setSpeakingBrowser(false);
    setSpeakingBrowser(true);
    window.speechSynthesis.speak(utter);
  };

  const generateStudioTts = async () => {
    if (!ttsText.trim() || ttsBusy) return;
    setTtsBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          text: ttsText,
          voice: selectedVoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Studio speech synthesis failed.');
      setStudioAudioUrl(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to synthesize studio speech.');
    } finally {
      setTtsBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 09 · Multilingual Voice AI</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Voice AI Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time speech dictation, audio transcription, voice Q&amp;A, and multilingual text-to-speech playback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500">Language</label>
          <select
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            {VOICE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!integrations.geminiConfigured && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Browser Web Speech dictation and synthesis work locally. Studio neural transcription and studio WAV synthesis require server `GEMINI_API_KEY`.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Speech-to-Text & Voice Assistant */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Speech-to-Text &amp; Voice Input
            </h2>
            <p className="text-xs text-slate-500">
              Dictate live with your microphone, record audio for high-accuracy transcription, or upload an audio file.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {speechRecSupported && (
              <button
                type="button"
                onClick={toggleLiveDictation}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors ${
                  liveDictating ? 'bg-rose-600 hover:bg-rose-500' : 'bg-blue-600 hover:bg-blue-500'
                }`}
              >
                {liveDictating ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                <span>{liveDictating ? 'Stop Live Dictation' : 'Live Browser Dictation'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={sttBusy}
              onClick={toggleStudioRecording}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                recording
                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-violet-500" />}
              <span>{recording ? 'Stop & Transcribe' : sttBusy ? 'Transcribing...' : 'Record Audio Clip'}</span>
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="h-3.5 w-3.5 text-blue-500" />
              <span>Upload Audio</span>
              <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Transcript {sttModel ? `· ${sttModel}` : ''}</span>
              <CopyButton text={transcript} />
            </div>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={7}
              placeholder="Spoken or transcribed words appear here..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={!transcript.trim() || aiBusy}
              onClick={askVoiceAi}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{aiBusy ? 'Thinking...' : 'Ask AI From Transcript'}</span>
            </button>
            <button
              type="button"
              disabled={!transcript.trim()}
              onClick={() => setTtsText(transcript)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              Send to Text-to-Speech →
            </button>
          </div>

          {aiReply && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
              <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">AI Response (synced to TTS)</p>
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{aiReply}</p>
            </div>
          )}
        </section>

        {/* Right: Multilingual Text-to-Speech */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Multilingual Text-to-Speech
            </h2>
            <p className="text-xs text-slate-500">
              Instant local speech playback or neural studio WAV synthesis with downloadable audio.
            </p>
          </div>

          <textarea
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            rows={7}
            placeholder="Enter text in any supported language to hear it spoken..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm leading-relaxed"
          />

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Studio Neural Voice</label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value as (typeof NEURAL_VOICES)[number])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              >
                {NEURAL_VOICES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Browser Speech Rate ({speechRate.toFixed(2)}x)</label>
              <input
                type="range"
                min={0.75}
                max={1.5}
                step={0.05}
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {speechSynthSupported && (
              <button
                type="button"
                disabled={!ttsText.trim()}
                onClick={speakBrowser}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <Volume2 className="h-3.5 w-3.5 text-blue-500" />
                <span>{speakingBrowser ? 'Stop Browser Speech' : 'Speak Now (Browser)'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={ttsBusy || !ttsText.trim()}
              onClick={generateStudioTts}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{ttsBusy ? 'Synthesizing...' : 'Generate Studio Neural Audio'}</span>
            </button>
          </div>

          {studioAudioUrl && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Studio Neural Audio ({selectedVoice} · WAV)
              </p>
              <audio controls src={studioAudioUrl} className="w-full" />
              <a
                href={studioAudioUrl}
                download={`worldkit-voice-${selectedVoice.toLowerCase()}.wav`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download WAV Audio</span>
              </a>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

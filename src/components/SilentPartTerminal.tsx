'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { PROMPTS, PromptItem } from '@/lib/prompts';
import { soundEngine } from '@/lib/audio';

type Phase = 'armed' | 'ticking' | 'overthought' | 'chickened' | 'result';

interface PoolStats {
  totalUnfiltered: number;
  chickenedOut: number;
  visitors: number;
}

interface SubmittedResult {
  promptText: string;
  text: string;
  elapsedSeconds: number;
  stamp: string;
  serial: string;
}

interface StrangerTrade {
  text: string;
  elapsedSeconds: number;
  stamp: string;
}

const FUSE_DURATION_MS = 5000;

function randomPrompt(excludeId?: string): PromptItem {
  const pool = excludeId ? PROMPTS.filter((p) => p.id !== excludeId) : PROMPTS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateSerial(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#SP-${num}`;
}

export default function SilentPartTerminal() {
  const [prompt, setPrompt] = useState<PromptItem>(() => PROMPTS[0]);
  const [phase, setPhase] = useState<Phase>('armed');
  const [draft, setDraft] = useState('');
  const [remainingMs, setRemainingMs] = useState(FUSE_DURATION_MS);
  const [muted, setMuted] = useState(false);
  const [stats, setStats] = useState<PoolStats>({ totalUnfiltered: 0, chickenedOut: 0, visitors: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SubmittedResult | null>(null);
  const [strangerTrade, setStrangerTrade] = useState<StrangerTrade | null>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [shake, setShake] = useState(false);

  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickBucketRef = useRef<number>(5);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Pick a random prompt on mount (client-side) and fetch live stats (count visit once per session)
  useEffect(() => {
    const alreadyVisited =
      typeof window !== 'undefined' && sessionStorage.getItem('sp_visited') === '1';
    const endpoint = alreadyVisited ? '/api/impulse' : '/api/impulse?visit=1';
    if (!alreadyVisited && typeof window !== 'undefined') {
      sessionStorage.setItem('sp_visited', '1');
    }

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => { })
      .finally(() => {
        setPrompt(randomPrompt());
      });
  }, []);

  const stopTimer = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const resetForPrompt = useCallback(
    (nextPrompt?: PromptItem) => {
      stopTimer();
      startTimeRef.current = null;
      lastTickBucketRef.current = 5;
      setRemainingMs(FUSE_DURATION_MS);
      setDraft('');
      setErrorMsg(null);
      setResult(null);
      setStrangerTrade(null);
      setCopied(false);
      setShake(false);
      setPhase('armed');
      if (nextPrompt) {
        setPrompt(nextPrompt);
      }
      setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
    },
    [stopTimer]
  );

  const handleShuffle = () => {
    resetForPrompt(randomPrompt(prompt.id));
  };

  const startCountdown = useCallback(() => {
    startTimeRef.current = performance.now();
    lastTickBucketRef.current = 5;
    setPhase('ticking');
    soundEngine.playIgnitionClick();

    const tick = (now: number) => {
      if (startTimeRef.current === null) return;
      const elapsed = now - startTimeRef.current;
      const left = Math.max(0, FUSE_DURATION_MS - elapsed);
      setRemainingMs(left);

      // Metronome ticks: every 1.0s above 2.00s, every 0.5s below 2.00s
      const isUrgent = left < 2000;
      const bucket = isUrgent ? Math.floor(left / 500) : Math.floor(left / 1000);
      if (bucket < lastTickBucketRef.current && left > 0) {
        lastTickBucketRef.current = bucket;
        soundEngine.playTick(isUrgent);
      }

      if (left <= 0) {
        stopTimer();
        setPhase('overthought');
        setShake(true);
        soundEngine.playBuzzer();
        setTimeout(() => setShake(false), 400);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopTimer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, 140);
    setDraft(value);
    setErrorMsg(null);

    if (phase === 'armed' && value.length > 0) {
      startCountdown();
    }
  };

  const submitConfession = async (overthought: boolean) => {
    const trimmed = draft.trim();
    if (!trimmed || submitting) return;

    stopTimer();
    setSubmitting(true);
    setErrorMsg(null);

    const elapsedMs =
      overthought || startTimeRef.current === null
        ? 5.0
        : Math.max(0.05, (performance.now() - startTimeRef.current) / 1000);

    try {
      const res = await fetch('/api/impulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptId: prompt.id,
          text: trimmed,
          elapsedSeconds: Number(elapsedMs.toFixed(2)),
          overthought,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error ?? 'Could not lock it in.');
        setSubmitting(false);
        return;
      }

      if (!overthought) {
        soundEngine.playLockIn();
      }

      if (data.stats) setStats(data.stats);
      setResult({
        promptText: prompt.text,
        text: data.entry.text,
        elapsedSeconds: data.entry.elapsedSeconds,
        stamp: data.entry.stamp,
        serial: generateSerial(),
      });
      setStrangerTrade(data.strangerTrade ?? null);
      setPhase('result');
    } catch {
      setErrorMsg('Network hiccup. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChickenOut = async () => {
    stopTimer();
    soundEngine.playChickenSlide();
    setDraft('');
    setPhase('chickened');

    try {
      const res = await fetch('/api/impulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'chicken_out' }),
      });
      const data = await res.json();
      if (res.ok && data?.stats) {
        setStats(data.stats);
      }
    } catch {
      // Non-blocking
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (phase === 'ticking' && draft.trim().length > 0) {
        void submitConfession(false);
      } else if (phase === 'overthought' && draft.trim().length > 0) {
        void submitConfession(true);
      }
    }
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0D0D0F',
      });
      const link = document.createElement('a');
      link.download = `silent-part-${result?.serial.replace('#', '') ?? 'card'}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback silent
    } finally {
      setExporting(false);
    }
  };

  const handleCopyText = async () => {
    if (!result) return;
    const shareText = `${result.promptText}\n\n"${result.text}"\n\n[${result.elapsedSeconds.toFixed(2)}s • ${result.stamp}]\nsilentpart.vercel.app`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const secondsDisplay = (remainingMs / 1000).toFixed(2);
  const isUrgent = phase === 'ticking' && remainingMs < 2000;

  return (
    <div className="relative min-h-screen flex flex-col justify-between px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <div className="pointer-events-none fixed inset-0 crt-scanlines opacity-60" aria-hidden="true" />
      {/* Header Bar */}
      <header className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.jpg"
            alt="SILENT PART"
            className="w-8 h-8 rounded object-cover shrink-0 border border-white/15 shadow-sm"
          />
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-mono font-bold tracking-wider text-sm sm:text-base text-[#F6F4EE]">
              SILENT PART
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              LIVE POOL
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 font-mono text-[11px] text-neutral-400 whitespace-nowrap">
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded whitespace-nowrap">
              <strong className="text-emerald-400">{stats.visitors}</strong> VISITORS
            </span>
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded whitespace-nowrap">
              <strong className="text-[#F6F4EE]">{stats.totalUnfiltered}</strong> UNFILTERED
            </span>
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded whitespace-nowrap">
              <strong className="text-[#F59E0B]">{stats.chickenedOut}</strong> CHICKENED OUT
            </span>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="font-mono text-xs px-2.5 py-1 rounded border border-white/15 bg-white/5 hover:bg-white/10 text-[#F6F4EE] transition cursor-pointer whitespace-nowrap"
          >
            {muted ? '🔇 MUTE' : '🔊 SFX'}
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Counters */}
      <div className="flex md:hidden flex-wrap items-center justify-center gap-2 font-mono text-[11px] text-neutral-400 mt-3">
        <span className="bg-white/5 border border-white/10 px-2 py-1 rounded">
          <strong className="text-emerald-400">{stats.visitors}</strong> VISITORS
        </span>
        <span className="bg-white/5 border border-white/10 px-2 py-1 rounded">
          <strong className="text-[#F6F4EE]">{stats.totalUnfiltered}</strong> UNFILTERED
        </span>
        <span className="bg-white/5 border border-white/10 px-2 py-1 rounded">
          <strong className="text-[#F59E0B]">{stats.chickenedOut}</strong> CHICKENED OUT
        </span>
      </div>

      {/* Main Terminal */}
      <main className="flex-1 flex flex-col justify-center py-4 sm:py-8">
        <div className="bg-[#121215] border border-white/10 rounded-2xl p-4 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {(phase === 'armed' || phase === 'ticking' || phase === 'overthought') && (
          <section className="space-y-6">
            {/* Prompt + Shuffle */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                  IMPULSE PROMPT // 5.00S FUSE
                </span>
                {phase === 'armed' && (
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="font-mono text-xs text-[#F59E0B] hover:text-amber-300 border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-1 rounded transition cursor-pointer"
                  >
                    [ ↻ SHUFFLE PROMPT ]
                  </button>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[#F6F4EE]">
                {prompt.text}
              </h1>
            </div>

            {/* Digital Fuse Timer + Live Progress Bar */}
            <div className="bg-[#141418] border border-white/10 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="font-mono text-xs uppercase tracking-widest text-neutral-400">
                  {phase === 'armed' && 'FUSE ARMED'}
                  {phase === 'ticking' && (isUrgent ? 'CRITICAL // BLURT IT' : 'FUSE BURNING')}
                  {phase === 'overthought' && '0.00s // CAUGHT OVERTHINKING'}
                </span>
                <span
                  className={`font-mono text-3xl sm:text-4xl font-bold tabular-nums tracking-tight ${phase === 'overthought' || isUrgent
                      ? 'text-[#EF4444] animate-pulse'
                      : 'text-[#F59E0B]'
                    }`}
                >
                  {phase === 'overthought' ? '0.00s' : `${secondsDisplay}s`}
                </span>
              </div>
              <div className="h-1 w-full bg-white/5">
                <div
                  className={`h-full transition-colors duration-150 ${phase === 'overthought' || isUrgent ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                    }`}
                  style={{
                    width: phase === 'overthought' ? '0%' : `${(remainingMs / FUSE_DURATION_MS) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Input Box */}
            <div className={`space-y-2 ${shake ? 'animate-shake' : ''}`}>
              <textarea
                ref={inputRef}
                value={draft}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={phase === 'overthought' || submitting}
                maxLength={140}
                rows={3}
                placeholder="Start typing to ignite the 5.00s fuse..."
                className="w-full rounded-lg bg-[#16161A] border border-white/15 focus:border-[#F59E0B] focus:outline-none p-4 text-base sm:text-lg text-[#F6F4EE] placeholder:text-neutral-500 resize-none transition disabled:opacity-60"
              />
              <div className="flex items-center justify-between font-mono text-xs text-neutral-500">
                <span>{draft.length}/140 CHARS</span>
                <span>ENTER TO LOCK IN</span>
              </div>
            </div>

            {errorMsg && (
              <p className="font-mono text-xs text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 px-3 py-2 rounded">
                {errorMsg}
              </p>
            )}

            {/* Action Controls */}
            {phase === 'ticking' && (
              <button
                type="button"
                disabled={draft.trim().length === 0 || submitting}
                onClick={() => void submitConfession(false)}
                className="w-full py-3.5 px-5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 border-b-4 border-amber-700 active:border-b-0 active:translate-y-0.5 disabled:opacity-40 text-[#141416] font-mono font-bold text-sm sm:text-base tracking-wider transition-all cursor-pointer"
              >
                {submitting ? 'LOCKING IN...' : '[ ⚡ LOCK IT IN ]'}
              </button>
            )}

            {phase === 'overthought' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={draft.trim().length === 0 || submitting}
                  onClick={() => void submitConfession(true)}
                  className="py-3.5 px-4 rounded-lg bg-[#F6F4EE] hover:bg-white border-b-4 border-neutral-400 active:border-b-0 active:translate-y-0.5 text-[#141416] font-mono font-bold text-sm tracking-wider transition-all cursor-pointer disabled:opacity-40"
                >
                  [ SEND ANYWAY ]
                </button>
                <button
                  type="button"
                  onClick={() => void handleChickenOut()}
                  className="py-3.5 px-4 rounded-lg bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444]/40 border-b-4 border-b-[#EF4444]/60 active:border-b active:translate-y-0.5 text-[#EF4444] font-mono font-bold text-sm tracking-wider transition-all cursor-pointer"
                >
                  [ 🐔 CHICKEN OUT ]
                </button>
              </div>
            )}
          </section>
        )}

        {/* Chickened Out State */}
        {phase === 'chickened' && (
          <section className="bg-[#141418] border border-white/10 rounded-xl p-6 sm:p-8 text-center space-y-5">
            <div className="text-4xl">🐔</div>
            <div className="space-y-2">
              <h2 className="font-mono text-sm uppercase tracking-widest text-[#F59E0B]">
                DRAFT SHREDDED
              </h2>
              <p className="text-lg sm:text-xl font-bold text-[#F6F4EE]">
                Draft shredded. You chickened out (along with {stats.chickenedOut} others today).
              </p>
            </div>
            <button
              type="button"
              onClick={() => resetForPrompt(randomPrompt(prompt.id))}
              className="inline-flex items-center justify-center py-3 px-6 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#141416] font-mono font-bold text-sm tracking-wider transition cursor-pointer"
            >
              [ TRY ANOTHER PROMPT ]
            </button>
          </section>
        )}

        {/* Step 3 — Payoff: Diagnostic Card + Stranger Trade */}
        {phase === 'result' && result && (
          <section className="space-y-6">
            {/* Exportable Thermal Diagnostic Card */}
            <div ref={cardRef} className="p-2 bg-[#0D0D0F]">
              <div className="relative thermal-paper text-[#141416] shadow-2xl">
                <div className="h-3 w-full thermal-edge-top" />
                <div className="px-5 py-5 sm:px-7 sm:py-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#141416]/15 pb-3 font-mono text-[11px] tracking-wider uppercase text-[#141416]/70">
                    <span className="font-bold text-[#141416]">
                      SILENT PART // IMPULSE DIAGNOSTIC
                    </span>
                    <span>{result.serial}</span>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs text-[#141416]/60 uppercase tracking-wide">
                      {result.promptText}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold leading-snug text-[#141416]">
                      &ldquo;{result.text}&rdquo;
                    </p>
                  </div>

                  <div className="border-t border-dashed border-[#141416]/25 pt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#141416] text-[#F6F4EE] px-2 py-0.5 rounded font-bold">
                        {result.elapsedSeconds.toFixed(2)}s
                      </span>
                      <span className="font-bold text-[#141416]">{result.stamp}</span>
                    </div>
                    <span className="text-[#141416]/55">
                      • silentpart.vercel.app •
                    </span>
                  </div>
                </div>
                <div className="h-3 w-full thermal-edge-bottom" />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadPng()}
                disabled={exporting}
                className="py-3 px-4 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#141416] font-mono font-bold text-xs tracking-wider transition cursor-pointer disabled:opacity-50"
              >
                {exporting ? 'EXPORTING...' : '[ ↓ DOWNLOAD PNG FOR X ]'}
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="py-3 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[#F6F4EE] font-mono font-bold text-xs tracking-wider transition cursor-pointer"
              >
                {copied ? '[ ✓ COPIED ]' : '[ COPY TEXT ]'}
              </button>
              <button
                type="button"
                onClick={() => resetForPrompt(randomPrompt(prompt.id))}
                className="py-3 px-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[#F6F4EE] font-mono font-bold text-xs tracking-wider transition cursor-pointer"
              >
                [ PLAY NEXT PROMPT → ]
              </button>
            </div>

            {/* Stranger Trade */}
            {strangerTrade && (
              <div className="bg-[#141418] border border-white/10 rounded-xl p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[#F59E0B] uppercase tracking-widest font-bold">
                    STRANGER TRADE // SAME PROMPT
                  </span>
                  <span className="text-neutral-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
                    Typed in {strangerTrade.elapsedSeconds.toFixed(2)}s
                  </span>
                </div>
                <p className="text-base sm:text-lg font-medium text-[#F6F4EE]/90 leading-relaxed">
                  &ldquo;{strangerTrade.text}&rdquo;
                </p>
              </div>
            )}
          </section>
        )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-500">
        <div className="flex items-center gap-3">
          <a
            href="https://x.com/general__td"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#F6F4EE] transition"
          >
            Built by @general__td
          </a>
          <span>•</span>
          <a
            href="https://buymeacoffee.com/generaltd"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#F59E0B] transition"
          >
            Fuel the server ☕
          </a>
        </div>
        <span className="text-neutral-400">ZERO LOGIN • ZERO IP LOGS • EPHEMERAL POOL</span>
      </footer>
    </div>
  );
}

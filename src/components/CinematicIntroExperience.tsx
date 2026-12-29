import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';

declare global {
  interface Window {
    __mqIntroPlayed?: boolean;
  }
}

interface CinematicIntroExperienceProps {
  onSelectSection: (
    tab:
      | 'daily'
      | 'authors'
      | 'symposium'
      | 'compare'
      | 'influences'
      | 'inquiries'
      | 'journal'
      | 'collection'
  ) => void;
  onTriggerWarp: () => void;
  onDismissIntro: () => void;
}

/**
 * Intro Cinematografica Completa (Desktop + Mobile 390×844 / iOS Safari / Chrome Mobile):
 * - Nessun salto automatico o versione ridotta su schermi piccoli o touch.
 * - Stessa durata e animazione completa su tutti i dispositivi (850ms preloader + 120ms + 5200ms volo + 380ms uscita).
 * - Rispetta prefers-reduced-motion solo se attivo a livello di sistema operativo.
 * - Imposta window.__mqIntroPlayed = true ed emette mq:intro-done solo alla chiusura effettiva
 *   dell'animazione (naturale, skip manuale o prefers-reduced-motion).
 */
export const CinematicIntroExperience: React.FC<
  CinematicIntroExperienceProps
> = ({ onTriggerWarp, onDismissIntro }) => {
  const [shouldSkipImmediately] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      Boolean(window.__mqIntroPlayed) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [preloaderDone, setPreloaderDone] = useState<boolean>(false);
  const [scrollT, setScrollT] = useState<number>(0);
  const [exiting, setExiting] = useState<boolean>(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const hasExitedRef = useRef<boolean>(false);
  const userScrolledRef = useRef<boolean>(false);

  const triggerExit = useCallback(
    (withWarp = true) => {
      if (hasExitedRef.current) return;
      hasExitedRef.current = true;
      setExiting(true);
      if (withWarp && !shouldSkipImmediately) {
        onTriggerWarp();
      }
      const delay = shouldSkipImmediately ? 0 : 380;
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.__mqIntroPlayed = true;
          window.dispatchEvent(new CustomEvent('mq:intro-done'));
        }
        onDismissIntro();
      }, delay);
    },
    [onDismissIntro, onTriggerWarp, shouldSkipImmediately]
  );

  // Accesso diretto solo se già riprodotta nella sessione o prefers-reduced-motion di sistema
  useEffect(() => {
    if (shouldSkipImmediately) {
      hasExitedRef.current = true;
      if (typeof window !== 'undefined') {
        window.__mqIntroPlayed = true;
        window.dispatchEvent(new CustomEvent('mq:intro-done'));
      }
      onDismissIntro();
    }
  }, [shouldSkipImmediately, onDismissIntro]);

  // Preloader rapido (0.85s) identico su desktop e mobile
  useEffect(() => {
    if (shouldSkipImmediately) return;

    let rafId = 0;
    let doneTimer = 0;
    const duration = 850;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setLoadProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(() => setPreloaderDone(true), 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [shouldSkipImmediately]);

  // Auto-avanzamento dolce (5.2s) identico su desktop e mobile, con scroll touch/rotellina sempre attivo
  useEffect(() => {
    if (shouldSkipImmediately || !preloaderDone) return;

    let rafId = 0;
    const autoDurationMs = 5200;
    const startTime = performance.now();

    const stepAuto = (now: number) => {
      if (hasExitedRef.current || userScrolledRef.current) return;
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / autoDurationMs, 1);
      setScrollT(ratio);
      if (ratio >= 0.98) {
        triggerExit(true);
        return;
      }
      rafId = requestAnimationFrame(stepAuto);
    };

    rafId = requestAnimationFrame(stepAuto);
    return () => cancelAnimationFrame(rafId);
  }, [preloaderDone, shouldSkipImmediately, triggerExit]);

  if (shouldSkipImmediately) {
    return null;
  }

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || hasExitedRef.current) return;
    userScrolledRef.current = true;
    const maxScroll = Math.max(el.scrollHeight - el.clientHeight, 1);
    const ratio = Math.min(Math.max(el.scrollTop / maxScroll, 0), 1);
    setScrollT(ratio);

    if (ratio >= 0.94) {
      triggerExit(true);
    }
  };

  const titleSplitX = scrollT * 72;
  const titleScale = 1 + scrollT * 1.15;
  const titleOpacity = Math.max(0, 1 - scrollT * 2.2);

  const card1T = Math.min(Math.max((scrollT - 0.08) / 0.35, 0), 1);
  const card2T = Math.min(Math.max((scrollT - 0.32) / 0.35, 0), 1);
  const card3T = Math.min(Math.max((scrollT - 0.56) / 0.35, 0), 1);

  return (
    <div
      data-testid="cinematic-intro"
      style={{
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.12)' : 'scale(1)',
        transition:
          'opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 h-[100dvh] w-full z-[400] bg-[#090a0f] text-[#f4efe4] select-none overflow-hidden"
    >
      {!preloaderDone && (
        <div
          style={{
            paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
          }}
          className="absolute inset-0 z-30 bg-[#090a0f] flex flex-col items-center justify-between px-5 sm:px-8 md:px-12 overflow-hidden"
        >
          <div className="w-full max-w-6xl flex items-center justify-between gap-3 font-mono-meta text-xs text-[#9c9484]">
            <span className="uppercase tracking-widest truncate">
              Memorable Quotes
            </span>
            <button
              type="button"
              data-testid="intro-skip-btn"
              onClick={() => triggerExit(false)}
              className="min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-[#d4a959] text-[#090a0f] text-xs font-mono-meta uppercase tracking-wider font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-all shrink-0"
            >
              <span>Salta Intro</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center space-y-4 sm:space-y-5 max-w-full px-2">
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="rgba(212,169,89,0.18)"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#d4a959"
                  strokeWidth="2.5"
                  strokeDasharray={276.46}
                  strokeDashoffset={276.46 * (1 - loadProgress / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute font-serif-editorial italic text-2xl text-[#f4efe4]">
                MQ
              </span>
            </div>

            <h1 className="font-serif-editorial text-[clamp(2.5rem,10vw,4rem)] tracking-tight m-0 leading-none">
              Memorable Quotes
            </h1>
            <p className="font-mono-meta text-xs uppercase tracking-[0.26em] text-[#d4a959] m-0">
              made by Simon Kola
            </p>
          </div>

          <div className="w-full max-w-md space-y-2">
            <div className="flex justify-between font-mono-meta text-xs text-[#9c9484]">
              <span>Apertura Archivio</span>
              <span className="text-[#d4a959] font-semibold">
                {loadProgress}%
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                style={{ width: `${loadProgress}%` }}
                className="h-full bg-[#d4a959]"
              />
            </div>
          </div>
        </div>
      )}

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-auto overflow-x-hidden scroll-smooth"
      >
        <div className="relative w-full h-[250dvh]">
          <div
            style={{
              paddingTop: 'max(1.25rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
            }}
            className="sticky top-0 w-full h-[100dvh] overflow-hidden flex flex-col justify-between px-4 sm:px-6 md:px-10"
          >
            <div
              aria-hidden="true"
              style={{
                transform: `translate(-50%, -50%) scale(${
                  0.6 + scrollT * 2.2
                }) rotate(${scrollT * 140}deg)`,
                opacity: 0.25 + scrollT * 0.35,
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 w-[min(76vw,480px)] h-[min(76vw,480px)] md:w-[640px] md:h-[640px] rounded-full border border-[#d4a959]/40"
            />
            <div
              aria-hidden="true"
              style={{
                transform: `translate(-50%, -50%) scale(${
                  0.3 + scrollT * 2.6
                }) rotate(-${scrollT * 180}deg)`,
                opacity: 0.2 + scrollT * 0.4,
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 w-[min(52vw,320px)] h-[min(52vw,320px)] md:w-[440px] md:h-[440px] rounded-full border border-dashed border-[#e07652]/50"
            />

            <div className="relative z-20 max-w-6xl w-full mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono-meta text-[11px] sm:text-xs text-[#d4a959] min-w-0">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Memorable Quotes · made by Simon Kola
                </span>
              </div>

              <button
                type="button"
                data-testid="intro-skip-btn"
                onClick={() => triggerExit(true)}
                className="min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-[#d4a959] text-[#090a0f] text-xs font-mono-meta uppercase tracking-wider font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-all shadow-lg shrink-0"
              >
                <span className="sm:hidden">Salta</span>
                <span className="hidden sm:inline">
                  Salta Intro · Entra subito
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

            <div className="relative z-10 flex-1 flex items-center justify-center overflow-hidden">
              {titleOpacity > 0.01 && (
                <div
                  style={{
                    opacity: titleOpacity,
                    transform: `scale(${titleScale})`,
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none"
                >
                  <span className="font-mono-meta text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.32em] text-[#d4a959] mb-3 max-w-full">
                    Avanzamento automatico · Oppure scorri
                  </span>

                  <div
                    style={{
                      transform: `translate3d(-${titleSplitX}px, 0, 0)`,
                    }}
                    className="font-serif-editorial text-[clamp(2.75rem,13vw,8rem)] leading-none tracking-tight text-white"
                  >
                    MEMORABLE
                  </div>

                  <div
                    style={{
                      transform: `translate3d(${titleSplitX}px, 0, 0)`,
                    }}
                    className="font-serif-editorial italic text-[clamp(2.75rem,13vw,8rem)] leading-none tracking-tight text-[#d4a959]"
                  >
                    QUOTES
                  </div>

                  <p className="font-mono-meta text-[11px] sm:text-sm uppercase tracking-[0.22em] text-white/70 mt-4">
                    made by Simon Kola
                  </p>
                </div>
              )}

              {card1T > 0 && card1T < 1 && (
                <div
                  style={{
                    opacity: Math.sin(card1T * Math.PI),
                    transform: `translate3d(${(0.5 - card1T) * -90}px, ${
                      (0.5 - card1T) * 50
                    }px, 0) scale(${0.78 + card1T * 0.25})`,
                  }}
                  className="absolute max-w-[min(36rem,calc(100vw-2rem))] w-full p-5 sm:p-7 md:p-9 rounded-3xl bg-[#14151c]/90 border-2 border-[#d4a959] shadow-2xl backdrop-blur-md space-y-2.5 sm:space-y-3 pointer-events-none"
                >
                  <span className="font-mono-meta text-[11px] sm:text-xs uppercase tracking-widest text-[#d4a959]">
                    01 · Il Trittico del Giorno
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-white m-0 leading-tight">
                    Storia, Bibbia e Corano in 3 schede pronte da condividere.
                  </h2>
                  <p className="text-xs sm:text-sm text-white/75 m-0 leading-relaxed">
                    Traduci su richiesta, copia con fonte o esporta la card PNG
                    editoriale in un click.
                  </p>
                </div>
              )}

              {card2T > 0 && card2T < 1 && (
                <div
                  style={{
                    opacity: Math.sin(card2T * Math.PI),
                    transform: `translate3d(${(card2T - 0.5) * 90}px, ${
                      (0.5 - card2T) * -50
                    }px, 0) scale(${0.78 + card2T * 0.25})`,
                  }}
                  className="absolute max-w-[min(36rem,calc(100vw-2rem))] w-full p-5 sm:p-7 md:p-9 rounded-3xl bg-[#14151c]/90 border-2 border-[#e07652] shadow-2xl backdrop-blur-md space-y-2.5 sm:space-y-3 pointer-events-none"
                >
                  <span className="font-mono-meta text-[11px] sm:text-xs uppercase tracking-widest text-[#e07652]">
                    02 · Sistema Solare & Costellazioni
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-white m-0 leading-tight">
                    Dal Big Bang al 2000 AD: 16 costellazioni cronologiche.
                  </h2>
                  <p className="text-xs sm:text-sm text-white/75 m-0 leading-relaxed">
                    Naviga in orbita o in Vista Timeline tra filosofi, poeti e
                    le grandi Ideologie.
                  </p>
                </div>
              )}

              {card3T > 0 && (
                <div
                  style={{
                    opacity: Math.min(1, Math.sin(card3T * Math.PI) * 1.3),
                    transform: `translate3d(0, ${
                      (0.5 - card3T) * 45
                    }px, 0) scale(${0.82 + card3T * 0.22})`,
                  }}
                  className="absolute max-w-[min(36rem,calc(100vw-2rem))] w-full p-5 sm:p-7 md:p-9 rounded-3xl bg-[#14151c]/95 border-2 border-[#d4a959] shadow-2xl backdrop-blur-md space-y-3.5 sm:space-y-4 text-center"
                >
                  <span className="font-mono-meta text-[11px] sm:text-xs uppercase tracking-widest text-[#d4a959]">
                    03 · Inchieste & Quaderno di Simon
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl text-white m-0 leading-tight">
                    Dossier storici e il Quaderno «Simon dice...».
                  </h2>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => triggerExit(true)}
                      className="min-h-[44px] px-6 py-3 rounded-full bg-[#d4a959] text-[#090a0f] font-mono-meta text-xs uppercase tracking-wider font-bold cursor-pointer hover:opacity-90"
                    >
                      Entra nel Sito →
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-20 max-w-xl w-full mx-auto flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 font-mono-meta text-[11px] sm:text-xs text-white/75">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#d4a959] shrink-0" />
                <span>
                  Ingresso automatico o scorri ({Math.round(scrollT * 100)}%)
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  style={{ width: `${scrollT * 100}%` }}
                  className="h-full bg-[#d4a959] transition-all duration-75"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

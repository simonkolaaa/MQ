import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock,
  Cloud,
  CloudAlert,
  Compass,
  Dices,
  ExternalLink,
  HelpCircle,
  Landmark,
  Library,
  Loader2,
  Lock,
  Map as MapIcon,
  Menu,
  MessageSquareQuote,
  Moon,
  Network,
  NotebookPen,
  Plus,
  RefreshCw,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { AuthorSeed, EPOCHS, SACRED_SEEDS } from './data/seeds';
import { pickDailySeeds, pickRandomAuthorSeed } from './core/quoteEngine';
import {
  fetchDynamicHistoricalQuote,
  fetchDynamicSacredQuote,
  searchAndCreateAuthorFromWiki,
} from './services/liveWikiApi';
import { EpochId, HistoricalInquiry, Quote, QuoteCategory } from './core/types';
import { useCollection } from './state/useCollection';
import { useAuthSync } from './state/useAuthSync';
import {
  startGeneralTour,
  startSectionTour,
  TourSectionKey,
} from './services/guidedTours';
import { QuoteBentoSheet } from './components/QuoteBentoSheet';
import { AddCustomQuoteModal } from './components/AddCustomQuoteModal';
import {
  describePendingCollectionAction,
  PendingCollectionAction,
} from './core/collectionGate';
import {
  AtlasSubView,
  AuthorsAtlasSection,
} from './components/AuthorsAtlasSection';
import { SymposiumSection } from './components/SymposiumSection';
import { ThinkerCompareSection } from './components/ThinkerCompareSection';
import { InfluenceMapSection } from './components/InfluenceMapSection';
import { HistoricalInquiriesSection } from './components/HistoricalInquiriesSection';
import { SimonNotesSection } from './components/SimonNotesSection';
import { CollectionSection } from './components/CollectionSection';
import { WebGLEditorialCanvas } from './components/WebGLEditorialCanvas';
import { CinematicIntroExperience } from './components/CinematicIntroExperience';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { AuthModal } from './components/AuthModal';
import { GuidedTour } from './components/GuidedTour';

type ActiveTab = TourSectionKey;

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'daily', label: 'Oggi', Icon: Compass },
  { id: 'authors', label: 'Atlante', Icon: Users },
  { id: 'symposium', label: 'Simposio', Icon: MessageSquareQuote },
  { id: 'compare', label: 'Confronto', Icon: Scale },
  { id: 'influences', label: 'Influenze', Icon: Network },
  { id: 'inquiries', label: 'Inchieste', Icon: HelpCircle },
  { id: 'journal', label: 'Quaderno', Icon: NotebookPen },
  { id: 'collection', label: 'Raccolta', Icon: Library },
];

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatItalianDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatHoursMinutes(date: Date): string {
  return date.toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Orologio isolato (senza secondi) per evitare re-render continui dell'intera app.
 */
const LiveClockBadge: React.FC = React.memo(() => {
  const [timeLabel, setTimeLabel] = useState<string>(() =>
    formatHoursMinutes(new Date())
  );

  useEffect(() => {
    const update = () => setTimeLabel(formatHoursMinutes(new Date()));
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full inline-flex items-center gap-1.5 font-semibold">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>Ora locale: {timeLabel}</span>
    </span>
  );
});
LiveClockBadge.displayName = 'LiveClockBadge';

export const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('memorable_quotes_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    try {
      if (darkMode) {
        root.classList.add('dark');
        localStorage.setItem('memorable_quotes_theme', 'dark');
      } else {
        root.classList.remove('dark');
        if (localStorage.getItem('memorable_quotes_theme') !== null) {
          localStorage.setItem('memorable_quotes_theme', 'light');
        }
      }
    } catch {
      // ignore
    }
  }, [darkMode]);

  const [todayIso, setTodayIso] = useState<string>(() =>
    formatIsoDate(new Date())
  );
  useEffect(() => {
    const timer = setInterval(() => {
      const current = formatIsoDate(new Date());
      setTodayIso((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatIsoDate(new Date())
  );
  const [futureWarning, setFutureWarning] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('daily');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string | null>(null);
  const [atlasSubViewRequest, setAtlasSubViewRequest] =
    useState<AtlasSubView | null>(null);
  const [requestedSavedInquiry, setRequestedSavedInquiry] =
    useState<HistoricalInquiry | null>(null);
  const [pendingAction, setPendingAction] =
    useState<PendingCollectionAction | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [tourPopoverOpen, setTourPopoverOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.__mqIntroPlayed;
  });
  const [warpActive, setWarpActive] = useState<boolean>(false);

  const tourMenuRef = useRef<HTMLDivElement | null>(null);

  // Chiude il micro-popover "?" su click esterno o Escape
  useEffect(() => {
    if (!tourPopoverOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        tourMenuRef.current &&
        !tourMenuRef.current.contains(e.target as Node)
      ) {
        setTourPopoverOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTourPopoverOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [tourPopoverOpen]);

  // Scroll-lock e chiusura con Escape per il drawer mobile
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const triggerWarpBoost = useCallback(() => {
    setWarpActive(true);
    setTimeout(() => {
      setWarpActive(false);
    }, 620);
  }, []);

  const {
    discoveredQuotes,
    allAuthorSeeds,
    extraAuthorSeeds,
    records,
    studiedAuthors,
    recentSearches,
    savedInquiries,
    registerDiscoveredQuote,
    toggleFavorite,
    saveNote,
    addCustomQuote,
    deleteCustomQuote,
    toggleAuthorStudied,
    addAuthorSeed,
    removeAuthorSeed,
    saveInquiry,
    removeSavedInquiry,
    recordRecentSearch,
    applyMergedCloudState,
    exportCollectionJson,
    importCollectionJson,
    clearAllLocalData,
  } = useCollection();

  const handleClearAllLocalData = useCallback(async () => {
    await clearAllLocalData();
    setDrawnQuotes([]);
    setDarkMode(false);
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('memorable_quotes_theme');
    } catch {
      // ignore
    }
  }, [clearAllLocalData]);

  const {
    user,
    displayName,
    syncStatus,
    syncError,
    lastSyncedAt,
    retrySync,
    signOut,
    deleteAccountAndCloudData,
  } = useAuthSync({
    snapshot: {
      discoveredQuotes,
      records,
      studiedAuthors,
      extraAuthorSeeds,
      recentSearches,
      savedInquiries,
    },
    onApplyMergedState: applyMergedCloudState,
    onClearAllLocalData: handleClearAllLocalData,
  });

  // Esegue automaticamente l'azione in coda (preferito / nota / aggiunta) subito dopo il login
  useEffect(() => {
    if (!user || !pendingAction) return;
    const act = pendingAction;
    setPendingAction(null);
    setIsAuthModalOpen(false);
    if (act.type === 'toggle_favorite') {
      toggleFavorite(act.quoteId);
    } else if (act.type === 'save_note') {
      saveNote(act.quoteId, act.note);
    } else if (act.type === 'open_custom_modal') {
      setIsCustomModalOpen(true);
    } else if (act.type === 'toggle_author_studied') {
      toggleAuthorStudied(act.authorId);
    } else if (act.type === 'save_atlas_entry') {
      addAuthorSeed(act.entry);
    } else if (act.type === 'save_inquiry') {
      saveInquiry(act.inquiry);
    }
  }, [
    user,
    pendingAction,
    toggleFavorite,
    saveNote,
    toggleAuthorStudied,
    addAuthorSeed,
    saveInquiry,
  ]);

  const guardedToggleFavorite = useCallback(
    (quoteId: string) => {
      if (!user) {
        setPendingAction({ type: 'toggle_favorite', quoteId });
        setIsAuthModalOpen(true);
        return;
      }
      toggleFavorite(quoteId);
    },
    [user, toggleFavorite]
  );

  const guardedSaveNote = useCallback(
    (quoteId: string, note: string) => {
      if (!user) {
        setPendingAction({ type: 'save_note', quoteId, note });
        setIsAuthModalOpen(true);
        return;
      }
      saveNote(quoteId, note);
    },
    [user, saveNote]
  );

  const guardedOpenCustomModal = useCallback(() => {
    if (!user) {
      setPendingAction({ type: 'open_custom_modal' });
      setIsAuthModalOpen(true);
      return;
    }
    setIsCustomModalOpen(true);
  }, [user]);

  const guardedToggleAuthorStudied = useCallback(
    (authorId: string) => {
      if (!user) {
        setPendingAction({ type: 'toggle_author_studied', authorId });
        setIsAuthModalOpen(true);
        return;
      }
      toggleAuthorStudied(authorId);
    },
    [user, toggleAuthorStudied]
  );

  const guardedSaveAtlasEntry = useCallback(
    (entry: AuthorSeed): boolean => {
      if (!user) {
        setPendingAction({ type: 'save_atlas_entry', entry });
        setIsAuthModalOpen(true);
        return false;
      }
      addAuthorSeed(entry);
      return true;
    },
    [user, addAuthorSeed]
  );

  const guardedSaveInquiry = useCallback(
    (inquiry: HistoricalInquiry): boolean => {
      if (!user) {
        setPendingAction({ type: 'save_inquiry', inquiry });
        setIsAuthModalOpen(true);
        return false;
      }
      saveInquiry(inquiry);
      return true;
    },
    [user, saveInquiry]
  );

  const handleOpenSavedInquiryFromCollection = useCallback(
    (inquiry: HistoricalInquiry) => {
      setRequestedSavedInquiry(inquiry);
      setActiveTab('inquiries');
      setMobileMenuOpen(false);
    },
    []
  );

  const handleOpenLifeErasFromInquiry = useCallback(() => {
    setSelectedAuthorId(null);
    setAtlasSubViewRequest('life_eras');
    setActiveTab('authors');
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, []);

  const dailySeeds = useMemo(
    () => pickDailySeeds(allAuthorSeeds, SACRED_SEEDS, selectedDate),
    [allAuthorSeeds, selectedDate]
  );

  const [dailyHistorical, setDailyHistorical] = useState<Quote | null>(null);
  const [dailyBible, setDailyBible] = useState<Quote | null>(null);
  const [dailyQuran, setDailyQuran] = useState<Quote | null>(null);
  const [loadingDaily, setLoadingDaily] = useState<boolean>(true);

  const dailyAuthorSeed = dailySeeds.authorSeed;
  const dailyQuoteIndex = dailySeeds.quoteIndex;
  const dailyBibleSeed = dailySeeds.bibleSeed;
  const dailyQuranSeed = dailySeeds.quranSeed;

  useEffect(() => {
    let cancelled = false;
    setLoadingDaily(true);

    Promise.all([
      fetchDynamicHistoricalQuote(dailyAuthorSeed, dailyQuoteIndex),
      fetchDynamicSacredQuote(dailyBibleSeed),
      fetchDynamicSacredQuote(dailyQuranSeed),
    ])
      .then(([histQ, bibleQ, quranQ]) => {
        if (!cancelled) {
          setDailyHistorical(histQ);
          setDailyBible(bibleQ);
          setDailyQuran(quranQ);
          registerDiscoveredQuote(histQ);
          registerDiscoveredQuote(bibleQ);
          registerDiscoveredQuote(quranQ);
          setLoadingDaily(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDaily(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    dailyAuthorSeed.id,
    dailyQuoteIndex,
    dailyBibleSeed.id,
    dailyQuranSeed.id,
    registerDiscoveredQuote,
  ]);

  const [drawCategory, setDrawCategory] = useState<QuoteCategory | 'all'>('all');
  const [drawEpoch, setDrawEpoch] = useState<EpochId | 'all'>('all');
  const [customTopicQuery, setCustomTopicQuery] = useState('');
  const [isDrawingApi, setIsDrawingApi] = useState(false);
  const [drawnQuotes, setDrawnQuotes] = useState<Quote[]>([]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setTourPopoverOpen(false);
    window.scrollTo(0, 0);
  };

  const handleStepDate = (deltaDays: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    const nextIso = formatIsoDate(dt);

    if (nextIso > todayIso) {
      setFutureWarning(
        'Il domani non è ancora stato scritto: le nuove voci si sbloccheranno alla mezzanotte.'
      );
      return;
    }

    setFutureWarning('');
    setSelectedDate(nextIso);
  };

  const handlePickDate = (newIso: string) => {
    if (!newIso) return;
    if (newIso > todayIso) {
      setSelectedDate(todayIso);
      setFutureWarning(
        'Il domani non è ancora stato scritto: puoi consultare oggi o i giorni passati.'
      );
      return;
    }
    setFutureWarning('');
    setSelectedDate(newIso);
  };

  const handleOpenAuthorFromAnywhere = useCallback((authorId: string) => {
    setSelectedAuthorId(authorId);
    setActiveTab('authors');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDrawNewQuote = async () => {
    setIsDrawingApi(true);
    try {
      if (customTopicQuery.trim()) {
        const term = customTopicQuery.trim();
        recordRecentSearch(term);
        const foundSeed = await searchAndCreateAuthorFromWiki(term);
        if (foundSeed) {
          addAuthorSeed(foundSeed);
          const randomIndex = Math.floor(Math.random() * 6);
          const quote = await fetchDynamicHistoricalQuote(
            foundSeed,
            randomIndex
          );
          registerDiscoveredQuote(quote);
          setDrawnQuotes((prev) => [
            quote,
            ...prev.filter((q) => q.id !== quote.id),
          ]);
          setCustomTopicQuery('');
          setIsDrawingApi(false);
          return;
        }
      }

      const chooseSacred =
        drawCategory === 'biblical' ||
        (drawCategory === 'all' && Math.random() < 0.35);

      if (chooseSacred) {
        const seed =
          SACRED_SEEDS[Math.floor(Math.random() * SACRED_SEEDS.length)];
        const quote = await fetchDynamicSacredQuote(seed);
        registerDiscoveredQuote(quote);
        setDrawnQuotes((prev) => [
          quote,
          ...prev.filter((q) => q.id !== quote.id),
        ]);
      } else {
        const seed = pickRandomAuthorSeed(allAuthorSeeds, drawEpoch);
        const randomIndex = Math.floor(Math.random() * 8);
        const quote = await fetchDynamicHistoricalQuote(seed, randomIndex);
        registerDiscoveredQuote(quote);
        setDrawnQuotes((prev) => [
          quote,
          ...prev.filter((q) => q.id !== quote.id),
        ]);
      }
    } finally {
      setIsDrawingApi(false);
    }
  };

  const isViewingToday = selectedDate === todayIso;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip">
      {/* Sfondo Spaziale 3D con Costellazioni e Fascio Veloce */}
      <WebGLEditorialCanvas darkMode={darkMode} warpActive={warpActive} />

      {/* Esperienza Intro mobile-safe (una sola volta fino al refresh) */}
      {showIntro && (
        <CinematicIntroExperience
          onSelectSection={handleSelectTab}
          onTriggerWarp={triggerWarpBoost}
          onDismissIntro={() => {
            setShowIntro(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* =====================================================================
          HEADER COMPATTO SU 1 RIGA (56px mobile, 64px desktop)
      ===================================================================== */}
      <header
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
        className="sticky top-0 z-30 backdrop-blur-md bg-[var(--bg-page)]/92 border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1360px] mx-auto px-3 sm:px-5 lg:px-6 h-14 lg:h-16 flex items-center justify-between gap-2">
          {/* Brand Title */}
          <button
            type="button"
            onClick={() => handleSelectTab('daily')}
            className="flex items-center gap-2 cursor-pointer min-w-0 text-left bg-transparent border-0 p-0 shrink-0"
          >
            <div
              data-testid="brand-monogram"
              className="w-9 h-9 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] flex items-center justify-center font-serif-editorial text-[15px] italic font-semibold tracking-tight leading-none select-none shrink-0 border border-[var(--accent-gold)]/40"
            >
              MQ
            </div>
            <span className="font-serif-editorial text-lg sm:text-xl tracking-tight font-normal text-[var(--text-main)] truncate">
              Memorable Quotes
            </span>
          </button>

          {/* Desktop Navigation Pills (1 sola riga su >= lg) */}
          <nav
            data-tour="nav-bar"
            aria-label="Navigazione principale"
            className="hidden lg:flex items-center gap-0.5 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border-subtle)] shrink-0"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] font-mono-meta uppercase tracking-wide flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden xl:inline-block" />
                <span>{label}</span>
                {id === 'collection' && !user && (
                  <Lock
                    aria-label="Richiede accesso"
                    className="w-3 h-3 text-[var(--accent-gold)] shrink-0"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Right Actions: Sync Badge + ? Tour Popover + Theme + Auth + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Indicatore Cloud Sync pulito (quando loggato) */}
            {user && (
              <button
                type="button"
                onClick={() =>
                  syncStatus === 'error'
                    ? void retrySync()
                    : setIsAuthModalOpen(true)
                }
                title={
                  syncStatus === 'error'
                    ? `Errore sync [${syncError?.code || 'ERR'}]: clicca per riprovare`
                    : syncStatus === 'synced'
                    ? 'Sincronizzato con Supabase Cloud'
                    : 'Sincronizzazione in corso...'
                }
                className={`hidden sm:inline-flex min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-mono-meta items-center gap-1.5 cursor-pointer transition-colors ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                    : syncStatus === 'error'
                    ? 'bg-red-500/10 border-red-500/45 text-red-700 dark:text-red-300'
                    : 'bg-amber-500/10 border-amber-500/35 text-amber-700 dark:text-amber-300'
                }`}
              >
                {syncStatus === 'synced' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : syncStatus === 'error' ? (
                  <CloudAlert className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                )}
                <span className="hidden xl:inline">
                  {syncStatus === 'error'
                    ? `Retry (${syncError?.code || 'ERR'})`
                    : syncStatus === 'synced'
                    ? 'Cloud OK'
                    : 'Sync...'}
                </span>
              </button>
            )}

            {/* Pulsante "?" con micro-popover (2 scelte) */}
            <div ref={tourMenuRef} className="relative">
              <button
                type="button"
                data-tour="tour-help-btn"
                onClick={() => setTourPopoverOpen((v) => !v)}
                aria-expanded={tourPopoverOpen}
                aria-haspopup="menu"
                aria-label="Guide e tour interattivi"
                title="Guide e tour interattivi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] bg-[var(--bg-surface)] text-[var(--text-main)] cursor-pointer transition-colors"
              >
                <CircleHelp className="w-4 h-4 text-[var(--accent-gold)]" />
              </button>

              {tourPopoverOpen && (
                <div
                  role="menu"
                  aria-label="Scegli un tour guidato"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl p-2 space-y-1 z-50"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTourPopoverOpen(false);
                      startSectionTour(activeTab);
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] text-left text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                    <span>Guida di questa sezione</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTourPopoverOpen(false);
                      startGeneralTour();
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] text-left text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[var(--accent-hist)] shrink-0" />
                    <span>Tour generale</span>
                  </button>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={
                darkMode
                  ? 'Passa a Pergamena Chiara'
                  : 'Passa a Biblioteca Notturna'
              }
              title={
                darkMode
                  ? 'Passa a Pergamena Chiara'
                  : 'Passa a Biblioteca Notturna'
              }
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] cursor-pointer transition-colors"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Auth / Profile Trigger (Desktop) */}
            <button
              type="button"
              data-tour="auth-trigger"
              onClick={() => setIsAuthModalOpen(true)}
              aria-label={
                user ? `Profilo di ${displayName}` : 'Accedi al Cloud Sync'
              }
              className="hidden sm:inline-flex min-h-[40px] max-w-[150px] px-3 py-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-mono-meta text-[var(--text-main)] items-center gap-1.5 cursor-pointer transition-colors"
            >
              {user ? (
                <>
                  <UserCircle2 className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  <span className="truncate">{displayName}</span>
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                  <span>Accedi</span>
                </>
              )}
            </button>

            {/* Mobile Hamburger Button (>= 44x44px) */}
            <button
              type="button"
              data-tour="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-controls="mobile-nav-drawer"
              aria-expanded={mobileMenuOpen}
              aria-label={
                mobileMenuOpen
                  ? 'Chiudi menu di navigazione'
                  : 'Apri menu di navigazione'
              }
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MOBILE NAVIGATION DRAWER (< lg)
      ===================================================================== */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu di navigazione"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
          className="fixed inset-0 z-40 lg:hidden bg-black/60 backdrop-blur-xs flex justify-end"
        >
          <div
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
              paddingRight: 'max(1.25rem, env(safe-area-inset-right))',
            }}
            className="w-[84vw] max-w-xs h-full bg-[var(--bg-surface)] border-l border-[var(--border-strong)] shadow-2xl pl-5 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--text-main)] text-[var(--bg-surface)] flex items-center justify-center font-serif-editorial text-[13px] italic font-semibold tracking-tight leading-none select-none shrink-0 border border-[var(--accent-gold)]/40">
                    MQ
                  </div>
                  <div>
                    <span className="font-serif-editorial text-xl block leading-none text-[var(--text-main)]">
                      Memorable Quotes
                    </span>
                    <span className="font-mono-meta text-[11px] text-[var(--accent-gold)]">
                      by Simon Kola
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Chiudi menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-main)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Account / Cloud Sync nel Drawer Mobile */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[var(--accent-gold)]/55 bg-[var(--bg-subtle)] text-xs font-mono-meta text-[var(--text-main)] flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {user ? (
                    <UserCircle2 className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  ) : (
                    <Cloud className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  )}
                  <span className="truncate font-semibold">
                    {user ? displayName : 'Accedi · Cloud Sync'}
                  </span>
                </span>
                <span className="text-[10px] text-[var(--accent-gold)] shrink-0">
                  {user
                    ? syncStatus === 'synced'
                      ? 'OK'
                      : syncStatus === 'error'
                      ? 'Errore'
                      : 'Sync'
                    : 'Opzionale'}
                </span>
              </button>

              <nav className="space-y-1" aria-label="Menu mobile">
                {NAV_ITEMS.map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectTab(id)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-3 cursor-pointer transition-colors text-left ${
                        active
                          ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-main)] hover:bg-[var(--bg-inset)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="flex-1">{label}</span>
                      {id === 'collection' && !user && (
                        <Lock
                          aria-label="Richiede accesso"
                          className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 pt-4 mt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  guardedOpenCustomModal();
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-mono-meta uppercase tracking-wider text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Aggiungi Voce Personale
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPrivacyModalOpen(true);
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono-meta text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                Privacy & Dati Locali
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-9 space-y-8 sm:space-y-10 min-w-0">
        {/* TAB 1: OGGI */}
        {activeTab === 'daily' && (
          <div className="space-y-8 sm:space-y-10 min-w-0">
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[var(--border-subtle)] pb-6">
              <div className="space-y-2.5 max-w-3xl min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <LiveClockBadge />
                  <span className="font-mono-meta text-xs text-[var(--text-muted)] capitalize">
                    {formatItalianDate(selectedDate)}
                  </span>
                </div>
                <h1 className="hero-title m-0">
                  Parole che hanno inciso nella storia e nello spirito.
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed m-0">
                  Ogni giorno tre voci — una{' '}
                  <strong>storica, filosofica o letteraria</strong>, un passo
                  della <strong>Bibbia</strong> e un versetto del{' '}
                  <strong>Corano</strong> — da leggere subito o approfondire.
                </p>
              </div>

              <div
                data-tour="daily-date-picker"
                className="flex flex-col items-stretch sm:items-start lg:items-end gap-2"
              >
                <div className="flex items-center justify-between sm:justify-start gap-1 bg-[var(--bg-surface)] p-1.5 rounded-xl border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => handleStepDate(-1)}
                    aria-label="Vai al giorno precedente"
                    title="Vai al giorno precedente"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <label className="relative flex items-center gap-2 px-2.5 min-h-[44px] font-mono-meta text-sm cursor-pointer">
                    <Calendar className="w-4 h-4 text-[var(--accent-gold)] shrink-0 pointer-events-none" />
                    <input
                      type="date"
                      aria-label="Seleziona data"
                      value={selectedDate}
                      max={todayIso}
                      onChange={(e) => handlePickDate(e.target.value)}
                      className="date-input-clean bg-transparent text-[var(--text-main)] text-base sm:text-sm focus:outline-none cursor-pointer w-[132px]"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleStepDate(1)}
                    aria-label={
                      isViewingToday
                        ? 'Non puoi andare nel futuro'
                        : 'Giorno successivo'
                    }
                    title={
                      isViewingToday
                        ? 'Non puoi andare nel futuro'
                        : 'Giorno successivo'
                    }
                    className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg cursor-pointer transition-colors shrink-0 ${
                      isViewingToday
                        ? 'opacity-40 text-[var(--text-faint)]'
                        : 'hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {!isViewingToday && (
                    <button
                      type="button"
                      onClick={() => {
                        setFutureWarning('');
                        setSelectedDate(todayIso);
                      }}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[var(--text-main)] text-[var(--bg-surface)] text-[11px] font-mono-meta uppercase tracking-wider cursor-pointer shrink-0"
                    >
                      Oggi
                    </button>
                  )}
                </div>

                {futureWarning && (
                  <div className="px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--accent-gold)] text-xs font-mono-meta text-[var(--accent-gold)] flex items-center gap-2 max-w-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{futureWarning}</span>
                  </div>
                )}
              </div>
            </section>

            {/* TRITTICO DEL GIORNO */}
            <section data-tour="daily-triptych" className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif-editorial text-2xl sm:text-3xl m-0">
                  Il Trittico di Oggi
                </h2>
                <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                  Storia · Bibbia · Corano
                </span>
              </div>

              {loadingDaily ? (
                <div className="bento-card p-10 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[var(--accent-gold)]" />
                  <p className="font-serif-editorial text-2xl m-0">
                    Apertura delle voci del giorno...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                  {dailyHistorical && (
                    <QuoteBentoSheet
                      quote={dailyHistorical}
                      record={records[dailyHistorical.id]}
                      badgeLabel="1. Storia & Filosofia"
                      compactByDefault={true}
                      onToggleFavorite={guardedToggleFavorite}
                      onSaveNote={guardedSaveNote}
                      onDeleteCustom={deleteCustomQuote}
                      onSelectAuthor={handleOpenAuthorFromAnywhere}
                    />
                  )}

                  {dailyBible && (
                    <QuoteBentoSheet
                      quote={dailyBible}
                      record={records[dailyBible.id]}
                      badgeLabel="2. La Bibbia"
                      compactByDefault={true}
                      onToggleFavorite={guardedToggleFavorite}
                      onSaveNote={guardedSaveNote}
                      onDeleteCustom={deleteCustomQuote}
                      onSelectAuthor={handleOpenAuthorFromAnywhere}
                    />
                  )}

                  {dailyQuran && (
                    <QuoteBentoSheet
                      quote={dailyQuran}
                      record={records[dailyQuran.id]}
                      badgeLabel="3. Il Corano"
                      compactByDefault={true}
                      onToggleFavorite={guardedToggleFavorite}
                      onSaveNote={guardedSaveNote}
                      onDeleteCustom={deleteCustomQuote}
                      onSelectAuthor={handleOpenAuthorFromAnywhere}
                    />
                  )}
                </div>
              )}
            </section>

            {/* Esploratore Libero di Nuove Citazioni */}
            <section
              data-tour="daily-explorer"
              className="bento-card p-5 sm:p-7 space-y-5 border border-[var(--border-strong)] min-w-0"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-gold)] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    Scoperta Istantanea
                  </span>
                  <h2 className="font-serif-editorial text-2xl sm:text-3xl m-0">
                    Estrai un’altra citazione o cerca un autore
                  </h2>
                </div>

                <button
                  type="button"
                  disabled={isDrawingApi}
                  onClick={handleDrawNewQuote}
                  className="min-h-[44px] px-5 py-3 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all cursor-pointer shrink-0"
                >
                  {isDrawingApi ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Dices className="w-4 h-4" />
                  )}
                  {customTopicQuery.trim()
                    ? `Cerca "${customTopicQuery}"`
                    : 'Estrai Citazione'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <label className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1">
                    Autore, Poeta o Libro (opzionale)
                  </label>
                  <input
                    type="text"
                    value={customTopicQuery}
                    onChange={(e) => setCustomTopicQuery(e.target.value)}
                    placeholder="Es. Verga, Svevo, Nietzsche..."
                    className="w-full rounded-xl px-3.5 py-2.5 text-base bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-main)]"
                  />
                </div>

                <div>
                  <label className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1">
                    Categoria
                  </label>
                  <select
                    value={drawCategory}
                    onChange={(e) =>
                      setDrawCategory(e.target.value as QuoteCategory | 'all')
                    }
                    className="w-full rounded-xl px-3.5 py-2.5 text-base bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-main)]"
                  >
                    <option value="all">Tutte (Storia, Bibbia, Corano)</option>
                    <option value="historical">
                      Solo Storiche & Filosofiche
                    </option>
                    <option value="biblical">Solo Bibbia & Corano</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1">
                    Era Cronologica
                  </label>
                  <select
                    value={drawEpoch}
                    onChange={(e) =>
                      setDrawEpoch(e.target.value as EpochId | 'all')
                    }
                    className="w-full rounded-xl px-3.5 py-2.5 text-base bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-main)]"
                  >
                    <option value="all">Qualsiasi Era (Big Bang → 2000)</option>
                    {EPOCHS.map((ep) => (
                      <option key={ep.id} value={ep.id}>
                        {ep.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {drawnQuotes.length > 0 && (
                <div className="space-y-5 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)]">
                      Voci appena estratte
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawnQuotes([])}
                      className="min-h-[40px] px-2 font-mono-meta text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] underline cursor-pointer"
                    >
                      Chiudi anteprima
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {drawnQuotes.map((q) => (
                      <QuoteBentoSheet
                        key={q.id}
                        quote={q}
                        record={records[q.id]}
                        compactByDefault={true}
                        onToggleFavorite={guardedToggleFavorite}
                        onSaveNote={guardedSaveNote}
                        onDeleteCustom={deleteCustomQuote}
                        onSelectAuthor={handleOpenAuthorFromAnywhere}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: ATLANTE */}
        {activeTab === 'authors' && (
          <AuthorsAtlasSection
            authorSeeds={allAuthorSeeds}
            extraAuthorSeeds={extraAuthorSeeds}
            isAuthenticated={Boolean(user)}
            records={records}
            studiedAuthors={studiedAuthors}
            selectedAuthorId={selectedAuthorId}
            requestedSubView={atlasSubViewRequest}
            onConsumeSubViewRequest={() => setAtlasSubViewRequest(null)}
            onSelectAuthor={setSelectedAuthorId}
            onToggleAuthorStudied={guardedToggleAuthorStudied}
            onAddAuthorSeed={addAuthorSeed}
            onSaveToHistory={guardedSaveAtlasEntry}
            onRemoveFromHistory={removeAuthorSeed}
            onRegisterDiscoveredQuote={registerDiscoveredQuote}
            onToggleFavorite={guardedToggleFavorite}
            onSaveNote={guardedSaveNote}
            onTriggerWarp={triggerWarpBoost}
          />
        )}

        {/* TAB 3: SIMPOSIO TEMATICO */}
        {activeTab === 'symposium' && (
          <SymposiumSection
            records={records}
            onToggleFavorite={guardedToggleFavorite}
            onRegisterDiscoveredQuote={registerDiscoveredQuote}
            onOpenAuthor={handleOpenAuthorFromAnywhere}
            onRecordSearch={recordRecentSearch}
          />
        )}

        {/* TAB 4: CONFRONTO TRA PENSATORI (VS FILOSOFICO) */}
        {activeTab === 'compare' && (
          <ThinkerCompareSection
            authorSeeds={allAuthorSeeds}
            onOpenAuthor={handleOpenAuthorFromAnywhere}
          />
        )}

        {/* TAB 5: MAPPA INTERATTIVA DELLE INFLUENZE */}
        {activeTab === 'influences' && (
          <InfluenceMapSection
            authorSeeds={allAuthorSeeds}
            onOpenAuthor={handleOpenAuthorFromAnywhere}
          />
        )}

        {/* TAB 6: INCHIESTE */}
        {activeTab === 'inquiries' && (
          <HistoricalInquiriesSection
            isAuthenticated={Boolean(user)}
            savedInquiries={savedInquiries}
            requestedSavedInquiry={requestedSavedInquiry}
            onConsumeSavedInquiryRequest={() => setRequestedSavedInquiry(null)}
            onSaveInquiry={guardedSaveInquiry}
            onRemoveSavedInquiry={removeSavedInquiry}
            onOpenAuthor={handleOpenAuthorFromAnywhere}
            onOpenLifeEras={handleOpenLifeErasFromInquiry}
          />
        )}

        {/* TAB 7: QUADERNO DI SIMON */}
        {activeTab === 'journal' && (
          <SimonNotesSection onOpenAuthor={handleOpenAuthorFromAnywhere} />
        )}

        {/* TAB 8: RACCOLTA (Protetta da Login con Cloud Sync) */}
        {activeTab === 'collection' && (
          <CollectionSection
            isAuthenticated={Boolean(user)}
            onRequestAuth={() => setIsAuthModalOpen(true)}
            discoveredQuotes={discoveredQuotes}
            savedInquiries={savedInquiries}
            records={records}
            onToggleFavorite={guardedToggleFavorite}
            onSaveNote={guardedSaveNote}
            onDeleteCustom={deleteCustomQuote}
            onOpenAuthor={handleOpenAuthorFromAnywhere}
            onOpenSavedInquiry={handleOpenSavedInquiryFromCollection}
            onRemoveSavedInquiry={removeSavedInquiry}
            onOpenCustomModal={guardedOpenCustomModal}
            onExportJson={exportCollectionJson}
            onImportJson={importCollectionJson}
          />
        )}
      </main>

      {/* =====================================================================
          EDITORIAL FOOTER (ECOSISTEMA SIMON KOLA + GDPR & PRIVACY CONTROL)
      ===================================================================== */}
      <footer
        style={{
          paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
        }}
        className="border-t border-[var(--border-subtle)] pt-7 mt-10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-5 text-xs text-[var(--text-muted)] font-mono-meta">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--text-main)] text-[var(--bg-surface)] font-serif-editorial text-xs italic font-semibold tracking-tight leading-none select-none border border-[var(--accent-gold)]/40">
                MQ
              </span>
              <span className="text-[var(--text-main)] font-semibold">
                Memorable Quotes
              </span>
              <span>·</span>
              <span>made by Simon Kola</span>
              <span>·</span>
              <a
                href="https://github.com/simonkolaaa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-main)] transition-all"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 text-[var(--accent-gold)]" />
              </a>
              <a
                href="https://simonkolaaa.github.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-main)] transition-all"
              >
                <Briefcase className="w-3 h-3 text-[var(--accent-hist)]" />
                <span>Portfolio</span>
                <ExternalLink className="w-3 h-3 text-[var(--accent-gold)]" />
              </a>
              <a
                href="https://simonkolaaa.github.io/Dev.Roadmaps/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-main)] transition-all"
              >
                <MapIcon className="w-3 h-3 text-[var(--accent-bibl)]" />
                <span>Dev.Roadmaps</span>
                <ExternalLink className="w-3 h-3 text-[var(--accent-gold)]" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPrivacyModalOpen(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-main)] font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                <span>Privacy & Cookie Policy · Dati Locali</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-faint)]">
            <span>
              Default Pulito UE (GDPR/ePrivacy): zero cookie di profilazione,
              font self-hosted, Cloud Sync opzionale Supabase UE (eu-central-1).
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                Storia, Filosofia & Libri
              </span>
              <span className="flex items-center gap-1">
                <ScrollText className="w-3.5 h-3.5 text-[var(--accent-bibl)]" />
                Bibbia & Corano
              </span>
            </div>
          </div>
        </div>
      </footer>

      <AddCustomQuoteModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onAddQuote={addCustomQuote}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        onClearAllLocalData={handleClearAllLocalData}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingAction(null);
        }}
        user={user}
        displayName={displayName}
        syncStatus={syncStatus}
        syncError={syncError}
        lastSyncedAt={lastSyncedAt}
        onRetrySync={retrySync}
        onSignOut={signOut}
        onDeleteAccount={deleteAccountAndCloudData}
        pendingActionHint={describePendingCollectionAction(pendingAction)}
      />

      <GuidedTour
        activeTab={activeTab}
        showIntro={showIntro}
        isModalOpen={
          isAuthModalOpen ||
          isPrivacyModalOpen ||
          isCustomModalOpen ||
          mobileMenuOpen
        }
      />
    </div>
  );
};

export default App;

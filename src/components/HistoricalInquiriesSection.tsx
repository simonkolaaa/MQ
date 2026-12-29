import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Dna,
  ExternalLink,
  Flame,
  Globe,
  History,
  Landmark,
  Loader2,
  Lock,
  Newspaper,
  Plus,
  Scale,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  UserRoundSearch,
  X,
} from 'lucide-react';
import { AUTHOR_SEEDS, EPOCHS, INQUIRY_SEEDS, InquirySeed } from '../data/seeds';
import {
  fetchDynamicHistoricalInquiry,
  fetchWikipediaSectionFullText,
} from '../services/liveWikiApi';
import { HistoricalInquiry, InquiryCategory } from '../core/types';
import {
  buildMoralDeepDiveParagraphs,
  isInquirySavedInList,
} from '../core/inquiryHelpers';
import {
  LiveInvestigationItem,
  LiveInvestigationsPayload,
  validateLiveInvestigationsPayload,
} from '../core/liveInvestigationsSchema';
import { AuthorPortrait } from './AuthorPortrait';

interface HistoricalInquiriesSectionProps {
  isAuthenticated?: boolean;
  savedInquiries?: HistoricalInquiry[];
  requestedSavedInquiry?: HistoricalInquiry | null;
  onConsumeSavedInquiryRequest?: () => void;
  onSaveInquiry?: (inquiry: HistoricalInquiry) => boolean;
  onRemoveSavedInquiry?: (id: string) => void;
  onOpenAuthor: (authorId: string) => void;
  onOpenLifeEras?: () => void;
}

interface InquiryReadableSection {
  id: string;
  badge: string;
  title: string;
  preview: string;
  fullText?: string;
  wikiTitle?: string;
  wikiSectionTitle?: string;
  wikiUrl?: string;
  isMoral?: boolean;
}

type InquiryTab = 'historical' | 'live';

const CATEGORIES: (InquiryCategory | 'all')[] = [
  'all',
  'Cosmo, Scienza & Paradossi',
  'Economia, Bolle & Follie Collettive',
  'Potere, Congiure & Rivoluzioni',
  'Geopolitica, Guerre & Segreti del ’900',
];

function formatDateIt(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const HistoricalInquiriesSection: React.FC<
  HistoricalInquiriesSectionProps
> = ({
  isAuthenticated = false,
  savedInquiries = [],
  requestedSavedInquiry = null,
  onConsumeSavedInquiryRequest,
  onSaveInquiry,
  onRemoveSavedInquiry,
  onOpenAuthor,
  onOpenLifeEras,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<InquiryTab>('historical');

  // --- Stato Dossier Storici ---
  const [customQuery, setCustomQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<InquiryCategory | 'all'>(
    'all'
  );
  const [selectedSeed, setSelectedSeed] = useState<InquirySeed | string>(
    INQUIRY_SEEDS[0]
  );
  const [loadedInquiry, setLoadedInquiry] = useState<HistoricalInquiry | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  // Pannello di approfondimento sezioni + auto-scroll fluido
  const [activeDeepDiveId, setActiveDeepDiveId] = useState<string | null>(null);
  const [deepDiveLoading, setDeepDiveLoading] = useState(false);
  const [deepDiveContent, setDeepDiveContent] = useState<{
    paragraphs: string[];
    wikiUrl: string;
  } | null>(null);

  const dossierTopRef = useRef<HTMLDivElement | null>(null);
  const sectionsGridRef = useRef<HTMLDivElement | null>(null);
  const readerPanelRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollToDossierRef = useRef<boolean>(false);

  const scrollToDossierTop = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        dossierTopRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    });
  }, []);

  const scrollToReaderPanel = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        readerPanelRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    });
  }, []);

  // --- Stato Attualità & Scenari ---
  const [livePayload, setLivePayload] =
    useState<LiveInvestigationsPayload | null>(null);
  const [selectedLiveId, setSelectedLiveId] = useState<string | null>(null);
  const [loadingLive, setLoadingLive] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string>('');

  const filteredSeeds = useMemo(() => {
    if (activeCategory === 'all') return INQUIRY_SEEDS;
    return INQUIRY_SEEDS.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  // Se l'utente riapre un'inchiesta salvata dalla Raccolta
  useEffect(() => {
    if (!requestedSavedInquiry) return;
    setActiveSubTab('historical');
    setLoadedInquiry(requestedSavedInquiry);
    setIsLoading(false);
    setActiveDeepDiveId(null);
    setDeepDiveContent(null);
    shouldScrollToDossierRef.current = true;
    scrollToDossierTop();
    onConsumeSavedInquiryRequest?.();
  }, [requestedSavedInquiry, onConsumeSavedInquiryRequest, scrollToDossierTop]);

  useEffect(() => {
    if (activeSubTab !== 'historical') return;
    // Se abbiamo appena montato un'inchiesta salvata richiesta dalla Raccolta, non sovrascriverla
    if (requestedSavedInquiry) return;
    let cancelled = false;
    setIsLoading(true);
    setActiveDeepDiveId(null);
    setDeepDiveContent(null);

    if (shouldScrollToDossierRef.current) {
      scrollToDossierTop();
    }

    fetchDynamicHistoricalInquiry(selectedSeed)
      .then((res) => {
        if (!cancelled) {
          setLoadedInquiry(res);
          setIsLoading(false);
          if (shouldScrollToDossierRef.current) {
            shouldScrollToDossierRef.current = false;
            scrollToDossierTop();
          }
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSubTab, selectedSeed, requestedSavedInquiry, scrollToDossierTop]);

  useEffect(() => {
    if (activeDeepDiveId) {
      scrollToReaderPanel();
    }
  }, [activeDeepDiveId, scrollToReaderPanel]);

  const readableSections = useMemo<InquiryReadableSection[]>(() => {
    if (!loadedInquiry) return [];
    const baseWikiUrl =
      loadedInquiry.sourceUrl ||
      `https://it.wikipedia.org/wiki/${loadedInquiry.protagonistWikiTitle}`;

    const list: InquiryReadableSection[] = [
      {
        id: 'causes',
        badge: 'Sezione 1 · Cause',
        title: 'Perché è successo davvero?',
        preview: loadedInquiry.whyItHappened,
        fullText: [loadedInquiry.whyItHappened, loadedInquiry.overview]
          .filter(Boolean)
          .join('\n\n'),
        wikiTitle: loadedInquiry.protagonistWikiTitle,
        wikiUrl: baseWikiUrl,
      },
      {
        id: 'repercussions',
        badge: 'Sezione 2 · Oggi',
        title: 'Ripercussioni nel Presente',
        preview: loadedInquiry.presentRepercussions,
        fullText: loadedInquiry.presentRepercussions,
        wikiTitle: loadedInquiry.protagonistWikiTitle,
        wikiUrl: baseWikiUrl,
      },
      ...loadedInquiry.steps.map((step) => ({
        id: `step-${step.stepNumber}`,
        badge: step.chronology,
        title: step.phaseTitle,
        preview: step.explanation,
        fullText: step.fullContent || step.explanation,
        wikiTitle: step.wikiTitle || loadedInquiry.protagonistWikiTitle,
        wikiSectionTitle: step.wikiSectionTitle,
        wikiUrl: step.wikiSectionUrl || baseWikiUrl,
      })),
      {
        id: 'moral',
        badge: 'Chiusura · Riflessione',
        title: 'La Morale della Storia',
        preview: loadedInquiry.philosophicalTakeaway,
        wikiTitle: loadedInquiry.protagonistWikiTitle,
        wikiUrl: baseWikiUrl,
        isMoral: true,
      },
    ];
    return list;
  }, [loadedInquiry]);

  const activeDeepDiveIndex = useMemo(
    () => readableSections.findIndex((s) => s.id === activeDeepDiveId),
    [readableSections, activeDeepDiveId]
  );

  const handleOpenInquiryDeepDive = useCallback(
    async (sectionId: string) => {
      if (!loadedInquiry) return;
      const target = readableSections.find((s) => s.id === sectionId);
      if (!target) return;

      setActiveDeepDiveId(sectionId);
      scrollToReaderPanel();

      if (target.isMoral) {
        setDeepDiveLoading(false);
        setDeepDiveContent({
          paragraphs: buildMoralDeepDiveParagraphs(loadedInquiry),
          wikiUrl:
            target.wikiUrl ||
            loadedInquiry.sourceUrl ||
            `https://it.wikipedia.org/wiki/${loadedInquiry.protagonistWikiTitle}`,
        });
        return;
      }

      setDeepDiveLoading(true);
      const res = await fetchWikipediaSectionFullText(
        target.wikiTitle || loadedInquiry.protagonistWikiTitle,
        target.wikiSectionTitle,
        target.fullText || target.preview
      );
      setDeepDiveContent(res);
      setDeepDiveLoading(false);
    },
    [loadedInquiry, readableSections, scrollToReaderPanel]
  );

  useEffect(() => {
    if (activeSubTab !== 'live' || livePayload) return;
    let cancelled = false;
    setLoadingLive(true);
    setLiveError('');

    fetch('./data/live-investigations.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((raw) => {
        if (cancelled) return;
        const check = validateLiveInvestigationsPayload(raw);
        if (!check.valid) {
          setLiveError('Formato dossier di attualità non valido.');
          setLoadingLive(false);
          return;
        }
        const typed = raw as LiveInvestigationsPayload;
        setLivePayload(typed);
        setSelectedLiveId(typed.items[0]?.id ?? null);
        setLoadingLive(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLiveError(
            'Impossibile caricare i dossier di attualità in questo momento.'
          );
          setLoadingLive(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSubTab, livePayload]);

  const handleAskLiveWiki = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    shouldScrollToDossierRef.current = true;
    setSelectedSeed(customQuery.trim());
    scrollToDossierTop();
  };

  const isLiveWikipediaInquiry = Boolean(loadedInquiry?.isCustom);
  const isCurrentInquirySaved = useMemo(
    () => isInquirySavedInList(savedInquiries, loadedInquiry),
    [savedInquiries, loadedInquiry]
  );

  const selectedLiveItem: LiveInvestigationItem | null = useMemo(() => {
    if (!livePayload || livePayload.items.length === 0) return null;
    return (
      livePayload.items.find((it) => it.id === selectedLiveId) ||
      livePayload.items[0]
    );
  }, [livePayload, selectedLiveId]);

  return (
    <div className="pt-2 sm:pt-3 space-y-7 min-w-0">
      {/* Header + 2 Tab puliti (Dossier Storici | Attualità & Scenari) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="space-y-2 min-w-0">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-bibl)] flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 shrink-0" />
            Dal Big Bang al Presente · Cause, Fatti Accertati & Scenari
          </span>
          <h1 className="hero-title m-0">Perché è successo?</h1>
          <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl">
            Esplora i <strong>Dossier Storici</strong> con immagini d’archivio
            reali oppure consulta <strong>Attualità & Scenari</strong> per
            confrontare fatti accertati e ipotesi dibattute sulle notizie
            globali.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Sezioni Inchieste"
          className="flex items-center gap-1.5 bg-[var(--bg-subtle)] p-1.5 rounded-xl border border-[var(--border-subtle)] self-stretch sm:self-start lg:self-end shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'historical'}
            onClick={() => setActiveSubTab('historical')}
            className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeSubTab === 'historical'
                ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <History className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
            <span>Dossier Storici</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'live'}
            onClick={() => setActiveSubTab('live')}
            className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeSubTab === 'live'
                ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5 text-[var(--accent-hist)] shrink-0" />
            <span>Attualità & Scenari</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: DOSSIER STORICI (CON IMMAGINI REALI WIKIMEDIA COMMONS)
      ===================================================================== */}
      {activeSubTab === 'historical' && (
        <div className="space-y-8 min-w-0">
          <div className="bento-card p-5 md:p-6 space-y-5 border-2 border-[var(--border-strong)]">
            <form onSubmit={handleAskLiveWiki} className="space-y-2">
              <label className="block font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                Cerca un altro fatto storico, politico o scientifico (Live da Wikipedia):
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    data-testid="inquiry-search-input"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Es. Progetto Manhattan, Titanic, Guerra di Troia, Crisi di Sigonella..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="inquiry-search-submit"
                  disabled={isLoading}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Compass className="w-4 h-4" />
                  )}
                  Scopri perché è successo
                </button>
              </div>
            </form>

            <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                      activeCategory === cat
                        ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {cat === 'all' ? 'Tutti i Dossier' : cat}
                  </button>
                ))}
              </div>

              {/* Tutte le 12 card con immagine storica reale da Wikimedia Commons */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
                {filteredSeeds.map((seed) => {
                  const isSelected =
                    typeof selectedSeed !== 'string' &&
                    selectedSeed.id === seed.id;

                  return (
                    <button
                      key={seed.id}
                      type="button"
                      onClick={() => {
                        shouldScrollToDossierRef.current = true;
                        setSelectedSeed(seed);
                      }}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 min-w-0 ${
                        isSelected
                          ? 'bg-[var(--bg-inset)] border-2 border-[var(--accent-gold)] shadow-xs'
                          : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <AuthorPortrait
                          name={seed.protagonistName}
                          portraitUrl={seed.coverImageUrl}
                          wikiTitle={seed.protagonistWikiTitle}
                          size="md"
                        />
                        <div className="space-y-1 min-w-0 flex-1">
                          <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold block truncate">
                            {seed.category}
                          </span>
                          <div className="font-serif-editorial text-lg sm:text-xl leading-snug text-[var(--text-main)]">
                            {seed.question}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 font-mono-meta text-[10px] pt-2 border-t border-[var(--border-subtle)]">
                        <span className="text-[var(--accent-gold)] truncate">
                          {seed.periodLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] shrink-0">
                          Dossier curato
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div ref={dossierTopRef} className="scroll-mt-24">
          {isLoading || !loadedInquiry ? (
            <div className="bento-card p-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-bibl)]" />
              <p className="font-serif-editorial text-2xl m-0">
                Apertura del racconto storico...
              </p>
            </div>
          ) : (
            <article
              data-testid="inquiry-dossier-article"
              className="bento-card p-5 sm:p-8 space-y-7 min-w-0"
            >
              <div className="flex flex-col md:flex-row gap-6 md:items-start border-b border-[var(--border-subtle)] pb-6">
                <div className="flex flex-col items-start gap-2 shrink-0">
                  <AuthorPortrait
                    name={loadedInquiry.protagonistName}
                    portraitUrl={loadedInquiry.portraitUrl}
                    wikiTitle={loadedInquiry.protagonistWikiTitle}
                    size="xl"
                  />
                  <span className="font-mono-meta text-[10px] text-[var(--text-faint)] max-w-[160px]">
                    {loadedInquiry.protagonistName}
                  </span>
                </div>

                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {isLiveWikipediaInquiry ? (
                        <span className="badge-bibl font-mono-meta text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
                          <Globe className="w-3.5 h-3.5" />
                          Live da Wikipedia
                        </span>
                      ) : (
                        <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
                          <Sparkles className="w-3.5 h-3.5" />
                          Dossier curato
                        </span>
                      )}

                      <span className="badge-hist font-mono-meta text-xs px-3 py-1 rounded-full flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5" />
                        {loadedInquiry.category}
                      </span>

                      <span className="font-mono-meta text-xs px-2.5 py-1 rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] flex items-center gap-1">
                        <History className="w-3.5 h-3.5" />
                        {loadedInquiry.periodLabel}
                      </span>

                      {EPOCHS.find((e) => e.id === loadedInquiry.epochId) && (
                        <span className="font-mono-meta text-xs px-2.5 py-1 rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)]">
                          {
                            EPOCHS.find((e) => e.id === loadedInquiry.epochId)
                              ?.shortName
                          }
                        </span>
                      )}
                    </div>

                    {/* Pulsante + Salva nella Raccolta (Login-gated + Cloud Sync) */}
                    {onSaveInquiry && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {isCurrentInquirySaved ? (
                          <>
                            <span
                              data-testid="inquiry-saved-badge"
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-mono-meta font-semibold inline-flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5 shrink-0" />
                              <span>Salvata nella Raccolta</span>
                            </span>
                            {onRemoveSavedInquiry && (
                              <button
                                type="button"
                                data-testid="remove-saved-inquiry-btn"
                                onClick={() =>
                                  onRemoveSavedInquiry(loadedInquiry.id)
                                }
                                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-mono-meta inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Rimuovi</span>
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            data-testid="save-inquiry-btn"
                            onClick={() => onSaveInquiry(loadedInquiry)}
                            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
                          >
                            {!isAuthenticated && (
                              <Lock
                                aria-label="Richiede accesso"
                                className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0"
                              />
                            )}
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>Salva nella Raccolta</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <h2
                    data-testid="inquiry-dossier-title"
                    className="quote-display text-[var(--text-main)] m-0"
                  >
                    {loadedInquiry.question}
                  </h2>

                  <div className="bento-subbox p-4 border-l-4 border-[var(--accent-gold)] space-y-1">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                      {isLiveWikipediaInquiry
                        ? 'Inquadramento in una frase:'
                        : 'Il Paradosso in una frase:'}
                    </span>
                    <p className="font-serif-editorial text-xl md:text-2xl text-[var(--text-main)] m-0">
                      {loadedInquiry.satiricalHook}
                    </p>
                  </div>
                </div>
              </div>

              <div ref={sectionsGridRef} className="scroll-mt-28 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div
                    onClick={() => void handleOpenInquiryDeepDive('causes')}
                    className={`bento-subbox p-5 sm:p-6 flex flex-col justify-between gap-3 cursor-pointer transition-all ${
                      activeDeepDiveId === 'causes'
                        ? 'border-2 border-[var(--accent-gold)] shadow-sm'
                        : 'border-2 border-[var(--accent-hist)]/40 hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        1. Perché è successo davvero?
                      </div>
                      <p className="text-sm md:text-base leading-relaxed text-[var(--text-main)] m-0">
                        {loadedInquiry.whyItHappened}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-end">
                      <button
                        type="button"
                        data-testid="inquiry-section-deep-dive-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleOpenInquiryDeepDive('causes');
                        }}
                        className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs text-[var(--text-main)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>
                          {activeDeepDiveId === 'causes'
                            ? 'In lettura'
                            : 'Approfondisci →'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div
                    onClick={() =>
                      void handleOpenInquiryDeepDive('repercussions')
                    }
                    className={`bento-subbox p-5 sm:p-6 flex flex-col justify-between gap-3 cursor-pointer transition-all ${
                      activeDeepDiveId === 'repercussions'
                        ? 'border-2 border-[var(--accent-gold)] shadow-sm'
                        : 'border-2 border-[var(--accent-gold)]/50 hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                        <TrendingUp className="w-4 h-4 shrink-0" />
                        2. Ripercussioni nel Presente
                      </div>
                      <p className="text-sm md:text-base leading-relaxed text-[var(--text-main)] m-0">
                        {loadedInquiry.presentRepercussions}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-end">
                      <button
                        type="button"
                        data-testid="inquiry-section-deep-dive-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleOpenInquiryDeepDive('repercussions');
                        }}
                        className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs text-[var(--text-main)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>
                          {activeDeepDiveId === 'repercussions'
                            ? 'In lettura'
                            : 'Approfondisci →'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-serif-editorial text-2xl md:text-3xl m-0 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[var(--accent-hist)]" />
                    3. Il Fatto in Tappe: Sezioni & Atti Chiave
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {loadedInquiry.steps.map((step) => {
                      const secId = `step-${step.stepNumber}`;
                      const isActive = activeDeepDiveId === secId;
                      return (
                        <div
                          key={step.stepNumber}
                          data-testid={`inquiry-step-card-${step.stepNumber}`}
                          onClick={() => void handleOpenInquiryDeepDive(secId)}
                          className={`bento-subbox p-5 space-y-3 flex flex-col justify-between cursor-pointer transition-all min-w-0 ${
                            isActive
                              ? 'border-2 border-[var(--accent-gold)] shadow-sm'
                              : 'hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="badge-hist font-mono-meta text-xs px-2.5 py-0.5 rounded-full font-semibold">
                                {step.chronology}
                              </span>
                              <Flame className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                            </div>

                            <h4 className="font-serif-editorial text-xl text-[var(--text-main)] m-0">
                              {step.phaseTitle}
                            </h4>

                            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                              {step.explanation}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                            <span className="font-mono-meta text-[10px] text-[var(--text-faint)]">
                              Approfondimento Wikipedia IT
                            </span>
                            <button
                              type="button"
                              data-testid="inquiry-section-deep-dive-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleOpenInquiryDeepDive(secId);
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs text-[var(--text-main)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>
                                {isActive ? 'In lettura' : 'Approfondisci →'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* La Morale della Storia — espandibile e approfondibile */}
                <div
                  data-testid="inquiry-moral-card"
                  onClick={() => void handleOpenInquiryDeepDive('moral')}
                  className={`bento-subbox p-5 space-y-3 cursor-pointer transition-all ${
                    activeDeepDiveId === 'moral'
                      ? 'border-2 border-[var(--accent-gold)] shadow-sm'
                      : 'border border-[var(--accent-gold)]/50 hover:border-[var(--accent-gold)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      La Morale della Storia
                    </div>

                    <button
                      type="button"
                      data-testid="inquiry-moral-deep-dive-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleOpenInquiryDeepDive('moral');
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs text-[var(--text-main)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {activeDeepDiveId === 'moral'
                          ? 'In lettura'
                          : 'Approfondisci →'}
                      </span>
                    </button>
                  </div>
                  <p className="font-serif-editorial text-xl text-[var(--text-main)] m-0">
                    {loadedInquiry.philosophicalTakeaway}
                  </p>
                </div>

                {/* PANNELLO DI LETTURA APPROFONDITA CON AUTO-SCROLL FLUIDO */}
                {activeDeepDiveId &&
                  activeDeepDiveIndex >= 0 &&
                  readableSections[activeDeepDiveIndex] && (
                    <div
                      ref={readerPanelRef}
                      data-testid="inquiry-reader-panel"
                      className="scroll-mt-28 rounded-2xl p-5 sm:p-6 bg-[var(--bg-surface)] border-2 border-[var(--accent-gold)] shadow-lg space-y-4 min-w-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <span className="badge-gold font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full font-semibold inline-block">
                            Approfondimento ·{' '}
                            {readableSections[activeDeepDiveIndex].badge}
                          </span>
                          <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-snug">
                            {readableSections[activeDeepDiveIndex].title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            data-testid="inquiry-back-to-sections-btn"
                            onClick={() =>
                              sectionsGridRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              })
                            }
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-mono-meta text-[11px] text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                            <span>Torna alle sezioni</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveDeepDiveId(null)}
                            aria-label="Chiudi approfondimento sezione"
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {deepDiveLoading ? (
                        <div className="py-6 flex items-center justify-center gap-2.5 font-mono-meta text-xs text-[var(--accent-gold)]">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            Caricamento approfondimento completo da Wikipedia
                            IT...
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[var(--text-main)]">
                          {(
                            deepDiveContent?.paragraphs || [
                              readableSections[activeDeepDiveIndex].fullText ||
                                readableSections[activeDeepDiveIndex].preview,
                            ]
                          ).map((para, pIdx) => (
                            <p key={pIdx} className="m-0">
                              {para}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={activeDeepDiveIndex <= 0}
                            onClick={() =>
                              void handleOpenInquiryDeepDive(
                                readableSections[activeDeepDiveIndex - 1].id
                              )
                            }
                            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                            <span>Sezione precedente</span>
                          </button>

                          <button
                            type="button"
                            disabled={
                              activeDeepDiveIndex >=
                              readableSections.length - 1
                            }
                            onClick={() =>
                              void handleOpenInquiryDeepDive(
                                readableSections[activeDeepDiveIndex + 1].id
                              )
                            }
                            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <span>Sezione successiva</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <a
                          href={
                            deepDiveContent?.wikiUrl ||
                            readableSections[activeDeepDiveIndex].wikiUrl ||
                            loadedInquiry.sourceUrl ||
                            `https://it.wikipedia.org/wiki/${loadedInquiry.protagonistWikiTitle}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-mono-meta text-[var(--text-main)] inline-flex items-center gap-1.5"
                        >
                          <span>Sezione originale su Wikipedia</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                        </a>
                      </div>
                    </div>
                  )}
              </div>

              {/* Ponte diretto dal dossier Big Bang verso Atlante -> Ere della Vita */}
              {loadedInquiry.id === 'big-bang-polvere-di-stelle' &&
                onOpenLifeEras && (
                  <div className="bento-subbox p-4 sm:p-5 border-2 border-[var(--accent-gold)]/70 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                        <Dna className="w-4 h-4 shrink-0" />
                        Continua il viaggio evolutivo
                      </span>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] m-0">
                        Segui tutte le 6 tappe dal Big Bang ai trilobiti, ai
                        dinosauri fino a <em>Homo sapiens</em> nella timeline
                        interattiva.
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="inquiry-bridge-life-eras"
                      onClick={onOpenLifeEras}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <Dna className="w-4 h-4 text-[var(--accent-gold)]" />
                      <span>Apri Ere della Vita →</span>
                    </button>
                  </div>
                )}

              {loadedInquiry.relatedAuthorIds.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                  <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5" />
                    Filosofi, Autori e Protagonisti Collegati:
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {loadedInquiry.relatedAuthorIds.map((aId) => {
                      const auth = AUTHOR_SEEDS.find((a) => a.id === aId);
                      if (!auth) return null;
                      return (
                        <button
                          key={auth.id}
                          type="button"
                          onClick={() => onOpenAuthor(auth.id)}
                          className="bento-subbox p-3 flex items-center gap-3 hover:border-[var(--border-strong)] cursor-pointer transition-all text-left"
                        >
                          <AuthorPortrait
                            name={auth.name}
                            wikiTitle={auth.wikiTitle}
                            size="sm"
                          />
                          <div>
                            <div className="font-semibold text-sm text-[var(--text-main)] flex items-center gap-1">
                              {auth.name}
                              <UserRoundSearch className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                            </div>
                            <div className="font-mono-meta text-[11px] text-[var(--text-muted)]">
                              {auth.yearBadge} · Apri nell’Atlante
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: ATTUALITÀ & SCENARI (DA public/data/live-investigations.json)
      ===================================================================== */}
      {activeSubTab === 'live' && (
        <div className="space-y-6 min-w-0">
          {loadingLive ? (
            <div className="bento-card p-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-gold)]" />
              <p className="font-serif-editorial text-2xl m-0">
                Caricamento dossier di attualità...
              </p>
            </div>
          ) : liveError || !livePayload ? (
            <div className="bento-card p-8 text-center space-y-2">
              <p className="font-serif-editorial text-2xl m-0">
                {liveError || 'Nessun dossier disponibile al momento.'}
              </p>
            </div>
          ) : (
            <>
              {/* Meta bar: Ultimo aggiornamento + micro-badge Trasparenza */}
              <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-meta">
                  <span className="badge-gold px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Analisi automatizzata da fonti aperte
                  </span>
                  <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                    Ultimo aggiornamento: {formatDateIt(livePayload.updatedAt)}
                  </span>
                </div>
                <span className="font-mono-meta text-xs text-[var(--text-faint)]">
                  {livePayload.items.length} dossier attivi
                </span>
              </div>

              {/* Griglia card selezione Attualità */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {livePayload.items.map((item) => {
                  const active = selectedLiveItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedLiveId(item.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex gap-3.5 items-start min-w-0 ${
                        active
                          ? 'bg-[var(--bg-inset)] border-2 border-[var(--accent-gold)] shadow-sm'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-subtle)] shrink-0">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="badge-hist font-mono-meta text-[10px] px-2 py-0.5 rounded-full font-semibold">
                            {item.category}
                          </span>
                          <span className="font-mono-meta text-[10px] text-[var(--text-faint)]">
                            {formatDateIt(item.publishedAt)}
                          </span>
                        </div>
                        <h3 className="font-serif-editorial text-xl leading-snug text-[var(--text-main)] m-0">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] m-0 line-clamp-2">
                          {item.summary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dossier Attualità selezionato */}
              {selectedLiveItem && (
                <article className="bento-card p-5 sm:p-8 space-y-6 min-w-0">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border-b border-[var(--border-subtle)] pb-6">
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                        <img
                          src={selectedLiveItem.imageUrl}
                          alt={selectedLiveItem.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="block font-mono-meta text-[10px] text-[var(--text-faint)]">
                        Foto: {selectedLiveItem.imageCredit}
                      </span>
                    </div>

                    <div className="lg:col-span-8 space-y-3 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full font-semibold">
                          {selectedLiveItem.category}
                        </span>
                        <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                          {formatDateIt(selectedLiveItem.publishedAt)}
                        </span>
                      </div>
                      <h2 className="quote-display text-[var(--text-main)] m-0">
                        {selectedLiveItem.title}
                      </h2>
                      <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed m-0">
                        {selectedLiveItem.summary}
                      </p>
                    </div>
                  </div>

                  {/* Fatti accertati */}
                  <section className="bento-subbox p-5 space-y-3 border-l-4 border-[var(--accent-bibl)]">
                    <h3 className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold flex items-center gap-2 m-0">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Fatti accertati</span>
                    </h3>
                    <ul className="space-y-2 m-0 pl-5 text-sm text-[var(--text-main)] leading-relaxed">
                      {selectedLiveItem.confirmedFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                  </section>

                  {/* Ipotesi & Scenari a confronto */}
                  <section className="space-y-3">
                    <h3 className="font-serif-editorial text-2xl sm:text-3xl m-0 flex items-center gap-2">
                      <Scale className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />
                      <span>Ipotesi & Scenari a confronto</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {selectedLiveItem.hypotheses.map((hyp, idx) => (
                        <div
                          key={idx}
                          className="bento-subbox p-4 sm:p-5 space-y-2.5 flex flex-col justify-between bg-[var(--bg-surface)]"
                        >
                          <div className="space-y-2">
                            <span className="badge-hist font-mono-meta text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block font-semibold">
                              {hyp.stance}
                            </span>
                            <h4 className="font-serif-editorial text-xl text-[var(--text-main)] m-0 leading-snug">
                              {hyp.label}
                            </h4>
                            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed m-0">
                              {hyp.explanation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Fonti originali */}
                  <section className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                    <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                      Fonti originali consultate:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedLiveItem.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-mono-meta text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>{src.name}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                        </a>
                      ))}
                    </div>
                  </section>
                </article>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

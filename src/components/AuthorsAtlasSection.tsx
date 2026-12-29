import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Dna,
  ExternalLink,
  FolderOpen,
  GitBranch,
  Globe2,
  GraduationCap,
  Landmark,
  Layers,
  Loader2,
  Lock,
  Orbit,
  Plus,
  ScrollText,
  Search,
  SlidersHorizontal,
  Sparkles,
  Stars,
  Trash2,
  UserRoundSearch,
  X,
  Zap,
} from 'lucide-react';
import {
  AUTHOR_SEEDS,
  AuthorSeed,
  EPOCHS,
  SUBFOLDER_MOVEMENTS,
  WIKI_DISCOVERY_CATEGORIES,
  WikiDiscoveryCategory,
} from '../data/seeds';
import { IDEOLOGIES_CATALOG, IdeologyItem } from '../data/ideologies';
import { filterAuthorSeeds } from '../core/quoteEngine';
import {
  getDefaultSubfolderForEpoch,
  getEntityKindLabel,
} from '../core/studySteps';
import {
  discoverAuthorsFromWikiCategory,
  fetchAuthorFullDossier,
  fetchWikipediaSectionFullText,
  fetchWikipediaSections,
  fetchWikipediaSummary,
  searchAndCreateAuthorFromWiki,
} from '../services/liveWikiApi';
import {
  AuthorProfession,
  AuthorProfile,
  EpochId,
  Quote,
  UserQuoteRecord,
} from '../core/types';
import { AuthorPortrait } from './AuthorPortrait';
import { QuoteBentoSheet } from './QuoteBentoSheet';
import { ZodiacOriginsSection } from './ZodiacOriginsSection';
import { LifeOriginsTimeline } from './LifeOriginsTimeline';

export type AtlasSubView =
  | 'solar'
  | 'subfolder'
  | 'ideologies'
  | 'zodiac'
  | 'life_eras';

interface AuthorsAtlasSectionProps {
  authorSeeds: AuthorSeed[];
  extraAuthorSeeds: AuthorSeed[];
  isAuthenticated: boolean;
  records: Record<string, UserQuoteRecord>;
  studiedAuthors: Record<string, boolean>;
  selectedAuthorId: string | null;
  requestedSubView?: AtlasSubView | null;
  onConsumeSubViewRequest?: () => void;
  onSelectAuthor: (id: string | null) => void;
  onToggleAuthorStudied: (id: string) => void;
  onAddAuthorSeed: (seed: AuthorSeed) => void;
  onSaveToHistory: (entry: AuthorSeed) => boolean;
  onRemoveFromHistory: (idOrWikiTitle: string) => void;
  onRegisterDiscoveredQuote: (quote: Quote) => void;
  onToggleFavorite: (quoteId: string) => void;
  onSaveNote: (quoteId: string, note: string) => void;
  onTriggerWarp?: () => void;
}

const PROFESSIONS: AuthorProfession[] = [
  'Filosofo',
  'Scrittore e Poeta',
  'Drammaturgo e Tragediografo',
  'Pittore, Artista e Genio Universale',
  'Storico, Politico e Statista',
  'Scienziato e Pensatore',
];

interface SmallPlanetNode {
  id: string;
  shortTitle: string;
  yearsLabel: string;
  epochId: EpochId | 'ideologies';
  wikiTitleForImage: string;
  ringIndex: 1 | 2 | 3;
  baseAngle: number;
  speed: number;
  ringColor: string;
  isIdeologyFolder?: boolean;
}

const SOLAR_PLANET_NODES: SmallPlanetNode[] = [
  // ANELLO 1 (INTERNO — 4 pianeti equidistanti a 90°)
  {
    id: 'big-bang-mito-logos',
    shortTitle: 'Big Bang & Mito',
    yearsLabel: '13,8 mld – 750 a.C.',
    epochId: 'origini_cosmo',
    wikiTitleForImage: 'Omero',
    ringIndex: 1,
    baseAngle: 0.35,
    speed: 0.065,
    ringColor: '#f59e0b',
  },
  {
    id: 'presocratici-scuola-ionica',
    shortTitle: 'Presocratici',
    yearsLabel: '600 – 470 a.C.',
    epochId: 'antichita',
    wikiTitleForImage: 'Eraclito',
    ringIndex: 1,
    baseAngle: 1.92,
    speed: 0.065,
    ringColor: '#e07652',
  },
  {
    id: 'atene-classica-tragedia',
    shortTitle: 'Atene & Tragedia',
    yearsLabel: '496 – 322 a.C.',
    epochId: 'antichita',
    wikiTitleForImage: 'Socrate',
    ringIndex: 1,
    baseAngle: 3.49,
    speed: 0.065,
    ringColor: '#e07652',
  },
  {
    id: 'cinismo-stoicismo-roma',
    shortTitle: 'Stoicismo',
    yearsLabel: '400 a.C. – 180 AD',
    epochId: 'antichita',
    wikiTitleForImage: 'Marco_Aurelio',
    ringIndex: 1,
    baseAngle: 5.06,
    speed: 0.065,
    ringColor: '#d4a959',
  },

  // ANELLO 2 (MEDIO — 6 pianeti equidistanti a 60°)
  {
    id: 'tardo-antico-patristica',
    shortTitle: 'Tramonto di Roma',
    yearsLabel: '350 – 525 AD',
    epochId: 'tardo_antico_medioevo',
    wikiTitleForImage: 'Agostino_d%27Ippona',
    ringIndex: 2,
    baseAngle: 0.25,
    speed: -0.045,
    ringColor: '#10b981',
  },
  {
    id: 'amor-cortese-stilnovo',
    shortTitle: 'Dante & Stil Novo',
    yearsLabel: '1150 – 1321 AD',
    epochId: 'tardo_antico_medioevo',
    wikiTitleForImage: 'Dante_Alighieri',
    ringIndex: 2,
    baseAngle: 1.3,
    speed: -0.045,
    ringColor: '#10b981',
  },
  {
    id: 'umanesimo-rinascimento',
    shortTitle: 'Rinascimento',
    yearsLabel: '1452 – 1564 AD',
    epochId: 'moderna',
    wikiTitleForImage: 'Leonardo_da_Vinci',
    ringIndex: 2,
    baseAngle: 2.35,
    speed: -0.045,
    ringColor: '#38bdf8',
  },
  {
    id: 'rivoluzione-scientifica-razionalismo',
    shortTitle: 'Cosmo ’600',
    yearsLabel: '1564 – 1677 AD',
    epochId: 'moderna',
    wikiTitleForImage: 'Baruch_Spinoza',
    ringIndex: 2,
    baseAngle: 3.4,
    speed: -0.045,
    ringColor: '#38bdf8',
  },
  {
    id: 'illuminismo-criticismo',
    shortTitle: 'Illuminismo',
    yearsLabel: '1715 – 1804 AD',
    epochId: 'illuminismo_ottocento',
    wikiTitleForImage: 'Immanuel_Kant',
    ringIndex: 2,
    baseAngle: 4.45,
    speed: -0.045,
    ringColor: '#facc15',
  },
  {
    id: 'romanticismo-pessimismo-esistenza',
    shortTitle: 'Pessimismo ’800',
    yearsLabel: '1798 – 1881 AD',
    epochId: 'illuminismo_ottocento',
    wikiTitleForImage: 'Arthur_Schopenhauer',
    ringIndex: 2,
    baseAngle: 5.5,
    speed: -0.045,
    ringColor: '#facc15',
  },

  // ANELLO 3 (ESTERNO — 6 pianeti equidistanti a 60°, Ideologie separata)
  {
    id: 'realismo-naturalismo-verismo',
    shortTitle: 'Verismo & Marx',
    yearsLabel: '1848 – 1889 AD',
    epochId: 'illuminismo_ottocento',
    wikiTitleForImage: 'Giovanni_Verga',
    ringIndex: 3,
    baseAngle: 0.0,
    speed: 0.032,
    ringColor: '#f97316',
  },
  {
    id: 'nietzsche-martello-filosofia',
    shortTitle: 'Nietzsche',
    yearsLabel: '1844 – 1900 AD',
    epochId: 'illuminismo_ottocento',
    wikiTitleForImage: 'Friedrich_Nietzsche',
    ringIndex: 3,
    baseAngle: 1.047,
    speed: 0.032,
    ringColor: '#f43f5e',
  },
  {
    id: 'decadentismo-pascoli-dannunzio',
    shortTitle: 'Pascoli & D’Annunzio',
    yearsLabel: '1889 – 1921 AD',
    epochId: 'contemporanea',
    wikiTitleForImage: 'Giovanni_Pascoli',
    ringIndex: 3,
    baseAngle: 2.094,
    speed: 0.032,
    ringColor: '#a855f7',
  },
  {
    id: 'avanguardie-crisi-io-ermetismo',
    shortTitle: 'Svevo & Pirandello',
    yearsLabel: '1900 – 1942 AD',
    epochId: 'contemporanea',
    wikiTitleForImage: 'Luigi_Pirandello',
    ringIndex: 3,
    baseAngle: 3.141,
    speed: 0.032,
    ringColor: '#a855f7',
  },
  {
    id: 'novecento-totalitarismi-testimoni',
    shortTitle: 'Testimoni ’900',
    yearsLabel: '1900 – 1987 AD',
    epochId: 'contemporanea',
    wikiTitleForImage: 'Primo_Levi',
    ringIndex: 3,
    baseAngle: 4.188,
    speed: 0.032,
    ringColor: '#ec4899',
  },
  {
    id: 'novecento-satira-potere-repubblica',
    shortTitle: 'Potere & ’900',
    yearsLabel: '1945 – 2000 AD',
    epochId: 'contemporanea',
    wikiTitleForImage: 'Pier_Paolo_Pasolini',
    ringIndex: 3,
    baseAngle: 5.236,
    speed: 0.032,
    ringColor: '#ec4899',
  },
];

export const AuthorsAtlasSection: React.FC<AuthorsAtlasSectionProps> = ({
  authorSeeds,
  extraAuthorSeeds,
  isAuthenticated,
  records,
  studiedAuthors,
  selectedAuthorId,
  requestedSubView,
  onConsumeSubViewRequest,
  onSelectAuthor,
  onToggleAuthorStudied,
  onAddAuthorSeed,
  onSaveToHistory,
  onRemoveFromHistory,
  onRegisterDiscoveredQuote,
  onToggleFavorite,
  onSaveNote,
  onTriggerWarp,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [wikiSearchInput, setWikiSearchInput] = useState('');
  const [isSearchingWiki, setIsSearchingWiki] = useState(false);

  const [discoveringCategoryId, setDiscoveringCategoryId] = useState<
    string | null
  >(null);
  const [discoveryFeedback, setDiscoveryFeedback] = useState<string>('');

  const [selectedNationality, setSelectedNationality] = useState<string>('all');
  const [selectedProfession, setSelectedProfession] = useState<
    AuthorProfession | 'all'
  >('all');
  const [selectedEpoch, setSelectedEpoch] = useState<EpochId | 'all'>('all');
  const [selectedSubfolder, setSelectedSubfolder] = useState<string>('all');
  const [onlyStudied, setOnlyStudied] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);

  // Su mobile (< 768px) parte in Vista Timeline / Card per Era pulita; su desktop in Vista Orbite
  const [atlasDisplayMode, setAtlasDisplayMode] = useState<
    'timeline' | 'orbits'
  >(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? 'timeline'
      : 'orbits'
  );

  const [openedView, setOpenedView] = useState<AtlasSubView>('solar');

  useEffect(() => {
    if (!requestedSubView) return;
    onSelectAuthor(null);
    setOpenedView(requestedSubView);
    onConsumeSubViewRequest?.();
  }, [requestedSubView, onConsumeSubViewRequest, onSelectAuthor]);

  // Coordinate del pianeta cliccato per far muovere ed entrare fisicamente l'interfaccia dentro quel pianeta!
  const [planetZoomTarget, setPlanetZoomTarget] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const [warpAnim, setWarpAnim] = useState<{
    direction: 'in' | 'out';
    label: string;
  } | null>(null);

  const [orbitTime, setOrbitTime] = useState<number>(0);
  const isHoveringPlanetRef = useRef<boolean>(false);
  const swipeLockRef = useRef<boolean>(false);

  useEffect(() => {
    if (
      openedView !== 'solar' ||
      atlasDisplayMode !== 'orbits' ||
      selectedAuthorId ||
      planetZoomTarget
    ) {
      return;
    }
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;
    let last = performance.now();

    const animateOrbit = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dt = (now - last) * 0.001;
      last = now;
      if (!isHoveringPlanetRef.current) {
        setOrbitTime((prev) => prev + dt);
      }
      rafId = requestAnimationFrame(animateOrbit);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(animateOrbit);
      }
    };

    if (!document.hidden) {
      rafId = requestAnimationFrame(animateOrbit);
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [openedView, atlasDisplayMode, selectedAuthorId, planetZoomTarget]);

  const [selectedIdeology, setSelectedIdeology] =
    useState<IdeologyItem | null>(null);
  const [ideologyDeepDive, setIdeologyDeepDive] = useState<{
    extract: string;
    sections: { title: string; content: string }[];
  } | null>(null);
  const [loadingIdeologyApi, setLoadingIdeologyApi] = useState(false);

  const [loadingDossier, setLoadingDossier] = useState(false);
  const [loadedProfile, setLoadedProfile] = useState<AuthorProfile | null>(
    null
  );
  const [loadedQuotes, setLoadedQuotes] = useState<Quote[]>([]);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  // Voce cercata su Wikipedia visualizzata temporaneamente (salvata solo su click "+ Aggiungi alla Storia")
  const [ephemeralSeed, setEphemeralSeed] = useState<AuthorSeed | null>(null);
  const [chosenHistoryEpoch, setChosenHistoryEpoch] =
    useState<EpochId>('contemporanea');
  const [expandedStepIdx, setExpandedStepIdx] = useState<number | null>(null);
  const [expandedStepLoading, setExpandedStepLoading] = useState(false);
  const [expandedStepData, setExpandedStepData] = useState<{
    paragraphs: string[];
    wikiUrl: string;
  } | null>(null);

  const nationalities = useMemo(() => {
    const set = new Set<string>(authorSeeds.map((a) => a.nationality));
    return Array.from(set);
  }, [authorSeeds]);

  const filteredSeeds = useMemo(() => {
    return filterAuthorSeeds(
      authorSeeds,
      {
        query: searchQuery,
        nationality: selectedNationality,
        profession: selectedProfession,
        epochId: selectedEpoch,
        subfolderId: selectedSubfolder,
        onlyStudied,
      },
      studiedAuthors
    );
  }, [
    authorSeeds,
    searchQuery,
    selectedNationality,
    selectedProfession,
    selectedEpoch,
    selectedSubfolder,
    onlyStudied,
    studiedAuthors,
  ]);

  const fireWarpTransition = useCallback(
    (direction: 'in' | 'out', label: string, callback: () => void) => {
      onTriggerWarp?.();
      setWarpAnim({ direction, label });
      setTimeout(() => {
        callback();
      }, 280);
      setTimeout(() => {
        setWarpAnim(null);
        setPlanetZoomTarget(null);
      }, 560);
    },
    [onTriggerWarp]
  );

  // ===========================================================================
  // ROUTING PER OGNI PIANETA E AUTORE + FRECCIA INDIETRO DEL BROWSER & TOUCHPAD
  // ===========================================================================
  const navigateToSolarRoot = useCallback(
    (pushRoute = true) => {
      if (pushRoute) {
        window.history.pushState(
          { cosmicRoute: 'solar' },
          '',
          '#/sistema-solare'
        );
      }
      fireWarpTransition('out', 'Sistema Solare del Pensiero', () => {
        onSelectAuthor(null);
        setSelectedSubfolder('all');
        setSelectedIdeology(null);
        setOpenedView('solar');
      });
    },
    [fireWarpTransition, onSelectAuthor]
  );

  const navigateToPlanetRoute = useCallback(
    (
      planetId: string,
      label: string,
      coords?: { x: number; y: number },
      pushRoute = true
    ) => {
      if (coords) {
        setPlanetZoomTarget(coords);
      }
      if (pushRoute) {
        window.history.pushState(
          { cosmicRoute: 'planet', planetId },
          '',
          `#/pianeta/${planetId}`
        );
      }
      fireWarpTransition('in', label, () => {
        onSelectAuthor(null);
        if (planetId === 'ideologies') {
          setOpenedView('ideologies');
        } else {
          setSelectedSubfolder(planetId);
          setOpenedView('subfolder');
        }
      });
    },
    [fireWarpTransition, onSelectAuthor]
  );

  const navigateToAuthorRoute = useCallback(
    (authorId: string, authorName: string, pushRoute = true) => {
      if (pushRoute) {
        window.history.pushState(
          { cosmicRoute: 'author', authorId },
          '',
          `#/pianeta/autore/${authorId}`
        );
      }
      fireWarpTransition('in', authorName, () => {
        onSelectAuthor(authorId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },
    [fireWarpTransition, onSelectAuthor]
  );

  // Sincronizzazione con il pulsante Indietro/Avanti del browser (popstate)
  useEffect(() => {
    const applyHashRoute = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/pianeta/autore/')) {
        const aId = hash.replace('#/pianeta/autore/', '').trim();
        if (aId) {
          onSelectAuthor(aId);
          return;
        }
      }
      if (hash.startsWith('#/pianeta/')) {
        const pId = hash.replace('#/pianeta/', '').trim();
        onSelectAuthor(null);
        if (pId === 'ideologies') {
          setOpenedView('ideologies');
        } else if (pId) {
          setSelectedSubfolder(pId);
          setOpenedView('subfolder');
        }
        return;
      }
      // Default: torna al Sistema Solare
      onSelectAuthor(null);
      setSelectedSubfolder('all');
      setOpenedView('solar');
    };

    window.addEventListener('popstate', applyHashRoute);
    return () => window.removeEventListener('popstate', applyHashRoute);
  }, [onSelectAuthor]);

  // Supporto gesture di scorrimento orizzontale sul Touchpad (2 dita verso sinistra) per tornare indietro
  const handleTouchpadBackGesture = (e: React.WheelEvent) => {
    if (openedView === 'solar' && !selectedAuthorId) return;
    if (swipeLockRef.current) return;

    if (e.deltaX < -48 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5) {
      swipeLockRef.current = true;
      setTimeout(() => {
        swipeLockRef.current = false;
      }, 700);

      if (window.location.hash.startsWith('#/pianeta')) {
        window.history.back();
      } else {
        navigateToSolarRoot(true);
      }
    }
  };

  const activeSeed = useMemo(() => {
    if (!selectedAuthorId) return null;
    const found = authorSeeds.find((a) => a.id === selectedAuthorId);
    if (found) return found;
    if (ephemeralSeed && ephemeralSeed.id === selectedAuthorId) {
      return ephemeralSeed;
    }
    return null;
  }, [authorSeeds, selectedAuthorId, ephemeralSeed]);

  const builtInAuthorIdSet = useMemo(
    () => new Set(AUTHOR_SEEDS.map((a) => a.id)),
    []
  );

  useEffect(() => {
    if (!activeSeed) {
      setLoadedProfile(null);
      setLoadedQuotes([]);
      setExpandedStepIdx(null);
      setExpandedStepData(null);
      return;
    }

    let cancelled = false;
    setLoadingDossier(true);
    setActiveChapterIdx(0);
    setExpandedStepIdx(null);
    setExpandedStepData(null);
    setChosenHistoryEpoch(activeSeed.epochId);

    fetchAuthorFullDossier(activeSeed)
      .then((res) => {
        if (!cancelled) {
          setLoadedProfile(res.profile);
          setLoadedQuotes(res.quotes);
          res.quotes.forEach((q) => onRegisterDiscoveredQuote(q));
          setLoadingDossier(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDossier(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSeed, onRegisterDiscoveredQuote]);

  const stepReaderRef = useRef<HTMLDivElement | null>(null);
  const stepsSectionRef = useRef<HTMLElement | null>(null);

  const scrollToStepReader = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        stepReaderRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    });
  }, []);

  useEffect(() => {
    if (expandedStepIdx !== null) {
      scrollToStepReader();
    }
  }, [expandedStepIdx, scrollToStepReader]);

  const handleOpenStepDeepDive = useCallback(
    async (idx: number) => {
      if (!loadedProfile || !activeSeed) return;
      const chap = loadedProfile.studyChapters[idx];
      if (!chap) return;

      setActiveChapterIdx(idx);
      setExpandedStepIdx(idx);
      setExpandedStepLoading(true);
      scrollToStepReader();

      const result = await fetchWikipediaSectionFullText(
        chap.wikiTitle || activeSeed.wikiTitle,
        chap.wikiSectionTitle,
        chap.fullContent || chap.content
      );
      setExpandedStepData(result);
      setExpandedStepLoading(false);
    },
    [loadedProfile, activeSeed, scrollToStepReader]
  );

  useEffect(() => {
    if (!selectedIdeology) {
      setIdeologyDeepDive(null);
      return;
    }
    let cancelled = false;
    setLoadingIdeologyApi(true);

    Promise.all([
      fetchWikipediaSummary(selectedIdeology.wikiTitle),
      fetchWikipediaSections(selectedIdeology.wikiTitle),
    ])
      .then(([sum, secs]) => {
        if (!cancelled) {
          setIdeologyDeepDive({
            extract: sum.extract,
            sections: secs.slice(0, 4),
          });
          setLoadingIdeologyApi(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingIdeologyApi(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedIdeology]);

  const runWikiSearch = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    setIsSearchingWiki(true);
    const foundSeed = await searchAndCreateAuthorFromWiki(q);
    setIsSearchingWiki(false);
    if (foundSeed) {
      // Non aggiunge automaticamente alla linea del tempo: apre in anteprima di studio
      // e lascia all'utente il pulsante esplicito "+ Aggiungi alla Storia" (login-gated).
      setEphemeralSeed(foundSeed);
      setWikiSearchInput('');
      navigateToAuthorRoute(foundSeed.id, foundSeed.name);
    }
  };

  const handleSearchWikiAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    await runWikiSearch(wikiSearchInput);
  };

  const handleDiscoverCategory = async (cat: WikiDiscoveryCategory) => {
    setDiscoveringCategoryId(cat.id);
    setDiscoveryFeedback('');
    const discoveredList = await discoverAuthorsFromWikiCategory(cat);
    setDiscoveringCategoryId(null);

    if (discoveredList.length > 0) {
      discoveredList.forEach((seed) => onAddAuthorSeed(seed));
      setDiscoveryFeedback(`Nuovi pensatori aggiunti in "${cat.label}"!`);
      navigateToPlanetRoute(cat.defaultSubfolderId, cat.label);
    }
  };

  const renderWarpBeamOverlay = () => {
    if (!warpAnim) return null;
    return (
      <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
        <div
          className={`w-[88vw] h-[88vw] max-w-[860px] max-h-[860px] rounded-full border-4 border-[var(--accent-gold)] flex items-center justify-center ${
            warpAnim.direction === 'in' ? 'warp-tunnel-in' : 'warp-tunnel-out'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(212,169,89,0.42) 0%, rgba(168,71,38,0.2) 45%, transparent 72%)',
            boxShadow: '0 0 120px 40px rgba(212, 169, 89, 0.35)',
          }}
        >
          <div className="px-6 py-3 rounded-full bg-[var(--bg-surface)]/95 border border-[var(--accent-gold)] font-serif-editorial text-2xl md:text-3xl text-[var(--text-main)] shadow-2xl">
            {warpAnim.label}
          </div>
        </div>
      </div>
    );
  };

  // Tasto pulito, minimale ed elegante per tornare indietro
  const renderCleanBackButton = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="group px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--accent-gold)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-2 cursor-pointer transition-all shadow-xs"
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-gold)] group-hover:-translate-x-1 transition-transform" />
      <span>{label}</span>
    </button>
  );

  // ===========================================================================
  // VISTA DETTAGLIO SINGOLO AUTORE O VOCE CERCATA SU WIKIPEDIA
  // ===========================================================================
  if (activeSeed) {
    const epoch = EPOCHS.find((e) => e.id === activeSeed.epochId);
    const subfolder = SUBFOLDER_MOVEMENTS.find(
      (s) => s.id === activeSeed.subfolderId
    );
    const isStudied = !!studiedAuthors[activeSeed.id];
    const isBuiltIn = builtInAuthorIdSet.has(activeSeed.id);
    const isSavedInHistory = extraAuthorSeeds.some(
      (s) =>
        s.id === activeSeed.id ||
        s.wikiTitle.toLowerCase() === activeSeed.wikiTitle.toLowerCase()
    );
    const entityKind =
      loadedProfile?.entityKind || activeSeed.entityKind || 'person';
    const isPerson = entityKind === 'person';
    const chronologicalEpochsList = EPOCHS.filter((e) => e.id !== 'biblico');

    const handleSaveCurrentToHistory = () => {
      if (!activeSeed) return;
      const targetEpochObj = chronologicalEpochsList.find(
        (e) => e.id === chosenHistoryEpoch
      );
      const entryToSave: AuthorSeed = {
        ...activeSeed,
        isUserAdded: true,
        epochId: chosenHistoryEpoch,
        subfolderId: getDefaultSubfolderForEpoch(chosenHistoryEpoch),
        portraitUrl: loadedProfile?.portraitUrl || activeSeed.portraitUrl,
        sourceUrl:
          loadedProfile?.sourceUrl ||
          activeSeed.sourceUrl ||
          `https://it.wikipedia.org/wiki/${activeSeed.wikiTitle}`,
        yearBadge:
          activeSeed.yearBadge || targetEpochObj?.shortName || 'Archivio',
        savedChapters: loadedProfile?.studyChapters || activeSeed.savedChapters,
      };
      const savedNow = onSaveToHistory(entryToSave);
      if (savedNow) {
        setEphemeralSeed(entryToSave);
      }
    };

    return (
      <div onWheel={handleTouchpadBackGesture} className="pt-3 sm:pt-4 space-y-8 min-w-0">
        {renderWarpBeamOverlay()}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {renderCleanBackButton(
              subfolder && isBuiltIn
                ? `Torna a ${subfolder.name.split(':')[0]}`
                : 'Torna all’Atlante',
              () => {
                if (subfolder && isBuiltIn) {
                  navigateToPlanetRoute(
                    subfolder.id,
                    subfolder.name.split(':')[0]
                  );
                } else {
                  setEphemeralSeed(null);
                  navigateToSolarRoot(true);
                }
              }
            )}

            <button
              type="button"
              onClick={() => {
                setEphemeralSeed(null);
                navigateToSolarRoot(true);
              }}
              className="px-3.5 py-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
            >
              <Orbit className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Sistema Solare
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Barra Salvataggio Stabile nel corso della Storia (Login-gated + Cloud Sync) */}
            {!isBuiltIn && (
              <div
                data-testid="add-to-history-bar"
                className="flex flex-wrap items-center gap-2 bg-[var(--bg-surface)] p-1.5 rounded-2xl border border-[var(--accent-gold)]/55 shadow-xs"
              >
                {!isSavedInHistory ? (
                  <>
                    <select
                      aria-label="Scegli Era storica per il salvataggio"
                      value={chosenHistoryEpoch}
                      onChange={(e) =>
                        setChosenHistoryEpoch(e.target.value as EpochId)
                      }
                      className="min-h-[38px] rounded-xl px-2.5 py-1.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base sm:text-xs font-mono-meta text-[var(--text-main)]"
                    >
                      {chronologicalEpochsList.map((ep) => (
                        <option key={ep.id} value={ep.id}>
                          {ep.shortName}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      data-testid="add-to-history-btn"
                      onClick={handleSaveCurrentToHistory}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      {!isAuthenticated && (
                        <Lock
                          aria-label="Richiede accesso"
                          className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0"
                        />
                      )}
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>Aggiungi alla Storia</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span
                      data-testid="in-history-badge"
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 font-mono-meta text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Nella tua Storia</span>
                    </span>

                    <button
                      type="button"
                      data-testid="remove-from-history-btn"
                      onClick={() => onRemoveFromHistory(activeSeed.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-red-700 dark:text-red-300 font-mono-meta text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Rimuovi dalla Storia</span>
                    </button>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleAuthorStudied(activeSeed.id)}
              className={`min-h-[40px] px-4 py-2 rounded-full border text-xs font-mono-meta uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${
                isStudied
                  ? 'badge-gold font-semibold'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isStudied ? 'Studiato' : 'Segna come Studiato'}
            </button>
          </div>
        </div>

        {loadingDossier || !loadedProfile ? (
          <div className="bento-card p-12 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-gold)]" />
            <p className="font-serif-editorial text-2xl m-0">
              Preparazione percorso di studio per {activeSeed.name}...
            </p>
          </div>
        ) : (
          <>
            <section className="bento-card p-5 sm:p-6 md:p-8 space-y-6 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-meta pb-3 border-b border-[var(--border-subtle)]">
                {epoch && (
                  <span className="badge-gold px-3 py-1 rounded-full">
                    {epoch.name} ({epoch.period})
                  </span>
                )}
                {isBuiltIn && subfolder && (
                  <span className="badge-hist px-3 py-1 rounded-full flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5" />
                    {subfolder.name}
                  </span>
                )}
                {isSavedInHistory && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 font-semibold">
                    Aggiunta da te
                  </span>
                )}
                <span className="badge-bibl px-3 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {loadedProfile.yearBadge}
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-6 md:items-center min-w-0">
                <div className="flex flex-col items-start gap-2 shrink-0">
                  <AuthorPortrait
                    name={loadedProfile.name}
                    portraitUrl={loadedProfile.portraitUrl}
                    wikiTitle={activeSeed.wikiTitle}
                    size="xl"
                  />
                  <span className="font-mono-meta text-[10px] text-[var(--text-faint)] max-w-[160px]">
                    {isPerson
                      ? loadedProfile.portraitCaption
                      : `Immagine · ${loadedProfile.name}`}
                  </span>
                </div>

                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-meta text-xs px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                      {isPerson
                        ? loadedProfile.profession
                        : getEntityKindLabel(entityKind)}
                    </span>

                    {isPerson && (
                      <span className="font-mono-meta text-xs px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-[var(--accent-bibl)]" />
                        {loadedProfile.nationality}
                      </span>
                    )}
                  </div>

                  <h1 className="hero-title m-0">{loadedProfile.name}</h1>

                  <div className="font-mono-meta text-xs text-[var(--text-muted)]">
                    {isPerson ? 'Coordinate storiche:' : 'Inquadramento:'}{' '}
                    <strong>{loadedProfile.lifeSpan}</strong>
                  </div>

                  <div className="bento-subbox p-4 border-l-4 border-[var(--accent-gold)] space-y-1">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                      {isPerson && isBuiltIn
                        ? 'Il Personaggio senza filtro:'
                        : 'Panoramica & Definizione:'}
                    </span>
                    <p className="text-sm md:text-base leading-relaxed text-[var(--text-main)] m-0">
                      {loadedProfile.satiricalHook}
                    </p>
                  </div>

                  {loadedProfile.simonNote && (
                    <div className="bento-subbox p-4 border-l-4 border-[var(--accent-hist)] space-y-1 bg-[var(--bg-surface)]">
                      <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold block">
                        Dagli Appunti di Simon:
                      </span>
                      <p className="text-sm md:text-base leading-relaxed text-[var(--text-main)] m-0">
                        {loadedProfile.simonNote}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Opera Simbolo (mostrata in evidenza per autori e personaggi) */}
              {(isPerson || isBuiltIn) && (
                <div
                  data-testid="author-signature-work"
                  className="bento-subbox p-5 border-2 border-[var(--accent-gold)]/70 bg-[var(--bg-surface)] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                      <Award className="w-4 h-4 shrink-0" />
                      Opera Simbolo
                    </span>
                    <span className="badge-gold font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full">
                      {loadedProfile.signatureWork.period}
                    </span>
                  </div>
                  <h2 className="font-serif-editorial text-2xl md:text-3xl text-[var(--text-main)] m-0 leading-snug">
                    {loadedProfile.signatureWork.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                    {loadedProfile.signatureWork.whyItMatters}
                  </p>
                </div>
              )}

              {(loadedProfile.connectedAuthorIds.length > 0 || isBuiltIn) && (
                <div className="bento-subbox p-5 space-y-3 border border-[var(--border-strong)]">
                  <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold">
                    <GitBranch className="w-4 h-4" />
                    Filo Logico & Collegamenti Diretti
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                    {loadedProfile.connectionNote}
                  </p>

                  {loadedProfile.connectedAuthorIds.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {loadedProfile.connectedAuthorIds.map((connId) => {
                        const connSeed = authorSeeds.find(
                          (a) => a.id === connId
                        );
                        if (!connSeed) return null;
                        return (
                          <button
                            key={connSeed.id}
                            type="button"
                            onClick={() =>
                              navigateToAuthorRoute(connSeed.id, connSeed.name)
                            }
                            className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center gap-2.5 cursor-pointer transition-all text-left"
                          >
                            <AuthorPortrait
                              name={connSeed.name}
                              portraitUrl={connSeed.portraitUrl}
                              wikiTitle={connSeed.wikiTitle}
                              size="sm"
                            />
                            <div>
                              <div className="text-xs font-semibold text-[var(--text-main)]">
                                {connSeed.name}
                              </div>
                              <div className="font-mono-meta text-[10px] text-[var(--accent-gold)]">
                                {connSeed.yearBadge} · Apri →
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {isBuiltIn && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                  <div className="bento-subbox p-5 space-y-2">
                    <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold">
                      <Landmark className="w-4 h-4" />
                      Il Contesto del Suo Tempo
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                      {loadedProfile.periodDefinition}
                    </p>
                  </div>

                  <div className="bento-subbox p-5 space-y-2">
                    <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                      <Sparkles className="w-4 h-4" />
                      {isPerson ? 'Sintesi Biografica' : 'Sintesi Enciclopedica'}
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                      {loadedProfile.biography}
                    </p>
                  </div>
                </div>
              )}

              {isPerson && loadedProfile.famousWorks.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold">
                    <BookOpen className="w-4 h-4" />
                    Opere Principali e Libri Chiave
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {loadedProfile.famousWorks.map((work) => (
                      <div
                        key={work.title}
                        className="bento-subbox p-4 space-y-1.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-serif-editorial text-xl text-[var(--text-main)] m-0">
                            {work.title}
                          </h4>
                          <span className="font-mono-meta text-[11px] text-[var(--accent-gold)] shrink-0">
                            {work.year}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--text-muted)] m-0">
                          {work.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* SEZIONE STUDIA IN TAPPE + APPROFONDIMENTO INTERATTIVO MULTI-PARAGRAFO */}
            <section
              ref={stepsSectionRef}
              data-testid="study-steps-section"
              className="scroll-mt-28 bento-card p-5 sm:p-6 md:p-8 space-y-6 border-2 border-[var(--border-strong)] min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="space-y-1 min-w-0">
                  <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-gold)] flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    Sezione Studia · Percorso per Tappe & Approfondimento
                  </span>
                  <h2
                    data-testid="study-steps-title"
                    className="font-serif-editorial text-2xl md:text-3xl m-0 text-[var(--text-main)]"
                  >
                    Studia {loadedProfile.name} in{' '}
                    {loadedProfile.studyChapters.length} tappe
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleAuthorStudied(activeSeed.id)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Award className="w-4 h-4" />
                  {isStudied
                    ? 'Studio Completato'
                    : 'Conferma Studio Completato'}
                </button>
              </div>

              <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {loadedProfile.studyChapters.map((chap, idx) => (
                  <button
                    key={chap.chapterNumber}
                    type="button"
                    onClick={() => void handleOpenStepDeepDive(idx)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl font-mono-meta text-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                      activeChapterIdx === idx
                        ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    <ScrollText className="w-3.5 h-3.5 shrink-0" />
                    {chap.chapterNumber}. {chap.title}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loadedProfile.studyChapters.map((chap, idx) => {
                  const isFocused = idx === activeChapterIdx;
                  const isExpanded = idx === expandedStepIdx;
                  return (
                    <article
                      key={chap.chapterNumber}
                      data-testid={`study-step-card-${chap.chapterNumber}`}
                      onClick={() => void handleOpenStepDeepDive(idx)}
                      className={`bento-subbox p-5 flex flex-col justify-between gap-3 transition-all cursor-pointer min-w-0 ${
                        isExpanded || isFocused
                          ? 'border-2 border-[var(--accent-gold)] shadow-sm'
                          : 'opacity-95 hover:opacity-100 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="space-y-2.5 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="badge-gold font-mono-meta text-xs px-2.5 py-0.5 rounded-full font-semibold">
                            Tappa {chap.chapterNumber}
                          </span>
                          <span className="font-mono-meta text-[11px] text-[var(--text-muted)]">
                            {loadedProfile.yearBadge}
                          </span>
                        </div>

                        <h3 className="font-serif-editorial text-xl text-[var(--text-main)] m-0">
                          {chap.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 whitespace-pre-line">
                          {chap.content}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                        <span className="font-mono-meta text-[10px] text-[var(--text-faint)]">
                          Sezione Wikipedia IT
                        </span>
                        <button
                          type="button"
                          data-testid="step-deep-dive-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleOpenStepDeepDive(idx);
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs text-[var(--text-main)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>
                            {isExpanded ? 'In lettura' : 'Approfondisci →'}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* PANNELLO DI LETTURA ESTESA PER LA TAPPA SELEZIONATA */}
              {expandedStepIdx !== null &&
                loadedProfile.studyChapters[expandedStepIdx] && (
                  <div
                    ref={stepReaderRef}
                    data-testid="step-reader-panel"
                    className="scroll-mt-28 rounded-2xl p-5 sm:p-6 bg-[var(--bg-surface)] border-2 border-[var(--accent-gold)] shadow-lg space-y-4 min-w-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <span className="badge-gold font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full font-semibold inline-block">
                          Approfondimento · Tappa{' '}
                          {
                            loadedProfile.studyChapters[expandedStepIdx]
                              .chapterNumber
                          }{' '}
                          di {loadedProfile.studyChapters.length}
                        </span>
                        <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-snug">
                          {loadedProfile.studyChapters[expandedStepIdx].title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          data-testid="back-to-steps-btn"
                          onClick={() =>
                            stepsSectionRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start',
                            })
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-mono-meta text-[11px] text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                          <span>Torna alle tappe</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedStepIdx(null)}
                          aria-label="Chiudi approfondimento tappa"
                          className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {expandedStepLoading ? (
                      <div className="py-6 flex items-center justify-center gap-2.5 font-mono-meta text-xs text-[var(--accent-gold)]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          Caricamento testo completo della sezione da Wikipedia
                          IT...
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[var(--text-main)]">
                        {(
                          expandedStepData?.paragraphs || [
                            loadedProfile.studyChapters[expandedStepIdx]
                              .fullContent ||
                              loadedProfile.studyChapters[expandedStepIdx]
                                .content,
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
                          disabled={expandedStepIdx === 0}
                          onClick={() =>
                            void handleOpenStepDeepDive(expandedStepIdx - 1)
                          }
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                          <span>Tappa precedente</span>
                        </button>

                        <button
                          type="button"
                          disabled={
                            expandedStepIdx >=
                            loadedProfile.studyChapters.length - 1
                          }
                          onClick={() =>
                            void handleOpenStepDeepDive(expandedStepIdx + 1)
                          }
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <span>Tappa successiva</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <a
                        href={
                          expandedStepData?.wikiUrl ||
                          loadedProfile.studyChapters[expandedStepIdx]
                            .wikiSectionUrl ||
                          loadedProfile.sourceUrl ||
                          `https://it.wikipedia.org/wiki/${activeSeed.wikiTitle}`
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
            </section>

            {loadedQuotes.length > 0 && (
              <section className="space-y-5">
                <h2 className="font-serif-editorial text-2xl md:text-3xl m-0">
                  Citazioni collegate a {loadedProfile.name}
                </h2>

                <div className="space-y-6">
                  {loadedQuotes.map((q) => (
                    <QuoteBentoSheet
                      key={q.id}
                      quote={q}
                      record={records[q.id]}
                      onToggleFavorite={onToggleFavorite}
                      onSaveNote={onSaveNote}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  // ===========================================================================
  // VISTA PRINCIPALE ATLANTE:
  // 1) Barra compatta in cima (Filtro Era + Switch Orbite | Timeline + Pillola Ideologie + Cerca/Filtri)
  // 2) Sistema Solare (desktop) o Timeline per Era (default < 768px) subito protagonista
  // ===========================================================================
  const chronologicalEpochs = EPOCHS.filter((e) => e.id !== 'biblico');
  const availableConstellations = SUBFOLDER_MOVEMENTS.filter(
    (sf) => selectedEpoch === 'all' || sf.epochId === selectedEpoch
  );
  const hasActiveTextOrAdvancedFilters =
    searchQuery.trim().length > 0 ||
    selectedProfession !== 'all' ||
    selectedNationality !== 'all' ||
    onlyStudied;

  const hoveredPlanetNode = hoveredPlanetId
    ? SOLAR_PLANET_NODES.find((n) => n.id === hoveredPlanetId) || null
    : null;
  const hoveredSubfolder = hoveredPlanetNode
    ? SUBFOLDER_MOVEMENTS.find((s) => s.id === hoveredPlanetNode.id) || null
    : null;

  return (
    <div onWheel={handleTouchpadBackGesture} className="space-y-6 min-w-0">
      {renderWarpBeamOverlay()}

      {/* 1. HEADER ATLANTE SU 2 LIVELLI PULITI (RIGA 1: TITOLO + 4 TAB | RIGA 2: ERA + ORBITE/TIMELINE + CERCA) */}
      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4 min-w-0">
        {/* RIGA 1: Titolo + i 4 tab (Pensatori, Ideologie, Zodiaco & Origini, Ere della Vita) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="font-mono-meta text-[11px] uppercase tracking-widest text-[var(--accent-hist)] block">
              Big Bang → 2000 AD · Costellazioni & Correnti
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl tracking-tight text-[var(--text-main)] m-0 leading-tight">
              Atlante del Pensiero
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Sezioni dell'Atlante"
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 min-w-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={openedView === 'solar' || openedView === 'subfolder'}
              onClick={() => {
                onSelectAuthor(null);
                setSelectedSubfolder('all');
                setOpenedView('solar');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                openedView === 'solar' || openedView === 'subfolder'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
              }`}
            >
              <Orbit className="w-3.5 h-3.5 shrink-0" />
              <span>Pensatori ({authorSeeds.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              data-tour="atlas-ideologies-btn"
              aria-selected={openedView === 'ideologies'}
              onClick={() => {
                onSelectAuthor(null);
                setOpenedView('ideologies');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                openedView === 'ideologies'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
              <span>Ideologie ({IDEOLOGIES_CATALOG.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              data-tour="atlas-zodiac-btn"
              aria-selected={openedView === 'zodiac'}
              onClick={() => {
                onSelectAuthor(null);
                setOpenedView('zodiac');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                openedView === 'zodiac'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
              }`}
            >
              <Stars className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
              <span>Zodiaco & Origini</span>
            </button>

            <button
              type="button"
              role="tab"
              data-tour="atlas-life-eras-btn"
              aria-selected={openedView === 'life_eras'}
              onClick={() => {
                onSelectAuthor(null);
                setOpenedView('life_eras');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                openedView === 'life_eras'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
              }`}
            >
              <Dna className="w-3.5 h-3.5 text-[var(--accent-hist)] shrink-0" />
              <span>Ere della Vita</span>
            </button>
          </div>
        </div>

        {/* RIGA 2: Controlli Pensatori (Selettore Era + Vista Orbite/Timeline + Cerca & Filtri, mai tagliato) */}
        {(openedView === 'solar' || openedView === 'subfolder') && (
          <div
            data-tour="atlas-controls"
            className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-[var(--border-subtle)]/70 min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <select
                aria-label="Filtra per Era Storica"
                value={selectedEpoch}
                onChange={(e) => {
                  const nextEpoch = e.target.value as EpochId | 'all';
                  setSelectedEpoch(nextEpoch);
                  setSelectedSubfolder('all');
                  if (openedView !== 'solar') setOpenedView('solar');
                }}
                className="min-h-[44px] max-w-full rounded-xl px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-base sm:text-sm text-[var(--text-main)]"
              >
                <option value="all">Tutte le Ere (Big Bang → 2000)</option>
                {chronologicalEpochs.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.shortName}
                  </option>
                ))}
              </select>

              {openedView === 'solar' && !hasActiveTextOrAdvancedFilters && (
                <div
                  role="group"
                  aria-label="Modalità di visualizzazione Atlante"
                  className="flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border-subtle)]"
                >
                  <button
                    type="button"
                    onClick={() => setAtlasDisplayMode('orbits')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
                      atlasDisplayMode === 'orbits'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Orbit className="w-3.5 h-3.5 text-[var(--accent-hist)] shrink-0" />
                    <span>Vista Orbite</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAtlasDisplayMode('timeline')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
                      atlasDisplayMode === 'timeline'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                    <span>Vista Timeline</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              data-testid="atlas-search-btn"
              onClick={() => setShowAdvancedFilters((v) => !v)}
              aria-expanded={showAdvancedFilters}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-mono-meta flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                showAdvancedFilters || hasActiveTextOrAdvancedFilters
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] border-[var(--text-main)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-main)] hover:border-[var(--border-strong)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Cerca & Filtri</span>
            </button>
          </div>
        )}

        {/* Pannello Cerca & Filtri collassabile (non ruba mai la scena al Sistema Solare) */}
        {(showAdvancedFilters || hasActiveTextOrAdvancedFilters) && (
          <div className="bento-card p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="relative md:col-span-5">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cerca filosofo, corrente o anno..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  aria-label="Apri una Costellazione o Corrente"
                  value={
                    openedView === 'ideologies'
                      ? 'ideologies'
                      : openedView === 'subfolder'
                      ? selectedSubfolder
                      : 'all'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'all') {
                      navigateToSolarRoot(true);
                    } else if (val === 'ideologies') {
                      navigateToPlanetRoute('ideologies', 'Ideologie');
                    } else {
                      const found = SUBFOLDER_MOVEMENTS.find(
                        (s) => s.id === val
                      );
                      navigateToPlanetRoute(
                        val,
                        found ? found.name.split(':')[0] : val
                      );
                    }
                  }}
                  className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
                >
                  <option value="all">Tutte le Costellazioni / Correnti</option>
                  <option value="ideologies">
                    Ideologie (Socialismo, Capitalismo, Liberalismo...)
                  </option>
                  {availableConstellations.map((sf) => (
                    <option key={sf.id} value={sf.id}>
                      {sf.name.split(':')[0]} ({sf.yearsLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filtra per Ruolo"
                  value={selectedProfession}
                  onChange={(e) =>
                    setSelectedProfession(
                      e.target.value as AuthorProfession | 'all'
                    )
                  }
                  className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
                >
                  <option value="all">Tutti i Ruoli</option>
                  {PROFESSIONS.map((prof) => (
                    <option key={prof} value={prof}>
                      {prof}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <select
                aria-label="Filtra per Nazionalità"
                value={selectedNationality}
                onChange={(e) => setSelectedNationality(e.target.value)}
                className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
              >
                <option value="all">Tutte le Nazionalità</option>
                {nationalities.map((nat) => (
                  <option key={nat} value={nat}>
                    {nat}
                  </option>
                ))}
              </select>

              <label className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5 text-xs font-mono-meta cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyStudied}
                  onChange={(e) => setOnlyStudied(e.target.checked)}
                  className="w-4 h-4 shrink-0"
                />
                <span>Solo autori già studiati</span>
              </label>
            </div>

            {/* Ricerca diretta su Wikipedia IT per qualsiasi persona, luogo, mito o evento */}
            {searchQuery.trim().length >= 2 && (
              <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                  Vuoi studiare «{searchQuery.trim()}» in tappe da Wikipedia IT?
                </span>
                <button
                  type="button"
                  disabled={isSearchingWiki}
                  data-testid="atlas-wiki-search-inline-btn"
                  onClick={() => void runWikiSearch(searchQuery)}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {isSearchingWiki ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                  )}
                  <span>Studia «{searchQuery.trim()}» in Tappe →</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =====================================================================
          3A. VISTA TIMELINE / CARD PER ERA (DEFAULT SU MOBILE < 768px)
      ===================================================================== */}
      {openedView === 'solar' &&
        !hasActiveTextOrAdvancedFilters &&
        atlasDisplayMode === 'timeline' && (
          <section
            data-tour="atlas-stage"
            aria-label="Timeline per Era delle Costellazioni e Correnti"
            className="space-y-8"
          >
            {/* Card dedicata Ideologie */}
            <div className="bento-card p-5 border-2 border-[var(--accent-gold)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <span className="badge-gold font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Sezione Tematica · Politica & Società
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0">
                  Le 8 Grandi Ideologie Spiegate Semplici
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] m-0">
                  Socialismo, Comunismo, Capitalismo, Liberalismo, Anarchismo,
                  Conservatorismo, Nazionalismo e Fascismo con metafore chiare.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateToPlanetRoute('ideologies', 'Ideologie')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Esplora Ideologie</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Ere Cronologiche -> Costellazioni / Correnti */}
            {chronologicalEpochs
              .filter(
                (ep) => selectedEpoch === 'all' || ep.id === selectedEpoch
              )
              .map((ep) => {
                const eraConstellations = SUBFOLDER_MOVEMENTS.filter(
                  (sf) => sf.epochId === ep.id
                );
                if (eraConstellations.length === 0) return null;

                return (
                  <div key={ep.id} className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                      <div className="space-y-0.5">
                        <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                          {ep.period}
                        </span>
                        <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0">
                          {ep.name}
                        </h2>
                      </div>
                      <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                        {eraConstellations.length}{' '}
                        {eraConstellations.length === 1
                          ? 'Costellazione'
                          : 'Costellazioni'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {eraConstellations.map((sf) => {
                        const planetNode = SOLAR_PLANET_NODES.find(
                          (n) => n.id === sf.id
                        );
                        const authorsCount = authorSeeds.filter(
                          (a) => a.subfolderId === sf.id
                        ).length;

                        return (
                          <button
                            key={sf.id}
                            type="button"
                            onClick={() =>
                              navigateToPlanetRoute(sf.id, sf.name.split(':')[0])
                            }
                            className="bento-card p-4 sm:p-5 text-left flex flex-col justify-between gap-3.5 cursor-pointer hover:border-[var(--accent-gold)] transition-all min-w-0"
                          >
                            <div className="space-y-3 min-w-0">
                              <div className="flex items-start gap-3">
                                <AuthorPortrait
                                  name={sf.name.split(':')[0]}
                                  wikiTitle={planetNode?.wikiTitleForImage}
                                  size="md"
                                />
                                <div className="min-w-0 flex-1 space-y-1">
                                  <span className="font-mono-meta text-[11px] text-[var(--accent-gold)] block">
                                    {sf.yearsLabel}
                                  </span>
                                  <h3 className="font-serif-editorial text-xl sm:text-2xl leading-snug text-[var(--text-main)] m-0">
                                    {sf.name}
                                  </h3>
                                </div>
                              </div>

                              <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-muted)] m-0 line-clamp-3">
                                {sf.wittyDescription}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs font-mono-meta">
                              <span className="text-[var(--text-muted)]">
                                {authorsCount}{' '}
                                {authorsCount === 1 ? 'autore' : 'autori'}
                              </span>
                              <span className="text-[var(--text-main)] font-semibold flex items-center gap-1">
                                Apri Corrente
                                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Voci aggiunte dall'utente in questa Era (Vista Timeline) */}
                    {extraAuthorSeeds.filter((u) => u.epochId === ep.id)
                      .length > 0 && (
                      <div className="space-y-2.5 pt-2">
                        <span className="font-mono-meta text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-semibold block">
                          Voci aggiunte da te in questa Era:
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {extraAuthorSeeds
                            .filter((u) => u.epochId === ep.id)
                            .map((userEntry) => (
                              <div
                                key={userEntry.id}
                                onClick={() =>
                                  navigateToAuthorRoute(
                                    userEntry.id,
                                    userEntry.name
                                  )
                                }
                                className="bento-card p-4 border-2 border-emerald-500/40 hover:border-[var(--accent-gold)] cursor-pointer flex flex-col justify-between gap-3 transition-all min-w-0"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <AuthorPortrait
                                    name={userEntry.name}
                                    portraitUrl={userEntry.portraitUrl}
                                    wikiTitle={userEntry.wikiTitle}
                                    size="md"
                                  />
                                  <div className="min-w-0 flex-1 space-y-1">
                                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono-meta text-[10px] font-semibold">
                                      Aggiunta da te
                                    </span>
                                    <h4 className="font-serif-editorial text-xl text-[var(--text-main)] m-0 truncate">
                                      {userEntry.name}
                                    </h4>
                                    <p className="text-xs text-[var(--text-muted)] m-0 line-clamp-2">
                                      {userEntry.satiricalHook}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] font-mono-meta">
                                  <span className="text-[var(--accent-gold)]">
                                    Studia in Tappe →
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onRemoveFromHistory(userEntry.id);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Rimuovi</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </section>
        )}

      {/* =====================================================================
          3B. VISTA ORBITE: SISTEMA SOLARE ANTI-COLLISIONE CON SOLE RADIALE & TOOLTIP
      ===================================================================== */}
      {openedView === 'solar' &&
        !hasActiveTextOrAdvancedFilters &&
        atlasDisplayMode === 'orbits' && (
          <div data-tour="atlas-stage" className="space-y-3">
            <div
              data-testid="solar-system-canvas"
              onMouseEnter={() => {
                isHoveringPlanetRef.current = true;
              }}
              onMouseLeave={() => {
                isHoveringPlanetRef.current = false;
                setHoveredPlanetId(null);
              }}
              style={{
                transformOrigin: planetZoomTarget
                  ? `${planetZoomTarget.x}% ${planetZoomTarget.y}%`
                  : '50% 50%',
                transform: planetZoomTarget ? 'scale(5.2)' : 'scale(1)',
                opacity: planetZoomTarget ? 0 : 1,
                transition:
                  'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.48s ease',
              }}
              className="relative w-full h-[640px] md:h-[680px] xl:h-[700px] rounded-3xl border border-[var(--border-strong)] bg-[radial-gradient(ellipse_at_center,#141726_0%,#0b0c12_65%,#07080d_100%)] overflow-hidden shadow-2xl select-none"
            >
              {/* Barra HUD superiore leggera dentro la tela */}
              <div className="pointer-events-none absolute top-4 inset-x-5 z-30 flex items-center justify-between gap-3 text-[11px] font-mono-meta text-white/65">
                <span className="px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-xs">
                  16 Costellazioni Cronologiche · Big Bang → 2000 AD
                </span>
                <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-xs">
                  Passa su un pianeta per i dettagli · Clicca per entrare
                </span>
              </div>

              {/* Le 3 Orbite Ellittiche calibrate (rx/ry coerenti coi pianeti) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[32%] h-[33%] rounded-full border border-dashed border-amber-300/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] h-[57%] rounded-full border border-dashed border-white/15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] h-[78%] rounded-full border border-dashed border-[#d4a959]/25"
              />

              {/* SOLE CENTRALE RADIALE LUMINOSO CON CORONA */}
              <div
                aria-hidden="true"
                className="solar-corona pointer-events-none absolute left-1/2 top-1/2 w-40 h-40 md:w-48 md:h-48 rounded-full z-[5]"
              />
              <button
                type="button"
                onClick={() => setSelectedEpoch('all')}
                title="Mostra tutte le Ere"
                aria-label="Sole centrale: mostra tutte le ere"
                className="solar-core-glow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 md:w-20 md:h-20 rounded-full border border-amber-100/80 cursor-pointer hover:scale-105 transition-transform"
              />

              {/* I 16 PIANETI CRONOLOGICI DISTRIBUITI CON ANTI-COLLISIONE */}
              {SOLAR_PLANET_NODES.filter(
                (node) =>
                  selectedEpoch === 'all' || node.epochId === selectedEpoch
              ).map((node) => {
                const rx =
                  node.ringIndex === 1
                    ? 16
                    : node.ringIndex === 2
                    ? 29
                    : 41;
                const ry =
                  node.ringIndex === 1
                    ? 16.5
                    : node.ringIndex === 2
                    ? 28.5
                    : 39;

                const currentAngle = node.baseAngle + orbitTime * node.speed;
                const leftPct = 50 + Math.cos(currentAngle) * rx;
                const topPct = 50 + Math.sin(currentAngle) * ry;
                const isHovered = hoveredPlanetId === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    data-planet-id={node.id}
                    onMouseEnter={() => setHoveredPlanetId(node.id)}
                    onFocus={() => {
                      isHoveringPlanetRef.current = true;
                      setHoveredPlanetId(node.id);
                    }}
                    onBlur={() => {
                      isHoveringPlanetRef.current = false;
                      setHoveredPlanetId((curr) =>
                        curr === node.id ? null : curr
                      );
                    }}
                    onClick={() =>
                      navigateToPlanetRoute(node.id, node.shortTitle, {
                        x: leftPct,
                        y: topPct,
                      })
                    }
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`group absolute flex flex-col items-center cursor-pointer focus:outline-none transition-transform ${
                      isHovered ? 'z-30' : 'z-20'
                    }`}
                  >
                    <div
                      style={{
                        boxShadow: isHovered
                          ? `0 0 28px 6px ${node.ringColor}88`
                          : `0 0 18px 2px ${node.ringColor}48`,
                        borderColor: node.ringColor,
                      }}
                      className="relative w-10 h-10 md:w-12 md:h-12 rounded-full border-2 overflow-hidden bg-[#161822] group-hover:scale-120 group-focus-visible:scale-120 transition-transform duration-200 flex items-center justify-center"
                    >
                      <AuthorPortrait
                        name={node.shortTitle}
                        wikiTitle={node.wikiTitleForImage}
                        size="sm"
                        className="!w-full !h-full !rounded-full !border-0"
                      />
                    </div>

                    {/* Label singola compatta (date e dettagli spostati nel Tooltip HUD) */}
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-black/80 border border-white/15 group-hover:border-[#d4a959] font-serif-editorial text-[11px] sm:text-xs text-white leading-none shadow-md whitespace-nowrap transition-colors">
                      {node.shortTitle}
                    </span>
                  </button>
                );
              })}

              {/* Tooltip HUD elegante al passaggio del mouse / focus */}
              {hoveredPlanetNode && hoveredSubfolder && (
                <div
                  role="status"
                  className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl px-4 py-3 rounded-2xl bg-[#0e1018]/92 border border-[#d4a959]/60 backdrop-blur-md shadow-2xl flex items-center justify-between gap-4 text-left"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif-editorial text-lg text-white leading-tight">
                        {hoveredSubfolder.name}
                      </span>
                      <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded-full bg-[#d4a959]/20 text-[#d4a959]">
                        {hoveredSubfolder.yearsLabel}
                      </span>
                    </div>
                    <p className="text-xs text-white/75 m-0 line-clamp-1">
                      {hoveredSubfolder.wittyDescription}
                    </p>
                  </div>
                  <span className="font-mono-meta text-[11px] text-[#d4a959] shrink-0 font-semibold">
                    {
                      authorSeeds.filter(
                        (a) => a.subfolderId === hoveredSubfolder.id
                      ).length
                    }{' '}
                    autori →
                  </span>
                </div>
              )}
            </div>

            {/* Voci aggiunte dall'utente visibili stabilmente anche in Vista Orbite */}
            {extraAuthorSeeds.filter(
              (u) => selectedEpoch === 'all' || u.epochId === selectedEpoch
            ).length > 0 && (
              <div
                data-testid="orbits-user-history-entries"
                className="bento-card p-5 space-y-3.5 border border-emerald-500/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-meta text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    Voci aggiunte da te nel corso della Storia (
                    {
                      extraAuthorSeeds.filter(
                        (u) =>
                          selectedEpoch === 'all' || u.epochId === selectedEpoch
                      ).length
                    }
                    )
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {extraAuthorSeeds
                    .filter(
                      (u) =>
                        selectedEpoch === 'all' || u.epochId === selectedEpoch
                    )
                    .sort((a, b) => a.sortYear - b.sortYear)
                    .map((userEntry) => {
                      const epInfo = EPOCHS.find(
                        (e) => e.id === userEntry.epochId
                      );
                      return (
                        <div
                          key={userEntry.id}
                          onClick={() =>
                            navigateToAuthorRoute(userEntry.id, userEntry.name)
                          }
                          className="bento-subbox p-4 hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] cursor-pointer flex flex-col justify-between gap-3 transition-all min-w-0"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <AuthorPortrait
                              name={userEntry.name}
                              portraitUrl={userEntry.portraitUrl}
                              wikiTitle={userEntry.wikiTitle}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono-meta text-[10px] font-semibold">
                                  Aggiunta da te
                                </span>
                                {epInfo && (
                                  <span className="font-mono-meta text-[10px] text-[var(--accent-gold)]">
                                    {epInfo.shortName}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-serif-editorial text-xl text-[var(--text-main)] m-0 truncate">
                                {userEntry.name}
                              </h4>
                              <p className="text-xs text-[var(--text-muted)] m-0 line-clamp-2">
                                {userEntry.satiricalHook}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] font-mono-meta">
                            <span className="text-[var(--text-main)] font-semibold">
                              Riapri in Tappe →
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveFromHistory(userEntry.id);
                              }}
                              className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Rimuovi</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}

      {/* =====================================================================
          4C. TAB ZODIACO & ORIGINI (12 COSTELLAZIONI + TAVOLE CELESTI 1825)
      ===================================================================== */}
      {openedView === 'zodiac' && <ZodiacOriginsSection />}

      {/* =====================================================================
          4D. TAB ERE DELLA VITA (DAL BIG BANG A HOMO SAPIENS)
      ===================================================================== */}
      {openedView === 'life_eras' && (
        <LifeOriginsTimeline
          onJumpToThinkers={(authorId) => {
            setOpenedView('solar');
            if (authorId) {
              const target = authorSeeds.find((a) => a.id === authorId);
              navigateToAuthorRoute(authorId, target?.name || 'Omero');
            }
          }}
        />
      )}

      {/* =====================================================================
          4A. DENTRO IL PIANETA "IDEOLOGIE"
      ===================================================================== */}
      {openedView === 'ideologies' && (
        <section className="space-y-6 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-4 bento-card p-6 border-2 border-[var(--accent-gold)]">
            <div className="space-y-1">
              <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Spiegate con Metafore Divertenti e Linguaggio Naturale
              </span>
              <h2 className="font-serif-editorial text-3xl md:text-4xl m-0">
                Ideologie & Correnti ({IDEOLOGIES_CATALOG.length})
              </h2>
            </div>

            {renderCleanBackButton('Torna al Sistema Solare', () =>
              navigateToSolarRoot(true)
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {IDEOLOGIES_CATALOG.map((ideo) => {
              const isSelected = selectedIdeology?.id === ideo.id;

              return (
                <article
                  key={ideo.id}
                  className={`bento-card p-6 space-y-4 border-2 transition-all ${
                    isSelected
                      ? 'border-[var(--accent-gold)] shadow-xl'
                      : 'border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        style={{ backgroundColor: ideo.colorAccent }}
                        className="w-4 h-4 rounded-full inline-block"
                      />
                      <h3 className="font-serif-editorial text-3xl text-[var(--text-main)] m-0">
                        {ideo.name}
                      </h3>
                    </div>
                    <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                      {ideo.periodLabel}
                    </span>
                  </div>

                  <div className="bento-subbox p-4 border-l-4 border-[var(--accent-gold)] space-y-1">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                      Capirlo subito con una metafora:
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 font-medium">
                      {ideo.funnyMetaphor}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold block">
                      Spiegato semplice:
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                      {ideo.naturalExplanation}
                    </p>
                  </div>

                  <div className="bento-subbox p-3.5 space-y-1 bg-[var(--bg-surface)]">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-bibl)] font-semibold block">
                      Il Paradosso:
                    </span>
                    <p className="text-xs md:text-sm leading-relaxed text-[var(--text-muted)] m-0 italic">
                      {ideo.satiricalPlotTwist}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ideo.linkedAuthors.map(({ authorId, role }) => {
                        const auth = authorSeeds.find((a) => a.id === authorId);
                        if (!auth) return null;
                        const roleBadgeClass =
                          role === 'Critico'
                            ? 'bg-orange-500/15 text-[var(--accent-hist)]'
                            : role === 'Precursore'
                            ? 'bg-sky-500/15 text-[var(--accent-bibl)]'
                            : 'bg-amber-500/15 text-[var(--accent-gold)]';
                        return (
                          <button
                            key={auth.id}
                            type="button"
                            onClick={() =>
                              navigateToAuthorRoute(auth.id, auth.name)
                            }
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] font-mono-meta text-[11px] text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
                          >
                            <UserRoundSearch className="w-3 h-3 text-[var(--accent-hist)] shrink-0" />
                            <span>{auth.name}</span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${roleBadgeClass}`}
                            >
                              {role}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIdeology(isSelected ? null : ideo)
                      }
                      className="px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isSelected
                        ? 'Chiudi Approfondimento'
                        : 'Approfondisci'}
                    </button>
                  </div>

                  {isSelected && (
                    <div className="bento-subbox p-5 space-y-3 border border-[var(--accent-gold)] mt-2">
                      {loadingIdeologyApi || !ideologyDeepDive ? (
                        <div className="flex items-center gap-2 font-mono-meta text-xs text-[var(--accent-gold)]">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Caricamento approfondimento storico su {ideo.name}...
                        </div>
                      ) : (
                        <>
                          <div className="font-mono-meta text-xs uppercase text-[var(--accent-gold)] font-semibold">
                            Approfondimento Storico · {ideo.name}
                          </div>
                          <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                            {ideologyDeepDive.extract}
                          </p>
                          {ideologyDeepDive.sections.map((sec) => (
                            <div
                              key={sec.title}
                              className="space-y-1 pt-2 border-t border-[var(--border-subtle)]"
                            >
                              <h4 className="font-serif-editorial text-lg text-[var(--text-main)] m-0">
                                {sec.title}
                              </h4>
                              <p className="text-xs md:text-sm leading-relaxed text-[var(--text-muted)] m-0">
                                {sec.content}
                              </p>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          4B. DENTRO UN PIANETA / SOTTOCARTELLA
      ===================================================================== */}
      {(openedView === 'subfolder' ||
        searchQuery.trim().length > 0 ||
        selectedProfession !== 'all' ||
        selectedNationality !== 'all' ||
        onlyStudied) && (
        <section className="space-y-6 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-4 bento-card p-6 border-2 border-[var(--accent-gold)]">
            <div className="space-y-1">
              <span className="badge-hist font-mono-meta text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5" />
                {selectedSubfolder !== 'all'
                  ? SUBFOLDER_MOVEMENTS.find((s) => s.id === selectedSubfolder)
                      ?.yearsLabel
                  : 'Risultati Filtro'}
              </span>
              <h2 className="font-serif-editorial text-3xl md:text-4xl m-0">
                {selectedSubfolder !== 'all'
                  ? SUBFOLDER_MOVEMENTS.find((s) => s.id === selectedSubfolder)
                      ?.name
                  : `Autori Filtrati (${filteredSeeds.length})`}
              </h2>
            </div>

            {renderCleanBackButton('Torna al Sistema Solare', () =>
              navigateToSolarRoot(true)
            )}
          </div>

          {selectedSubfolder !== 'all' &&
            SUBFOLDER_MOVEMENTS.find((s) => s.id === selectedSubfolder) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bento-card p-5 space-y-1.5">
                  <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                    Lo Spirito dell’Epoca:
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                    {
                      SUBFOLDER_MOVEMENTS.find(
                        (s) => s.id === selectedSubfolder
                      )?.wittyDescription
                    }
                  </p>
                </div>

                <div className="bento-card p-5 space-y-1.5 border border-[var(--accent-hist)]/50">
                  <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
                    <GitBranch className="w-4 h-4" />
                    Come si collegano tra loro:
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                    {
                      SUBFOLDER_MOVEMENTS.find(
                        (s) => s.id === selectedSubfolder
                      )?.connectionMapLabel
                    }
                  </p>
                </div>
              </div>
            )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSeeds.map((seed) => {
              const isStudied = !!studiedAuthors[seed.id];

              return (
                <div
                  key={seed.id}
                  onClick={() => navigateToAuthorRoute(seed.id, seed.name)}
                  className="bento-card p-5 flex flex-col justify-between gap-4 cursor-pointer hover:border-[var(--accent-gold)] hover:-translate-y-1 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                      <span className="badge-bibl font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {seed.yearBadge}
                      </span>
                      {isStudied ? (
                        <span className="badge-gold font-mono-meta text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Studiato
                        </span>
                      ) : (
                        <span className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                          {seed.profession}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3.5">
                      <AuthorPortrait
                        name={seed.name}
                        portraitUrl={seed.portraitUrl}
                        wikiTitle={seed.wikiTitle}
                        size="lg"
                      />
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h3 className="font-serif-editorial text-2xl leading-tight text-[var(--text-main)] m-0">
                          {seed.name}
                        </h3>
                        <div className="font-mono-meta text-[11px] text-[var(--text-muted)]">
                          {seed.nationality}
                        </div>
                        <div className="font-mono-meta text-[10px] text-[var(--accent-gold)] line-clamp-1 font-semibold">
                          Opera simbolo: {seed.signatureWork.title}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--text-main)] m-0 line-clamp-3">
                      {seed.satiricalHook}
                    </p>

                    {seed.simonNote && (
                      <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] border-l-2 border-[var(--accent-gold)] text-[11px] leading-relaxed text-[var(--text-main)] line-clamp-3">
                        <strong className="text-[var(--accent-gold)] font-mono-meta uppercase text-[10px] block mb-0.5">
                          Simon dice:
                        </strong>
                        {seed.simonNote.replace(/^Simon dice:\s*/i, '')}
                      </div>
                    )}

                    {seed.connectedAuthorIds.length > 0 && (
                      <div className="pt-1 space-y-1">
                        <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                          <GitBranch className="w-3 h-3 text-[var(--accent-gold)]" />
                          Collegato con:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {seed.connectedAuthorIds.map((connId) => {
                            const conn = authorSeeds.find(
                              (a) => a.id === connId
                            );
                            if (!conn) return null;
                            return (
                              <button
                                key={conn.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigateToAuthorRoute(conn.id, conn.name);
                                }}
                                className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] font-mono-meta text-[10px] text-[var(--text-main)] cursor-pointer"
                              >
                                ↔ {conn.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)] text-xs font-mono-meta">
                    <span className="text-[var(--text-muted)]">
                      {seed.yearBadge}
                    </span>
                    <span className="text-[var(--text-main)] font-semibold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                      Apri & Studia →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Barra compatta inferiore per aggiungere nuovi autori */}
      <section className="bento-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] flex items-center gap-1.5 font-semibold">
            <Compass className="w-4 h-4 shrink-0" />
            Amplia le Costellazioni / Correnti · Scopri altri Autori
          </span>
          {discoveryFeedback && (
            <span className="font-mono-meta text-xs text-[var(--accent-gold)]">
              {discoveryFeedback}
            </span>
          )}
        </div>

        <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {WIKI_DISCOVERY_CATEGORIES.map((cat) => {
            const isLoadingCat = discoveringCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                disabled={isLoadingCat}
                onClick={() => handleDiscoverCategory(cat)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition-all shrink-0 whitespace-nowrap"
              >
                {isLoadingCat ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-gold)]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                )}
                {cat.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchWikiAuthor}
          className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            data-testid="atlas-wiki-search-input"
            value={wikiSearchInput}
            onChange={(e) => setWikiSearchInput(e.target.value)}
            placeholder="Cerca qualsiasi persona, luogo, mito o evento su Wikipedia (es. Atlantide, Cleopatra, Impero Romano...)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
          />
          <button
            type="submit"
            data-testid="atlas-wiki-search-submit"
            disabled={isSearchingWiki}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {isSearchingWiki ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            )}
            Cerca & Studia
          </button>
        </form>
      </section>
    </div>
  );
};

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AUTHOR_SEEDS, AuthorSeed } from '../data/seeds';
import { HistoricalInquiry, Quote, UserQuoteRecord } from '../core/types';
import {
  removeCustomAtlasEntry,
  upsertCustomAtlasEntry,
} from '../core/studySteps';
import {
  removeSavedInquiryFromList,
  upsertSavedInquiry,
} from '../core/inquiryHelpers';
import { clearApiCache } from '../services/apiCache';

const STORAGE_DISCOVERED_QUOTES_KEY = 'mq_live_discovered_quotes_v5';
const STORAGE_RECORDS_KEY = 'mq_live_records_v5';
const STORAGE_STUDIED_AUTHORS_KEY = 'mq_live_studied_authors_v5';
const STORAGE_EXTRA_AUTHOR_SEEDS_KEY = 'mq_live_extra_authors_v5';
const STORAGE_RECENT_SEARCHES_KEY = 'mq_live_recent_searches_v5';
const STORAGE_SAVED_INQUIRIES_KEY = 'mq_live_saved_inquiries_v1';

export const MAX_AUTO_DISCOVERED_HISTORY = 150;
export const MAX_RECENT_SEARCHES = 20;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Mantiene sempre intatti Preferiti, Note personali e Citazioni aggiunte a mano;
 * limita la sola cronologia automatica alle ultime MAX_AUTO_DISCOVERED_HISTORY (150) voci.
 */
export function pruneDiscoveredHistory(
  quotes: Quote[],
  records: Record<string, UserQuoteRecord>,
  maxAutoHistory = MAX_AUTO_DISCOVERED_HISTORY
): Quote[] {
  let autoKept = 0;
  const result: Quote[] = [];

  for (const q of quotes) {
    const rec = records[q.id];
    const isProtected = Boolean(
      q.isCustom || rec?.favorite || (rec?.note && rec.note.trim().length > 0)
    );

    if (isProtected) {
      result.push(q);
    } else if (autoKept < maxAutoHistory) {
      result.push(q);
      autoKept += 1;
    }
  }

  return result;
}

function safeSetStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export interface CollectionBackupPayload {
  version: 1;
  exportedAt: string;
  discoveredQuotes: Quote[];
  records: Record<string, UserQuoteRecord>;
  studiedAuthors: Record<string, boolean>;
  extraAuthorSeeds: AuthorSeed[];
  recentSearches?: string[];
  savedInquiries?: HistoricalInquiry[];
}

export function useCollection() {
  const [discoveredQuotes, setDiscoveredQuotes] = useState<Quote[]>(() =>
    loadFromStorage<Quote[]>(STORAGE_DISCOVERED_QUOTES_KEY, [])
  );

  const [records, setRecords] = useState<Record<string, UserQuoteRecord>>(() =>
    loadFromStorage<Record<string, UserQuoteRecord>>(STORAGE_RECORDS_KEY, {})
  );
  const recordsRef = useRef(records);
  recordsRef.current = records;

  const [studiedAuthors, setStudiedAuthors] = useState<Record<string, boolean>>(
    () =>
      loadFromStorage<Record<string, boolean>>(STORAGE_STUDIED_AUTHORS_KEY, {})
  );

  const [extraAuthorSeeds, setExtraAuthorSeeds] = useState<AuthorSeed[]>(() =>
    loadFromStorage<AuthorSeed[]>(STORAGE_EXTRA_AUTHOR_SEEDS_KEY, [])
  );

  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_RECENT_SEARCHES_KEY, [])
  );

  const [savedInquiries, setSavedInquiries] = useState<HistoricalInquiry[]>(() =>
    loadFromStorage<HistoricalInquiry[]>(STORAGE_SAVED_INQUIRIES_KEY, [])
  );

  useEffect(() => {
    try {
      if (discoveredQuotes.length === 0) {
        localStorage.removeItem(STORAGE_DISCOVERED_QUOTES_KEY);
      } else {
        const serialized = JSON.stringify(discoveredQuotes);
        if (!safeSetStorage(STORAGE_DISCOVERED_QUOTES_KEY, serialized)) {
          // Protezione QuotaExceededError: riduce solo cronologia automatica proteggendo Preferiti/Note/Manuali
          const trimmed = pruneDiscoveredHistory(discoveredQuotes, records, 40);
          safeSetStorage(
            STORAGE_DISCOVERED_QUOTES_KEY,
            JSON.stringify(trimmed)
          );
        }
      }
    } catch {
      // ignore
    }
  }, [discoveredQuotes, records]);

  useEffect(() => {
    try {
      if (Object.keys(records).length === 0) {
        localStorage.removeItem(STORAGE_RECORDS_KEY);
      } else {
        safeSetStorage(STORAGE_RECORDS_KEY, JSON.stringify(records));
      }
    } catch {
      // ignore
    }
  }, [records]);

  useEffect(() => {
    try {
      if (Object.keys(studiedAuthors).length === 0) {
        localStorage.removeItem(STORAGE_STUDIED_AUTHORS_KEY);
      } else {
        safeSetStorage(
          STORAGE_STUDIED_AUTHORS_KEY,
          JSON.stringify(studiedAuthors)
        );
      }
    } catch {
      // ignore
    }
  }, [studiedAuthors]);

  useEffect(() => {
    try {
      if (extraAuthorSeeds.length === 0) {
        localStorage.removeItem(STORAGE_EXTRA_AUTHOR_SEEDS_KEY);
      } else {
        safeSetStorage(
          STORAGE_EXTRA_AUTHOR_SEEDS_KEY,
          JSON.stringify(extraAuthorSeeds)
        );
      }
    } catch {
      // ignore
    }
  }, [extraAuthorSeeds]);

  useEffect(() => {
    try {
      if (recentSearches.length === 0) {
        localStorage.removeItem(STORAGE_RECENT_SEARCHES_KEY);
      } else {
        safeSetStorage(
          STORAGE_RECENT_SEARCHES_KEY,
          JSON.stringify(recentSearches)
        );
      }
    } catch {
      // ignore
    }
  }, [recentSearches]);

  useEffect(() => {
    try {
      if (savedInquiries.length === 0) {
        localStorage.removeItem(STORAGE_SAVED_INQUIRIES_KEY);
      } else {
        safeSetStorage(
          STORAGE_SAVED_INQUIRIES_KEY,
          JSON.stringify(savedInquiries)
        );
      }
    } catch {
      // ignore
    }
  }, [savedInquiries]);

  const allAuthorSeeds = useMemo(
    () =>
      extraAuthorSeeds.length === 0
        ? AUTHOR_SEEDS
        : [...extraAuthorSeeds, ...AUTHOR_SEEDS],
    [extraAuthorSeeds]
  );

  const registerDiscoveredQuote = useCallback((quote: Quote) => {
    const today = new Date().toISOString().slice(0, 10);
    setDiscoveredQuotes((prev) => {
      if (
        prev.some(
          (q) => q.id === quote.id || q.italianText === quote.italianText
        )
      ) {
        return prev;
      }
      return pruneDiscoveredHistory([quote, ...prev], recordsRef.current);
    });

    setRecords((prev) => {
      const current = prev[quote.id];
      if (current?.unlocked) return prev;
      return {
        ...prev,
        [quote.id]: {
          quoteId: quote.id,
          unlocked: true,
          favorite: current?.favorite ?? false,
          note: current?.note ?? '',
          unlockedAt: current?.unlockedAt || today,
        },
      };
    });
  }, []);

  const toggleFavorite = useCallback((quoteId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setRecords((prev) => {
      const current = prev[quoteId];
      return {
        ...prev,
        [quoteId]: {
          quoteId,
          unlocked: true,
          favorite: !(current?.favorite ?? false),
          note: current?.note ?? '',
          unlockedAt: current?.unlockedAt || today,
        },
      };
    });
  }, []);

  const saveNote = useCallback((quoteId: string, note: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setRecords((prev) => {
      const current = prev[quoteId];
      return {
        ...prev,
        [quoteId]: {
          quoteId,
          unlocked: true,
          favorite: current?.favorite ?? false,
          note,
          unlockedAt: current?.unlockedAt || today,
        },
      };
    });
  }, []);

  const addCustomQuote = useCallback((newQuote: Quote) => {
    const today = new Date().toISOString().slice(0, 10);
    setDiscoveredQuotes((prev) => [newQuote, ...prev]);
    setRecords((prev) => ({
      ...prev,
      [newQuote.id]: {
        quoteId: newQuote.id,
        unlocked: true,
        favorite: true,
        note: '',
        unlockedAt: today,
      },
    }));
  }, []);

  const deleteCustomQuote = useCallback((quoteId: string) => {
    setDiscoveredQuotes((prev) => prev.filter((q) => q.id !== quoteId));
    setRecords((prev) => {
      const next = { ...prev };
      delete next[quoteId];
      return next;
    });
  }, []);

  const toggleAuthorStudied = useCallback((authorId: string) => {
    setStudiedAuthors((prev) => ({
      ...prev,
      [authorId]: !prev[authorId],
    }));
  }, []);

  const addAuthorSeed = useCallback((seed: AuthorSeed) => {
    setExtraAuthorSeeds((prev) => upsertCustomAtlasEntry(prev, seed));
  }, []);

  const removeAuthorSeed = useCallback((idOrWikiTitle: string) => {
    setExtraAuthorSeeds((prev) => removeCustomAtlasEntry(prev, idOrWikiTitle));
  }, []);

  const saveInquiry = useCallback((inquiry: HistoricalInquiry) => {
    setSavedInquiries((prev) => upsertSavedInquiry(prev, inquiry));
  }, []);

  const removeSavedInquiry = useCallback((idOrKey: string) => {
    setSavedInquiries((prev) => removeSavedInquiryFromList(prev, idOrKey));
  }, []);

  const recordRecentSearch = useCallback((rawTerm: string) => {
    const clean = rawTerm.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [
        clean,
        ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, MAX_RECENT_SEARCHES);
      return next;
    });
  }, []);

  const applyMergedCloudState = useCallback(
    (merged: {
      discoveredQuotes: Quote[];
      records: Record<string, UserQuoteRecord>;
      studiedAuthors: Record<string, boolean>;
      extraAuthorSeeds: AuthorSeed[];
      recentSearches: string[];
      savedInquiries?: HistoricalInquiry[];
    }) => {
      setDiscoveredQuotes(
        pruneDiscoveredHistory(merged.discoveredQuotes, merged.records)
      );
      setRecords(merged.records);
      setStudiedAuthors(merged.studiedAuthors);
      setExtraAuthorSeeds(merged.extraAuthorSeeds);
      setRecentSearches(merged.recentSearches.slice(0, MAX_RECENT_SEARCHES));
      if (Array.isArray(merged.savedInquiries)) {
        setSavedInquiries(merged.savedInquiries);
      }
    },
    []
  );

  const exportCollectionJson = useCallback((): string => {
    const payload: CollectionBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      discoveredQuotes,
      records,
      studiedAuthors,
      extraAuthorSeeds,
      recentSearches,
      savedInquiries,
    };
    return JSON.stringify(payload, null, 2);
  }, [
    discoveredQuotes,
    records,
    studiedAuthors,
    extraAuthorSeeds,
    recentSearches,
    savedInquiries,
  ]);

  const importCollectionJson = useCallback(
    (rawJson: string): { ok: boolean; importedCount: number; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<CollectionBackupPayload>;
        if (!parsed || typeof parsed !== 'object') {
          return {
            ok: false,
            importedCount: 0,
            error: 'Il file selezionato non è un backup JSON valido.',
          };
        }

        const incomingQuotes = Array.isArray(parsed.discoveredQuotes)
          ? parsed.discoveredQuotes.filter(
              (q): q is Quote =>
                Boolean(q && typeof q.id === 'string' && typeof q.italianText === 'string')
            )
          : [];

        const incomingRecords =
          parsed.records && typeof parsed.records === 'object'
            ? parsed.records
            : {};

        const incomingStudied =
          parsed.studiedAuthors && typeof parsed.studiedAuthors === 'object'
            ? parsed.studiedAuthors
            : {};

        const incomingExtra = Array.isArray(parsed.extraAuthorSeeds)
          ? parsed.extraAuthorSeeds.filter(
              (s): s is AuthorSeed =>
                Boolean(s && typeof s.id === 'string' && typeof s.wikiTitle === 'string')
            )
          : [];

        const mergedRecords = { ...records, ...incomingRecords };

        setRecords(mergedRecords);
        setStudiedAuthors((prev) => ({ ...prev, ...incomingStudied }));
        if (incomingExtra.length > 0) {
          setExtraAuthorSeeds((prev) => {
            const seen = new Set(prev.map((s) => s.wikiTitle));
            const unique = incomingExtra.filter((s) => !seen.has(s.wikiTitle));
            return [...unique, ...prev];
          });
        }

        if (Array.isArray(parsed.savedInquiries)) {
          const validInq = parsed.savedInquiries.filter(
            (i): i is HistoricalInquiry =>
              Boolean(i && typeof i.id === 'string' && typeof i.question === 'string')
          );
          if (validInq.length > 0) {
            setSavedInquiries((prev) => {
              let next = [...prev];
              for (const item of validInq) {
                next = upsertSavedInquiry(next, item);
              }
              return next;
            });
          }
        }

        setDiscoveredQuotes((prev) => {
          const seenIds = new Set(prev.map((q) => q.id));
          const merged = [
            ...incomingQuotes.filter((q) => !seenIds.has(q.id)),
            ...prev,
          ];
          return pruneDiscoveredHistory(merged, mergedRecords);
        });

        return { ok: true, importedCount: incomingQuotes.length };
      } catch {
        return {
          ok: false,
          importedCount: 0,
          error: 'Impossibile leggere il JSON: verifica che il file non sia danneggiato.',
        };
      }
    },
    [records]
  );

  const clearAllLocalData = useCallback(async () => {
    await clearApiCache();
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.startsWith('mq_') || key === 'memorable_quotes_theme')
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    setDiscoveredQuotes([]);
    setRecords({});
    setStudiedAuthors({});
    setExtraAuthorSeeds([]);
    setRecentSearches([]);
    setSavedInquiries([]);
  }, []);

  const stats = useMemo(() => {
    const favoritesCount = discoveredQuotes.filter(
      (q) => records[q.id]?.favorite
    ).length;
    const notesCount = discoveredQuotes.filter(
      (q) => (records[q.id]?.note ?? '').trim().length > 0
    ).length;
    const studiedAuthorsCount = allAuthorSeeds.filter(
      (a) => studiedAuthors[a.id]
    ).length;

    return {
      discoveredCount: discoveredQuotes.length,
      favoritesCount,
      notesCount,
      studiedAuthorsCount,
      totalAuthorsCount: allAuthorSeeds.length,
    };
  }, [discoveredQuotes, records, allAuthorSeeds, studiedAuthors]);

  return {
    discoveredQuotes,
    allAuthorSeeds,
    extraAuthorSeeds,
    records,
    studiedAuthors,
    recentSearches,
    savedInquiries,
    stats,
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
  };
}

import { AuthorSeed } from '../data/seeds';
import { HistoricalInquiry, Quote, UserQuoteRecord } from '../core/types';
import { upsertSavedInquiry } from '../core/inquiryHelpers';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const SAVED_INQUIRY_NOTE_PREFIX = '__mq_inq__:';

/**
 * Schema rigoroso della tabella public.mq_user_state (esattamente 8 colonne, zero errori 42703).
 */
export const MQ_USER_STATE_COLUMNS = [
  'user_id',
  'favorites',
  'personal_notes',
  'custom_quotes',
  'custom_atlas_authors',
  'studied_authors',
  'recent_searches',
  'updated_at',
] as const;

export const MQ_USER_STATE_SELECT = MQ_USER_STATE_COLUMNS.join(',');

export interface MqUserStateRow {
  user_id: string;
  favorites: string[];
  personal_notes: Record<string, string>;
  custom_quotes: Quote[];
  custom_atlas_authors: AuthorSeed[];
  studied_authors: Record<string, boolean>;
  recent_searches: string[];
  updated_at: string;
}

export interface LocalSyncSnapshot {
  discoveredQuotes: Quote[];
  records: Record<string, UserQuoteRecord>;
  studiedAuthors: Record<string, boolean>;
  extraAuthorSeeds: AuthorSeed[];
  recentSearches: string[];
  savedInquiries?: HistoricalInquiry[];
}

export interface MergedSyncResult {
  discoveredQuotes: Quote[];
  records: Record<string, UserQuoteRecord>;
  studiedAuthors: Record<string, boolean>;
  extraAuthorSeeds: AuthorSeed[];
  recentSearches: string[];
  savedInquiries: HistoricalInquiry[];
}

export interface CloudSyncResponse<T = null> {
  ok: boolean;
  data?: T;
  errorCode?: string;
  errorMessage?: string;
}

function normalizeStudiedMap(raw: unknown): Record<string, boolean> {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out: Record<string, boolean> = {};
    for (const item of raw) {
      if (typeof item === 'string' && item.trim()) {
        out[item.trim()] = true;
      }
    }
    return out;
  }
  if (typeof raw === 'object') {
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v) out[k] = true;
    }
    return out;
  }
  return {};
}

function normalizeFavoritesArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && item.trim()) {
      set.add(item.trim());
    } else if (
      item &&
      typeof item === 'object' &&
      typeof (item as { id?: unknown }).id === 'string'
    ) {
      set.add((item as { id: string }).id);
    }
  }
  return Array.from(set);
}

function normalizeNotesMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim().length > 0) {
      out[k] = v;
    }
  }
  return out;
}

function normalizeStringList(raw: unknown, limit = 20): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const clean = item.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        out.push(clean);
      }
    }
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Costruisce il payload esatto per public.mq_user_state contenente
 * ESCLUSIVAMENTE le 8 colonne valide dello schema SQL.
 */
export function buildMqUserStatePayload(
  userId: string,
  snapshot: LocalSyncSnapshot,
  nowIso = new Date().toISOString()
): MqUserStateRow {
  const favorites = Object.values(snapshot.records)
    .filter((rec) => rec.favorite)
    .map((rec) => rec.quoteId);

  const personal_notes: Record<string, string> = {};
  for (const rec of Object.values(snapshot.records)) {
    if (rec.note && rec.note.trim().length > 0) {
      personal_notes[rec.quoteId] = rec.note;
    }
  }

  // Serializza le inchieste salvate dentro la colonna JSONB esistente personal_notes
  // senza aggiungere alcuna nuova colonna allo schema SQL (rigorosamente 8 colonne).
  for (const inq of snapshot.savedInquiries ?? []) {
    if (inq && inq.id && inq.question) {
      personal_notes[`${SAVED_INQUIRY_NOTE_PREFIX}${inq.id}`] =
        JSON.stringify(inq);
    }
  }

  const custom_quotes = snapshot.discoveredQuotes.filter((q) =>
    Boolean(q.isCustom)
  );

  const studied_authors: Record<string, boolean> = {};
  for (const [authorId, studied] of Object.entries(snapshot.studiedAuthors)) {
    if (studied) studied_authors[authorId] = true;
  }

  const recent_searches = normalizeStringList(snapshot.recentSearches, 20);

  return {
    user_id: userId,
    favorites: Array.from(new Set(favorites)),
    personal_notes,
    custom_quotes,
    custom_atlas_authors: snapshot.extraAuthorSeeds,
    studied_authors,
    recent_searches,
    updated_at: nowIso,
  };
}

/**
 * Merge non distruttivo tra stato locale (localStorage) e stato Cloud (Supabase):
 * nessun preferito, nota personale, citazione manuale, autore aggiunto o autore studiato
 * viene mai perso durante il login o il multi-dispositivo.
 */
export function mergeLocalAndCloudState(
  local: LocalSyncSnapshot,
  cloudRaw: Partial<MqUserStateRow> | null | undefined
): MergedSyncResult {
  if (!cloudRaw) {
    return {
      discoveredQuotes: local.discoveredQuotes,
      records: local.records,
      studiedAuthors: local.studiedAuthors,
      extraAuthorSeeds: local.extraAuthorSeeds,
      recentSearches: normalizeStringList(local.recentSearches, 20),
      savedInquiries: local.savedInquiries ?? [],
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  const cloudFavs = normalizeFavoritesArray(cloudRaw.favorites);
  const rawCloudNotes = normalizeNotesMap(cloudRaw.personal_notes);
  const cloudNotes: Record<string, string> = {};
  const cloudSavedInquiries: HistoricalInquiry[] = [];

  for (const [key, val] of Object.entries(rawCloudNotes)) {
    if (key.startsWith(SAVED_INQUIRY_NOTE_PREFIX)) {
      try {
        const parsed = JSON.parse(val) as HistoricalInquiry;
        if (parsed && typeof parsed.id === 'string' && typeof parsed.question === 'string') {
          cloudSavedInquiries.push(parsed);
        }
      } catch {
        // ignore malformed entry
      }
    } else {
      cloudNotes[key] = val;
    }
  }
  const cloudCustomQuotes = Array.isArray(cloudRaw.custom_quotes)
    ? cloudRaw.custom_quotes.filter(
        (q): q is Quote =>
          Boolean(
            q && typeof q.id === 'string' && typeof q.italianText === 'string'
          )
      )
    : [];
  const cloudCustomAuthors = Array.isArray(cloudRaw.custom_atlas_authors)
    ? cloudRaw.custom_atlas_authors.filter(
        (a): a is AuthorSeed =>
          Boolean(
            a && typeof a.id === 'string' && typeof a.wikiTitle === 'string'
          )
      )
    : [];
  const cloudStudied = normalizeStudiedMap(cloudRaw.studied_authors);
  const cloudSearches = normalizeStringList(cloudRaw.recent_searches, 20);

  // 1. Unione non distruttiva delle citazioni (custom cloud + locali)
  const quoteMap = new Map<string, Quote>();
  for (const q of local.discoveredQuotes) {
    quoteMap.set(q.id, q);
  }
  for (const cq of cloudCustomQuotes) {
    if (!quoteMap.has(cq.id)) {
      quoteMap.set(cq.id, { ...cq, isCustom: true });
    }
  }
  const mergedDiscoveredQuotes = Array.from(quoteMap.values());

  // 2. Unione non distruttiva di preferiti e note personali
  const mergedRecords: Record<string, UserQuoteRecord> = {};
  const allQuoteIds = new Set<string>([
    ...Object.keys(local.records),
    ...cloudFavs,
    ...Object.keys(cloudNotes),
    ...cloudCustomQuotes.map((q) => q.id),
  ]);

  const cloudFavSet = new Set(cloudFavs);

  for (const qId of allQuoteIds) {
    const localRec = local.records[qId];
    const localNote = (localRec?.note ?? '').trim();
    const cloudNote = (cloudNotes[qId] ?? '').trim();

    let mergedNote = localNote;
    if (!localNote && cloudNote) {
      mergedNote = cloudNote;
    } else if (localNote && cloudNote && localNote !== cloudNote) {
      if (localNote.includes(cloudNote)) {
        mergedNote = localNote;
      } else if (cloudNote.includes(localNote)) {
        mergedNote = cloudNote;
      } else {
        mergedNote = `${localNote}\n---\n${cloudNote}`;
      }
    }

    mergedRecords[qId] = {
      quoteId: qId,
      unlocked: true,
      favorite: Boolean(localRec?.favorite || cloudFavSet.has(qId)),
      note: mergedNote,
      unlockedAt: localRec?.unlockedAt || today,
    };
  }

  // 3. Unione non distruttiva degli autori personalizzati
  const authorSeen = new Set<string>();
  const mergedExtraAuthors: AuthorSeed[] = [];
  for (const seed of [...local.extraAuthorSeeds, ...cloudCustomAuthors]) {
    const key = seed.wikiTitle || seed.id;
    if (!authorSeen.has(key)) {
      authorSeen.add(key);
      mergedExtraAuthors.push(seed);
    }
  }

  // 4. Unione non distruttiva degli autori studiati
  const mergedStudied: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(local.studiedAuthors)) {
    if (v) mergedStudied[k] = true;
  }
  for (const [k, v] of Object.entries(cloudStudied)) {
    if (v) mergedStudied[k] = true;
  }

  // 5. Unione ricerche recenti (max 20)
  const mergedSearches = normalizeStringList(
    [...local.recentSearches, ...cloudSearches],
    20
  );

  // 6. Unione non distruttiva delle inchieste salvate
  let mergedSavedInquiries: HistoricalInquiry[] = [...(local.savedInquiries ?? [])];
  for (const cloudInq of cloudSavedInquiries) {
    mergedSavedInquiries = upsertSavedInquiry(mergedSavedInquiries, cloudInq);
  }

  return {
    discoveredQuotes: mergedDiscoveredQuotes,
    records: mergedRecords,
    studiedAuthors: mergedStudied,
    extraAuthorSeeds: mergedExtraAuthors,
    recentSearches: mergedSearches,
    savedInquiries: mergedSavedInquiries,
  };
}

export async function pullCloudUserState(
  userId: string
): Promise<CloudSyncResponse<Partial<MqUserStateRow> | null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, errorCode: 'NO_CONFIG', errorMessage: 'Cloud disabilitato' };
  }
  try {
    const { data, error } = await supabase
      .from('mq_user_state')
      .select(MQ_USER_STATE_SELECT)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        errorCode: error.code || 'SYNC_READ_ERR',
        errorMessage: error.message,
      };
    }

    return {
      ok: true,
      data: (data as Partial<MqUserStateRow> | null) ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'NETWORK',
      errorMessage:
        err instanceof Error ? err.message : 'Errore di rete in lettura',
    };
  }
}

export async function pushCloudUserState(
  userId: string,
  snapshot: LocalSyncSnapshot
): Promise<CloudSyncResponse<MqUserStateRow>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, errorCode: 'NO_CONFIG', errorMessage: 'Cloud disabilitato' };
  }
  try {
    const payload = buildMqUserStatePayload(userId, snapshot);
    const { error } = await supabase
      .from('mq_user_state')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) {
      return {
        ok: false,
        errorCode: error.code || 'SYNC_WRITE_ERR',
        errorMessage: error.message,
      };
    }

    return { ok: true, data: payload };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'NETWORK',
      errorMessage:
        err instanceof Error ? err.message : 'Errore di rete in salvataggio',
    };
  }
}

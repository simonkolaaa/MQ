import { EntityKind, EpochId, StudyChapter } from './types';
import type { AuthorSeed } from '../data/seeds';

export interface WikiSectionItem {
  title: string;
  content: string;
  fullContent?: string;
}

const EXCLUDED_SECTION_TITLE_RE =
  /^(note|bibliografia|voci correlate|altri progetti|collegamenti esterni|filmografia|discografia|onorificenze|edizioni|fonti|riferimenti|galleria|galleria d['’]immagini|opere tradotte|traduzioni|pubblicazioni|riconoscimenti|premi e riconoscimenti|albero genealogico|curiosit[aà]\s*minori)$/i;

const PERSON_DESCRIPTION_RE =
  /\b(filosof[oa]|scrittor|scrittrice|poet[ae]|drammaturg|pittor|scultor|architett|storic[oa]|politic[oa]|statist|scienziat|fisic[oa]|matematic[oa]|biolog[oa]|astron[oa]|imperator|re\b|regina|generale|condottier|magistrat|giurist|economist|giornalist|psicoanalist|neurolog|teolog|umanist|saggist|romanzier|composit|regista|rivoluzionari|inventore|esplorator|medico|avvocat|senator|console|dittator)\b/i;

const NON_PERSON_RE =
  /\b(mito|mitologi|leggend|isola|citt[aà]|stato|impero|regno|battagli|guerra|rivoluzion|trattato|teoria|fenomeno|evento|movimento|corrente|epoca|periodo|era\b|pianeta|stelle|galassia|universo|costellazione|monumento|opera|romanzo|poema|tragedia|film|libro|scuola|filosofia|religione|concetto|principio|legge|malattia|pandemia|catastrofe|luogo|regione|monte|fiume|mare|oceano|continente|civilt[aà])\b/i;

/**
 * Classifica una voce cercata su Wikipedia per evitare etichette rigide da biografia
 * ("Chi era davvero...", "Il Ritratto in Breve") su luoghi, miti, eventi o concetti.
 */
export function classifyWikiEntity(
  title: string,
  description: string,
  extract: string
): EntityKind {
  const desc = (description || '').toLowerCase();
  const intro = (extract || '').slice(0, 320).toLowerCase();
  const combined = `${title.toLowerCase()} ${desc} ${intro}`;

  // Se la descrizione dice chiaramente che è un luogo/mito/evento/concetto, ha priorità
  if (/\b(mito|mitologi|leggend|divinit[aà]|creatura)/i.test(desc)) {
    return 'myth';
  }
  if (/\b(battagli|guerra|rivoluzion|evento|crisi|scandalo|processo|incidente|disastro|pandemia|caduta|scoperta)/i.test(desc)) {
    return 'event';
  }
  if (/\b(citt[aà]|isola|stato|regione|monte|fiume|mare|luogo|impero|regno|monumento|tempio|civilt[aà])/i.test(desc)) {
    return 'place';
  }
  if (PERSON_DESCRIPTION_RE.test(desc)) {
    return 'person';
  }

  // Indizio forte di persona nell'incipit Wikipedia: "è stato un/una ...", "(Luogo, 1800 – Luogo, 1870)"
  const hasLifeSpanPattern =
    /\([^)]*\b\d{1,4}\s*(?:a\.c\.|d\.c\.)?\s*[–-]\s*[^)]*\d{1,4}/i.test(intro) ||
    /\b(è stato un|è stata una|fu un|fu una|nacque a|nato a|nata a)\b/i.test(
      intro
    );

  if (hasLifeSpanPattern && !NON_PERSON_RE.test(desc)) {
    return 'person';
  }

  if (/\b(mito|mitologi|leggend|atlantide|olimpo|troia)/i.test(combined)) {
    return 'myth';
  }
  if (/\b(battagli|guerra|rivoluzion|rivolta|attentato|trattato|congiura)/i.test(combined)) {
    return 'event';
  }
  if (/\b(citt[aà]|isola|regione|stato|impero|capitale|continente|paese)/i.test(combined)) {
    return 'place';
  }

  return 'concept';
}

export function getEntityKindLabel(kind: EntityKind): string {
  switch (kind) {
    case 'person':
      return 'Personaggio Storico';
    case 'place':
      return 'Luogo & Civiltà';
    case 'myth':
      return 'Mito & Leggenda';
    case 'event':
      return 'Evento Storico';
    case 'concept':
      return 'Concetto, Opera o Scienza';
  }
}

export interface EpochSuggestion {
  epochId: EpochId;
  subfolderId: string;
  sortYear: number;
  yearBadge: string;
}

const DEFAULT_SUBFOLDER_BY_EPOCH: Record<EpochId, string> = {
  origini_cosmo: 'big-bang-mito-logos',
  antichita: 'atene-classica-tragedia',
  tardo_antico_medioevo: 'amor-cortese-stilnovo',
  moderna: 'rivoluzione-scientifica-razionalismo',
  illuminismo_ottocento: 'illuminismo-criticismo',
  contemporanea: 'novecento-satira-potere-repubblica',
  biblico: 'tardo-antico-patristica',
};

export function getDefaultSubfolderForEpoch(epochId: EpochId): string {
  return DEFAULT_SUBFOLDER_BY_EPOCH[epochId] || 'novecento-satira-potere-repubblica';
}

/**
 * Suggerisce automaticamente l'Era storica più coerente a partire da titolo/descrizione/incipit Wikipedia.
 * L'utente può comunque modificarla nel selettore prima di confermare "+ Aggiungi alla Storia".
 */
export function suggestEpochForWikiEntry(
  title: string,
  description: string,
  extract: string
): EpochSuggestion {
  const hay = `${title} ${description} ${extract.slice(0, 400)}`.toLowerCase();

  if (
    /big bang|miliardi di anni|cosmo primordial|preistoria|paleolitico|neolitico|mito|mitologia|atlantide|mesopotamia|sumer|egizio|faraon/i.test(
      hay
    )
  ) {
    return {
      epochId: 'origini_cosmo',
      subfolderId: getDefaultSubfolderForEpoch('origini_cosmo'),
      sortYear: -900,
      yearBadge: 'Origini & Mito',
    };
  }

  // Cerca anni a.C.
  const bcMatch = hay.match(/\b(\d{1,4})\s*a\.c\./i);
  if (bcMatch) {
    const yr = -Math.abs(Number(bcMatch[1]));
    return {
      epochId: yr <= -750 ? 'origini_cosmo' : 'antichita',
      subfolderId: getDefaultSubfolderForEpoch(
        yr <= -750 ? 'origini_cosmo' : 'antichita'
      ),
      sortYear: yr,
      yearBadge: `${Math.abs(yr)} a.C.`,
    };
  }

  if (
    /antica grecia|antica roma|impero romano|repubblica romana|ellenist|presocratic/i.test(
      hay
    )
  ) {
    return {
      epochId: 'antichita',
      subfolderId: getDefaultSubfolderForEpoch('antichita'),
      sortYear: -200,
      yearBadge: 'Antichità Classica',
    };
  }

  // Cerca anni d.C. / moderni (300..2026)
  const years = Array.from(hay.matchAll(/\b(1\d{3}|20[0-2]\d|[3-9]\d{2})\b/g))
    .map((m) => Number(m[1]))
    .filter((y) => y >= 300 && y <= 2026);

  if (years.length > 0) {
    const refYear = years[0];
    if (refYear < 1400) {
      return {
        epochId: 'tardo_antico_medioevo',
        subfolderId: getDefaultSubfolderForEpoch('tardo_antico_medioevo'),
        sortYear: refYear,
        yearBadge: `${refYear} AD`,
      };
    }
    if (refYear < 1700) {
      return {
        epochId: 'moderna',
        subfolderId: getDefaultSubfolderForEpoch('moderna'),
        sortYear: refYear,
        yearBadge: `${refYear} AD`,
      };
    }
    if (refYear < 1900) {
      return {
        epochId: 'illuminismo_ottocento',
        subfolderId: getDefaultSubfolderForEpoch('illuminismo_ottocento'),
        sortYear: refYear,
        yearBadge: `${refYear} AD`,
      };
    }
    return {
      epochId: 'contemporanea',
      subfolderId: getDefaultSubfolderForEpoch('contemporanea'),
      sortYear: refYear,
      yearBadge: `${refYear} AD`,
    };
  }

  if (/medioevo|medievale|feudale|crociat|bizantin/i.test(hay)) {
    return {
      epochId: 'tardo_antico_medioevo',
      subfolderId: getDefaultSubfolderForEpoch('tardo_antico_medioevo'),
      sortYear: 1200,
      yearBadge: 'Medioevo',
    };
  }
  if (/rinascimento|seicento|cinquecento|riforma/i.test(hay)) {
    return {
      epochId: 'moderna',
      subfolderId: getDefaultSubfolderForEpoch('moderna'),
      sortYear: 1550,
      yearBadge: 'Età Moderna',
    };
  }
  if (/illuminismo|ottocento|romanticismo|rivoluzione industriale/i.test(hay)) {
    return {
      epochId: 'illuminismo_ottocento',
      subfolderId: getDefaultSubfolderForEpoch('illuminismo_ottocento'),
      sortYear: 1820,
      yearBadge: '’700 – ’800',
    };
  }

  return {
    epochId: 'contemporanea',
    subfolderId: getDefaultSubfolderForEpoch('contemporanea'),
    sortYear: 1950,
    yearBadge: 'Età Contemporanea',
  };
}

function normalizeForDedupe(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isDuplicateParagraph(a: string, b: string): boolean {
  const na = normalizeForDedupe(a);
  const nb = normalizeForDedupe(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const prefixLen = Math.min(90, na.length, nb.length);
  if (prefixLen >= 45 && na.slice(0, prefixLen) === nb.slice(0, prefixLen)) {
    return true;
  }
  if (na.length >= 60 && nb.includes(na.slice(0, 75))) return true;
  if (nb.length >= 60 && na.includes(nb.slice(0, 75))) return true;
  return false;
}

export function cleanWikipediaSectionText(raw: string): string {
  return (raw || '')
    .replace(/\[\d+\]/g, '')
    .replace(/\[(?:senza fonte|citazione necessaria|modifica[^\]]*|chiarire|non chiaro)\]/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildWikipediaSectionUrl(
  wikiTitle: string,
  sectionTitle?: string
): string {
  const base = `https://it.wikipedia.org/wiki/${wikiTitle}`;
  if (!sectionTitle || /^panoramica|profilo|il fatto chiave/i.test(sectionTitle)) {
    return base;
  }
  const anchor = encodeURIComponent(sectionTitle.trim().replace(/\s+/g, '_'));
  return `${base}#${anchor}`;
}

/**
 * Costruisce tappe di studio deduplicate e con etichette coerenti (Persona vs Luogo/Mito/Evento):
 * - Tappa 1 = Panoramica & Definizione (o Profilo & Pensiero per autori curati)
 * - Tappe 2..N = Sezioni reali e distinte da Wikipedia IT (mai duplicate con Tappa 1,
 *   mai sezioni tecniche come Note/Bibliografia/Voci correlate).
 */
export function buildDeduplicatedStudyChapters(params: {
  seed: AuthorSeed;
  entityKind: EntityKind;
  summaryExtract: string;
  sections: WikiSectionItem[];
  eventSections?: WikiSectionItem[];
}): StudyChapter[] {
  const { seed, entityKind, summaryExtract, sections, eventSections = [] } =
    params;

  const isDynamicWikiEntry =
    seed.id.startsWith('wiki-') ||
    seed.id.startsWith('disc-') ||
    Boolean(seed.isUserAdded);

  const cleanIntro = cleanWikipediaSectionText(
    summaryExtract || seed.satiricalHook || ''
  );

  // Tappa 1: etichetta intelligente (mai "Dietro il Mito: Chi era davvero..." su non-persone!)
  const step1Title =
    entityKind === 'person' && !isDynamicWikiEntry
      ? `Profilo & Pensiero: ${seed.name}`
      : 'Panoramica & Definizione';

  const curatedIntroParts =
    !isDynamicWikiEntry && entityKind === 'person'
      ? [
          seed.satiricalHook,
          seed.connectionNote &&
          !/voce aggiunta alla linea del tempo/i.test(seed.connectionNote)
            ? seed.connectionNote
            : '',
        ].filter(Boolean)
      : [cleanIntro || seed.satiricalHook];

  const step1Preview = curatedIntroParts.join('\n\n').trim();
  const step1Full =
    cleanIntro && cleanIntro.length > step1Preview.length
      ? cleanIntro
      : step1Preview;

  const chapters: StudyChapter[] = [
    {
      chapterNumber: 1,
      title: step1Title,
      content: step1Preview,
      fullContent: step1Full,
      wikiTitle: seed.wikiTitle,
      wikiSectionUrl: buildWikipediaSectionUrl(seed.wikiTitle),
    },
  ];

  const seenBodies: string[] = [step1Preview, cleanIntro];

  // Tappe 2..N: SOLO sezioni reali dell'articolo Wikipedia (escluso l'intro e le sezioni tecniche)
  for (const sec of sections) {
    const secTitle = (sec.title || '').trim();
    const secPreview = cleanWikipediaSectionText(sec.content || '');
    const secFull = cleanWikipediaSectionText(
      sec.fullContent || sec.content || ''
    );

    if (!secTitle || secPreview.length < 40) continue;
    if (EXCLUDED_SECTION_TITLE_RE.test(secTitle)) continue;
    if (/^(il ritratto in breve|panoramica|introduzione)$/i.test(secTitle)) {
      continue;
    }

    if (seenBodies.some((prev) => isDuplicateParagraph(prev, secPreview))) {
      continue;
    }

    seenBodies.push(secPreview);
    chapters.push({
      chapterNumber: chapters.length + 1,
      title: secTitle,
      content: secPreview,
      fullContent: secFull,
      wikiTitle: seed.wikiTitle,
      wikiSectionTitle: secTitle,
      wikiSectionUrl: buildWikipediaSectionUrl(seed.wikiTitle, secTitle),
    });

    if (chapters.length >= 5) break;
  }

  // Per autori curati del catalogo con evento storico distinto, aggiunge il contesto chiave se non duplicato
  if (
    !isDynamicWikiEntry &&
    eventSections.length > 0 &&
    chapters.length < 6
  ) {
    const evBody = cleanWikipediaSectionText(eventSections[0].content || '');
    const evFull = cleanWikipediaSectionText(
      eventSections[0].fullContent || eventSections[0].content || ''
    );
    if (
      evBody.length >= 50 &&
      !seenBodies.some((prev) => isDuplicateParagraph(prev, evBody))
    ) {
      chapters.push({
        chapterNumber: chapters.length + 1,
        title: `Il Contesto Chiave: ${seed.historicalEventLabel}`,
        content: evBody,
        fullContent: evFull,
        wikiTitle: seed.historicalEventWiki || seed.wikiTitle,
        wikiSectionUrl: buildWikipediaSectionUrl(
          seed.historicalEventWiki || seed.wikiTitle
        ),
      });
    }
  }

  return chapters;
}

/**
 * Aggiunge o aggiorna una voce utente in custom_atlas_authors prevenendo duplicati
 * (per id o wikiTitle normalizzato).
 */
export function upsertCustomAtlasEntry(
  existing: AuthorSeed[],
  entry: AuthorSeed
): AuthorSeed[] {
  const normWiki = entry.wikiTitle.trim().toLowerCase();
  const stamped: AuthorSeed = {
    ...entry,
    isUserAdded: true,
    subfolderId:
      entry.subfolderId || getDefaultSubfolderForEpoch(entry.epochId),
  };

  const idx = existing.findIndex(
    (s) =>
      s.id === stamped.id ||
      s.wikiTitle.trim().toLowerCase() === normWiki
  );

  if (idx >= 0) {
    const copy = [...existing];
    copy[idx] = stamped;
    return copy;
  }
  return [stamped, ...existing];
}

/**
 * Rimuove in modo pulito una voce aggiunta dall'utente da custom_atlas_authors.
 */
export function removeCustomAtlasEntry(
  existing: AuthorSeed[],
  idOrWikiTitle: string
): AuthorSeed[] {
  const target = idOrWikiTitle.trim().toLowerCase();
  return existing.filter(
    (s) =>
      s.id.toLowerCase() !== target &&
      s.wikiTitle.trim().toLowerCase() !== target
  );
}

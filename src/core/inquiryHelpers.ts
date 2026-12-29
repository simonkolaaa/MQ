import { HistoricalInquiry, InquiryStep } from './types';
import {
  buildWikipediaSectionUrl,
  cleanWikipediaSectionText,
  WikiSectionItem,
} from './studySteps';

const EXCLUDED_INQUIRY_SECTION_RE =
  /^(note|bibliografia|voci correlate|altri progetti|collegamenti esterni|filmografia|discografia|onorificenze|edizioni|fonti|riferimenti|galleria|galleria d['’]immagini|il ritratto in breve|introduzione|panoramica|nella cultura di massa minori)$/i;

function normalizeInquiryText(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isNearDuplicate(a: string, b: string): boolean {
  const na = normalizeInquiryText(a);
  const nb = normalizeInquiryText(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const len = Math.min(85, na.length, nb.length);
  if (len >= 45 && na.slice(0, len) === nb.slice(0, len)) return true;
  if (na.length >= 65 && nb.includes(na.slice(0, 75))) return true;
  if (nb.length >= 65 && na.includes(nb.slice(0, 75))) return true;
  return false;
}

function trimClean(text: string, maxChars: number): string {
  const clean = cleanWikipediaSectionText(text).replace(/\s+/g, ' ').trim();
  if (!clean || clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastStop = Math.max(
    cut.lastIndexOf('. '),
    cut.lastIndexOf('? '),
    cut.lastIndexOf('! ')
  );
  if (lastStop > maxChars * 0.55) {
    return cut.slice(0, lastStop + 1).trim();
  }
  return `${cut.trim()}…`;
}

/**
 * Costruisce tappe/sezioni deduplicate per un'inchiesta storica o cercata live su Wikipedia IT:
 * - Nessuna duplicazione tra Panoramica & Cause e le sezioni reali dell'articolo
 * - Esclude sezioni tecniche (Note, Bibliografia, Voci correlate, Altri progetti)
 * - Conserva `fullContent` e `wikiSectionUrl` per l'approfondimento interattivo
 */
export function buildDeduplicatedInquirySteps(params: {
  title: string;
  wikiTitle: string;
  summaryExtract: string;
  whyItHappened: string;
  sections: WikiSectionItem[];
}): InquiryStep[] {
  const { title, wikiTitle, summaryExtract, whyItHappened, sections } = params;
  const cleanSummary = cleanWikipediaSectionText(summaryExtract || '');
  const cleanWhy = cleanWikipediaSectionText(whyItHappened || '');

  const seenBodies: string[] = [cleanSummary, cleanWhy].filter(Boolean);
  const steps: InquiryStep[] = [];

  // Tappa 1: Panoramica & Cause (sintesi pulita, sempre distinta dalle sezioni seguenti)
  const overviewPreview = trimClean(
    cleanSummary || cleanWhy || `Ricostruzione storica e culturale di ${title}.`,
    440
  );
  const overviewFull =
    cleanSummary.length >= cleanWhy.length ? cleanSummary : cleanWhy;

  steps.push({
    stepNumber: 1,
    phaseTitle: 'Panoramica & Cause',
    chronology: 'Sezione 1',
    explanation: overviewPreview,
    fullContent: overviewFull || overviewPreview,
    wikiTitle,
    wikiSectionUrl: buildWikipediaSectionUrl(wikiTitle),
  });

  for (const sec of sections) {
    const secTitle = (sec.title || '').trim();
    const secPreview = trimClean(sec.content || '', 440);
    const secFull = cleanWikipediaSectionText(
      sec.fullContent || sec.content || ''
    );

    if (!secTitle || secPreview.length < 45) continue;
    if (EXCLUDED_INQUIRY_SECTION_RE.test(secTitle)) continue;
    if (seenBodies.some((prev) => isNearDuplicate(prev, secPreview))) continue;

    seenBodies.push(secPreview);
    steps.push({
      stepNumber: steps.length + 1,
      phaseTitle: secTitle,
      chronology: `Sezione ${steps.length + 1}`,
      explanation: secPreview,
      fullContent: secFull || secPreview,
      wikiTitle,
      wikiSectionTitle: secTitle,
      wikiSectionUrl: buildWikipediaSectionUrl(wikiTitle, secTitle),
    });

    if (steps.length >= 5) break;
  }

  return steps;
}

/**
 * Genera una "Morale della Storia" tematica e specifica per il fatto cercato su Wikipedia IT
 * (zero frasi template generiche).
 */
export function buildSpecificInquiryMoral(params: {
  title: string;
  description: string;
  extract: string;
}): string {
  const { title, description, extract } = params;
  const hay = `${title} ${description} ${extract.slice(0, 420)}`.toLowerCase();

  if (
    /troia|iliade|odissea|mito|mitolog|leggend|atlantide|achei|ulisse|achille/i.test(
      hay
    )
  ) {
    return `La vicenda di ${title} dimostra perché il mito sopravvive agli imperi: anche quando le mura crollano, il racconto trasforma ambizione, orgoglio e inganno in uno specchio permanente della condizione umana.`;
  }
  if (
    /cosmo|big bang|stelle|universo|atom|nucleare|quant|fisic|scienz|telescop|scoperta|spazio|luna|marte/i.test(
      hay
    )
  ) {
    return `Ciò che rende decisivo ${title} è la tensione tra scoperta e responsabilità: ogni salto della conoscenza espande i confini del possibile, ma impone alla società una maturità etica all’altezza dei nuovi strumenti.`;
  }
  if (
    /bolla|crisi|borsa|banca|moneta|econom|finanz|inflazion|mercato|tulipani|wall street/i.test(
      hay
    )
  ) {
    return `La lezione economica di ${title} è nitida: quando la fiducia collettiva si stacca dal valore reale, l’euforia accelera fino al punto di rottura — e il conto ricade sempre sull’economia reale.`;
  }
  if (
    /guerra|battaglia|assedio|conflitto|esercit|invasione|fronte|trattato|pace|cold war|guerra fredda/i.test(
      hay
    )
  ) {
    return `Osservare le radici di ${title} ricorda che i grandi conflitti raramente nascono da un solo episodio: esplodono quando alleanze rigide, paura reciproca e calcolo di prestigio tolgono spazio alla diplomazia.`;
  }
  if (
    /rivoluzione|congiura|colpo di stato|repubblica|impero|senato|costituzione|scandalo|dittatura|regime/i.test(
      hay
    )
  ) {
    return `Il caso di ${title} mostra la fragilità delle istituzioni quando perdono legittimità: la stabilità politica dura solo finché il potere resta controllabile e risponde ai bisogni concreti dei cittadini.`;
  }
  if (
    /peste|pandemia|epidemia|disastro|terremoto|naufragio|titanic|incidente|chernobyl|černobyl/i.test(
      hay
    )
  ) {
    return `L’eredità di ${title} sta nella differenza tra imprevisto e impreparazione: le grandi crisi non cambiano solo chi le subisce, ma ridisegnano sicurezza, fiducia pubblica e gestione del rischio per generazioni.`;
  }

  const descPart = description ? ` (${description})` : '';
  return `Rileggere ${title}${descPart} oltre la superficie degli eventi rivela come scelte individuali, vincoli materiali e narrazioni collettive producano conseguenze molto più lunghe dell’episodio che le ha innescate.`;
}

/**
 * Costruisce un approfondimento multi-paragrafo coerente per "La Morale della Storia".
 */
export function buildMoralDeepDiveParagraphs(
  inquiry: HistoricalInquiry
): string[] {
  const paragraphs: string[] = [inquiry.philosophicalTakeaway];

  if (inquiry.whyItHappened && inquiry.whyItHappened.trim().length > 20) {
    paragraphs.push(
      `Radice storica — ${inquiry.whyItHappened.trim()}`
    );
  }

  if (
    inquiry.presentRepercussions &&
    inquiry.presentRepercussions.trim().length > 20
  ) {
    paragraphs.push(
      `Eco nel presente — ${inquiry.presentRepercussions.trim()}`
    );
  }

  paragraphs.push(
    `Chiave di lettura — Mettendo in fila cause, svolte e conseguenze di «${inquiry.question}», emerge il filo rosso che lega la memoria del passato alle scelte del nostro tempo.`
  );

  return paragraphs;
}

/**
 * Normalizza chiave univoca di un'inchiesta per prevenire duplicati in Raccolta.
 */
export function getSavedInquiryKey(
  inquiry: Pick<HistoricalInquiry, 'id' | 'protagonistWikiTitle' | 'question'>
): string {
  if (
    !inquiry.id.startsWith('live-inq-') &&
    !inquiry.id.startsWith('saved-inq-')
  ) {
    return inquiry.id.trim().toLowerCase();
  }
  return (inquiry.protagonistWikiTitle || inquiry.question || inquiry.id)
    .trim()
    .toLowerCase();
}

export function isInquirySavedInList(
  saved: HistoricalInquiry[],
  candidate: Pick<HistoricalInquiry, 'id' | 'protagonistWikiTitle' | 'question'> | null
): boolean {
  if (!candidate) return false;
  const key = getSavedInquiryKey(candidate);
  return saved.some(
    (item) =>
      item.id === candidate.id || getSavedInquiryKey(item) === key
  );
}

/**
 * Salva o aggiorna un'inchiesta nella Raccolta prevenendo duplicati.
 */
export function upsertSavedInquiry(
  existing: HistoricalInquiry[],
  inquiry: HistoricalInquiry
): HistoricalInquiry[] {
  const key = getSavedInquiryKey(inquiry);
  const stableId = inquiry.id.startsWith('live-inq-')
    ? `saved-inq-${(inquiry.protagonistWikiTitle || inquiry.question)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}`
    : inquiry.id;

  const normalized: HistoricalInquiry = {
    ...inquiry,
    id: stableId,
    sourceUrl:
      inquiry.sourceUrl ||
      (inquiry.protagonistWikiTitle
        ? `https://it.wikipedia.org/wiki/${inquiry.protagonistWikiTitle}`
        : undefined),
  };

  const idx = existing.findIndex(
    (item) =>
      item.id === normalized.id ||
      item.id === inquiry.id ||
      getSavedInquiryKey(item) === key
  );

  if (idx >= 0) {
    const copy = [...existing];
    copy[idx] = normalized;
    return copy;
  }
  return [normalized, ...existing];
}

/**
 * Rimuove in modo pulito un'inchiesta salvata dalla Raccolta.
 */
export function removeSavedInquiryFromList(
  existing: HistoricalInquiry[],
  idOrKey: string
): HistoricalInquiry[] {
  const target = idOrKey.trim().toLowerCase();
  return existing.filter(
    (item) =>
      item.id.toLowerCase() !== target &&
      getSavedInquiryKey(item) !== target &&
      item.question.trim().toLowerCase() !== target
  );
}

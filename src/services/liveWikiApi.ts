import {
  AuthorSeed,
  AUTHOR_SEEDS,
  InquirySeed,
  SacredSeed,
  WikiDiscoveryCategory,
} from '../data/seeds';
import {
  AuthorProfile,
  FamousWork,
  HistoricalInquiry,
  InquiryStep,
  Quote,
  StudyChapter,
} from '../core/types';
import {
  clearApiCache,
  getCachedApiValue,
  setCachedApiValue,
} from './apiCache';
import {
  buildDeduplicatedStudyChapters,
  buildWikipediaSectionUrl,
  classifyWikiEntity,
  cleanWikipediaSectionText,
  suggestEpochForWikiEntry,
  WikiSectionItem,
} from '../core/studySteps';
import {
  buildDeduplicatedInquirySteps,
  buildSpecificInquiryMoral,
} from '../core/inquiryHelpers';

export { clearApiCache };

export const API_FETCH_TIMEOUT_MS = 7000;

/**
 * Wrapper fetch unificato con AbortController e timeout (default 7s)
 * per tutte le 6 API pubbliche.
 */
export async function fetchWithTimeout(
  url: string,
  timeoutMs = API_FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export interface WikiSummary {
  title: string;
  description: string;
  extract: string;
  thumbnailUrl: string;
}

async function fetchFallbackPortrait(wikiTitle: string): Promise<string> {
  try {
    const itUrl = `https://it.wikipedia.org/w/api.php?action=query&titles=${wikiTitle}&prop=pageimages&piprop=thumbnail|original&pithumbsize=500&redirects=1&format=json&origin=*`;
    const itRes = await fetchWithTimeout(itUrl);
    if (itRes.ok) {
      const itData = await itRes.json();
      const pages = itData?.query?.pages || {};
      const page = Object.values(pages)[0] as
        | { thumbnail?: { source?: string }; original?: { source?: string } }
        | undefined;
      const found = page?.thumbnail?.source || page?.original?.source;
      if (found) return found;
    }
  } catch {
    // ignore timeout/network
  }
  return '';
}

export async function fetchWikipediaSummary(
  wikiTitle: string
): Promise<WikiSummary> {
  const cacheKey = `wp_sum_${wikiTitle}`;
  const cached = await getCachedApiValue<WikiSummary>(cacheKey);
  if (cached && cached.extract) return cached;

  try {
    const res = await fetchWithTimeout(
      `https://it.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`
    );
    if (!res.ok) throw new Error('Summary non disponibile');
    const data = await res.json();

    let thumbnailUrl: string =
      data.thumbnail?.source || data.originalimage?.source || '';

    if (!thumbnailUrl) {
      thumbnailUrl = await fetchFallbackPortrait(wikiTitle);
    }

    const summary: WikiSummary = {
      title: data.title || decodeURIComponent(wikiTitle.replace(/_/g, ' ')),
      description: data.description || 'Protagonista della storia e del pensiero',
      extract: data.extract || '',
      thumbnailUrl,
    };
    if (summary.extract) {
      await setCachedApiValue(cacheKey, summary);
    }
    return summary;
  } catch {
    return {
      title: decodeURIComponent(wikiTitle.replace(/_/g, ' ')),
      description: 'Protagonista della storia e della filosofia',
      extract: '',
      thumbnailUrl: '',
    };
  }
}

export function cleanWikiHtmlText(htmlSnippet: string): string {
  return htmlSnippet
    .replace(/<ul[\s\S]*?<\/ul>/gi, ' ')
    .replace(/<sup[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#160;|&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\[\d+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedWikiquoteItem {
  text: string;
  sourceNote: string;
}

const NOISE_QUOTE_RE =
  /^(citato in|vedi anche|voci correlate|isbn|edizione|traduzione di|opere|bibliografia|note|alessandro|francesco|giovanni\s+\d|categoria:|altri progetti|collegamenti esterni)/i;

/**
 * Parser difensivo HTML per Wikiquote:
 * usa DOMParser quando disponibile (resistente a variazioni di nesting/classi),
 * con fallback regex sicuro per ambienti Node/test.
 */
export function parseWikiquoteHtml(
  html: string,
  fallbackSource: string
): ParsedWikiquoteItem[] {
  if (!html || typeof html !== 'string') return [];

  const items: ParsedWikiquoteItem[] = [];

  const pushCandidate = (rawText: string, rawSource: string) => {
    const cleaned = rawText.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
    if (
      cleaned.length < 28 ||
      cleaned.length > 420 ||
      NOISE_QUOTE_RE.test(cleaned)
    ) {
      return;
    }

    let cleanQuote = cleaned;
    let sourceNote = rawSource.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();

    const trailingParen = cleaned.match(/^(.*?)\s*\(([^()]{3,90})\)\.?$/);
    if (trailingParen && trailingParen[1].length >= 25) {
      cleanQuote = trailingParen[1].trim();
      if (!sourceNote) {
        sourceNote = trailingParen[2].trim();
      }
    }

    if (!items.some((existing) => existing.text === cleanQuote)) {
      items.push({
        text: cleanQuote,
        sourceNote: sourceNote || fallbackSource,
      });
    }
  };

  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc
        .querySelectorAll(
          'table, .navbox, .toc, #toc, .catlinks, .mw-editsection, sup, style, script'
        )
        .forEach((el) => el.remove());

      const listItems = Array.from(doc.querySelectorAll('ul > li'));
      for (const li of listItems) {
        if (li.closest('ul ul')) continue;
        if (
          li.className &&
          /toclevel|nv-view|catlinks|gallerybox/i.test(li.className)
        ) {
          continue;
        }

        const nestedLi = li.querySelector('ul > li');
        const sourceNote = nestedLi?.textContent?.trim() || '';

        const clone = li.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('ul').forEach((u) => u.remove());
        const mainText = clone.textContent || '';

        pushCandidate(mainText, sourceNote);
        if (items.length >= 18) break;
      }

      if (items.length > 0) return items;
    } catch {
      // Fallback al parser regex
    }
  }

  const liRegex =
    /<li>([\s\S]*?(?:<ul>[\s\S]*?<\/ul>[\s\S]*?)?)<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = liRegex.exec(html)) !== null) {
    const rawLi = match[1];
    if (
      rawLi.includes('toclevel-') ||
      rawLi.includes('nv-view') ||
      rawLi.includes('catlinks')
    ) {
      continue;
    }

    let sourceNote = '';
    const subLiMatch = rawLi.match(/<ul>\s*<li>([\s\S]*?)<\/li>\s*<\/ul>/i);
    if (subLiMatch) {
      sourceNote = cleanWikiHtmlText(subLiMatch[1]);
    }

    const mainText = cleanWikiHtmlText(rawLi);
    pushCandidate(mainText, sourceNote);
    if (items.length >= 18) break;
  }

  return items;
}

export async function fetchWikiquoteQuotes(
  wikiquoteTitle: string
): Promise<ParsedWikiquoteItem[]> {
  const cacheKey = `wq_quotes_${wikiquoteTitle}`;
  const cached = await getCachedApiValue<ParsedWikiquoteItem[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `https://it.wikiquote.org/w/api.php?action=parse&page=${wikiquoteTitle}&prop=text&format=json&origin=*&redirects=1`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const html: string = data?.parse?.text?.['*'] || '';
    if (!html) return [];

    const fallbackSource = decodeURIComponent(
      wikiquoteTitle.replace(/_/g, ' ')
    );
    const items = parseWikiquoteHtml(html, fallbackSource);

    if (items.length > 0) {
      await setCachedApiValue(cacheKey, items);
    }
    return items;
  } catch {
    return [];
  }
}

function conciseParagraph(text: string, maxChars = 540): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastDot = sliced.lastIndexOf('.');
  if (lastDot > 180) {
    return sliced.slice(0, lastDot + 1);
  }
  return sliced + '...';
}

export async function fetchWikipediaSections(
  wikiTitle: string
): Promise<WikiSectionItem[]> {
  const cacheKey = `wp_sec_v2_${wikiTitle}`;
  const cached = await getCachedApiValue<WikiSectionItem[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `https://it.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${wikiTitle}&format=json&origin=*&redirects=1`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = data?.query?.pages || {};
    const firstPage = Object.values(pages)[0] as { extract?: string } | undefined;
    const rawExtract = firstPage?.extract || '';
    if (!rawExtract) return [];

    const parts = rawExtract.split(/\n==\s*([^=\n]+?)\s*==\n/);
    const sections: WikiSectionItem[] = [];

    for (let i = 1; i < parts.length; i += 2) {
      const secTitle = parts[i]?.trim();
      const rawBody = (parts[i + 1] || '')
        .replace(/\n===\s*([^=\n]+?)\s*===\n/g, '\n\n$1\n')
        .trim();
      const cleanedFull = cleanWikipediaSectionText(rawBody);
      if (
        secTitle &&
        cleanedFull.length > 90 &&
        !/^(note|bibliografia|voci correlate|altri progetti|collegamenti esterni|filmografia|discografia|onorificenze|edizioni|fonti|riferimenti|galleria)$/i.test(
          secTitle
        )
      ) {
        sections.push({
          title: secTitle,
          content: conciseParagraph(cleanedFull, 460),
          fullContent: cleanedFull.slice(0, 4200),
        });
      }
    }

    const sliced = sections.slice(0, 8);
    if (sliced.length > 0) {
      await setCachedApiValue(cacheKey, sliced);
    }
    return sliced;
  } catch {
    return [];
  }
}

/**
 * Recupera il testo completo e multi-paragrafo di una specifica sezione di Wikipedia IT
 * (usato dal pannello interattivo "Approfondisci →" di ogni tappa, con cache IndexedDB).
 */
export async function fetchWikipediaSectionFullText(
  wikiTitle: string,
  sectionTitle?: string,
  fallbackText?: string
): Promise<{ paragraphs: string[]; wikiUrl: string }> {
  const wikiUrl = buildWikipediaSectionUrl(wikiTitle, sectionTitle);
  const cacheKey = `wp_fullsec_${wikiTitle}_${(sectionTitle || 'intro')
    .toLowerCase()
    .slice(0, 40)}`;
  const cached = await getCachedApiValue<{ paragraphs: string[]; wikiUrl: string }>(
    cacheKey
  );
  if (cached && cached.paragraphs.length > 0) return cached;

  try {
    if (!sectionTitle) {
      const url = `https://it.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${wikiTitle}&format=json&origin=*&redirects=1`;
      const res = await fetchWithTimeout(url);
      if (res.ok) {
        const data = await res.json();
        const firstPage = Object.values(data?.query?.pages || {})[0] as
          | { extract?: string }
          | undefined;
        const clean = cleanWikipediaSectionText(firstPage?.extract || '');
        const paragraphs = clean
          .split(/\n+/)
          .map((p) => p.trim())
          .filter((p) => p.length > 20);
        if (paragraphs.length > 0) {
          const result = { paragraphs, wikiUrl };
          await setCachedApiValue(cacheKey, result);
          return result;
        }
      }
    } else {
      const sections = await fetchWikipediaSections(wikiTitle);
      const matched = sections.find(
        (s) => s.title.toLowerCase() === sectionTitle.toLowerCase()
      );
      if (matched?.fullContent) {
        const paragraphs = matched.fullContent
          .split(/\n+/)
          .map((p) => p.trim())
          .filter((p) => p.length > 18);
        if (paragraphs.length > 0) {
          const result = { paragraphs, wikiUrl };
          await setCachedApiValue(cacheKey, result);
          return result;
        }
      }
    }
  } catch {
    // fallback sotto
  }

  const fallbackClean = cleanWikipediaSectionText(fallbackText || '');
  return {
    paragraphs: fallbackClean
      ? fallbackClean
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
      : ['Contenuto esteso temporaneamente non raggiungibile su Wikipedia.'],
    wikiUrl,
  };
}

export async function fetchOpenLibraryWorks(
  authorName: string
): Promise<FamousWork[]> {
  const cacheKey = `ol_works_${authorName}`;
  const cached = await getCachedApiValue<FamousWork[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `https://openlibrary.org/search.json?author=${encodeURIComponent(
      authorName
    )}&limit=5&fields=title,first_publish_year,subject`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data?.docs) ? data.docs : [];

    const works: FamousWork[] = docs
      .filter((d: { title?: string }) => d.title)
      .slice(0, 4)
      .map(
        (d: {
          title: string;
          first_publish_year?: number;
          subject?: string[];
        }) => ({
          title: d.title,
          year: d.first_publish_year
            ? String(d.first_publish_year)
            : 'Opera classica',
          description:
            Array.isArray(d.subject) && d.subject.length > 0
              ? `Temi: ${d.subject.slice(0, 3).join(', ')}`
              : `Opera celebre di ${authorName}.`,
        })
      );

    if (works.length > 0) {
      await setCachedApiValue(cacheKey, works);
    }
    return works;
  } catch {
    return [];
  }
}

const MYMEMORY_ERROR_RE =
  /MYMEMORY WARNING|QUERY LENGTH LIMIT|PLEASE SELECT TWO DISTINCT|INVALID LANGUAGE|YOU USED ALL AVAILABLE FREE TRANSLATIONS/i;

export function isInvalidMyMemoryResponse(
  translated: string,
  responseStatus?: number
): boolean {
  if (typeof responseStatus === 'number' && responseStatus !== 200) {
    return true;
  }
  const clean = (translated || '').trim();
  if (!clean) return true;
  return MYMEMORY_ERROR_RE.test(clean);
}

export interface LiveTranslationResult {
  text: string;
  ok: boolean;
  errorMessage?: string;
}

/**
 * Traduzione on-demand tramite MyMemory con protezione contro rate-limit/warning:
 * non salva mai risposte errore in cache e restituisce un esito pulito.
 */
export async function translateQuoteLiveDetailed(
  italianText: string,
  targetLang: 'la' | 'en' | 'fr' | 'de'
): Promise<LiveTranslationResult> {
  const shortKey = `tr_${targetLang}_${italianText.slice(0, 60)}`;
  const cached = await getCachedApiValue<string>(shortKey);
  if (cached && !isInvalidMyMemoryResponse(cached, 200)) {
    return { text: cached, ok: true };
  }

  try {
    const queryText = italianText.slice(0, 450);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      queryText
    )}&langpair=it|${targetLang}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) {
      return {
        text: italianText,
        ok: false,
        errorMessage:
          'Il servizio MyMemory ha risposto con un errore temporaneo. Riprova tra poco.',
      };
    }

    const data = await res.json();
    const status = Number(data?.responseStatus ?? res.status);
    const translated: string = data?.responseData?.translatedText || '';

    if (isInvalidMyMemoryResponse(translated, status)) {
      return {
        text: italianText,
        ok: false,
        errorMessage:
          'Limite giornaliero o errore di MyMemory raggiunto: mostrato il testo originale senza salvare errori in cache.',
      };
    }

    await setCachedApiValue(shortKey, translated);
    return { text: translated, ok: true };
  } catch {
    return {
      text: italianText,
      ok: false,
      errorMessage:
        'Timeout o connessione assente verso MyMemory (7s). Mostrato il testo italiano.',
    };
  }
}

export async function translateQuoteLive(
  italianText: string,
  targetLang: 'la' | 'en' | 'fr' | 'de'
): Promise<string> {
  const result = await translateQuoteLiveDetailed(italianText, targetLang);
  return result.text;
}

export async function fetchDynamicHistoricalQuote(
  seed: AuthorSeed,
  quoteIndex = 0
): Promise<Quote> {
  const cacheKey = `dyn_hist_quote_${seed.id}_${quoteIndex}`;
  const cached = await getCachedApiValue<Quote>(cacheKey);
  if (cached) return cached;

  const [wqItems, authorSummary, eventSummary] = await Promise.all([
    fetchWikiquoteQuotes(seed.wikiquoteTitle),
    fetchWikipediaSummary(seed.wikiTitle),
    fetchWikipediaSummary(seed.historicalEventWiki),
  ]);

  // Priorità alle citazioni autentiche curate con fonte esatta, arricchite da Wikiquote
  const combinedPool: ParsedWikiquoteItem[] = [
    ...(seed.curatedQuotes || []).map((q) => ({
      text: q.text,
      sourceNote: q.work,
    })),
    ...wqItems,
  ];
  const pickedItem =
    combinedPool.length > 0
      ? combinedPool[quoteIndex % combinedPool.length]
      : {
          text:
            seed.satiricalHook ||
            authorSummary.extract.split('. ')[0] ||
            `La ricerca della verità e del senso della storia attraversa l’opera di ${seed.name}.`,
          sourceNote: seed.historicalEventLabel || seed.name,
        };

  const words = pickedItem.text
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .filter((w) => w.length >= 6);
  const keyWord = words[0] || seed.name;

  const builtQuote: Quote = {
    id: `${seed.id}-wq-${quoteIndex}`,
    authorId: seed.id,
    category: 'historical',
    epochId: seed.epochId,
    italianText: pickedItem.text,
    author: seed.name,
    authorRole: `${seed.profession} (${seed.yearBadge})`,
    work: pickedItem.sourceNote,
    dateLabel: seed.yearBadge,
    sortYear: seed.sortYear,
    whoWas:
      seed.satiricalHook ||
      conciseParagraph(authorSummary.extract, 380) ||
      `${seed.name} (${seed.lifeSpan}), ${authorSummary.description}.`,
    meaning:
      seed.connectionNote ||
      `Pensiero di ${seed.name} nel quadro di "${seed.historicalEventLabel}".`,
    tags: [seed.name, seed.profession, seed.yearBadge],
    translations: {
      latin: '',
      english: '',
      french: '',
      german: '',
    },
    historicalEvent: {
      title: seed.historicalEventLabel,
      yearLabel: seed.yearBadge,
      description: conciseParagraph(
        eventSummary.extract || authorSummary.extract || seed.connectionNote,
        380
      ),
    },
    keyTerm: {
      word: keyWord.charAt(0).toUpperCase() + keyWord.slice(1),
      language: `Lessico di ${seed.name}`,
      etymology: `Tratto da ${pickedItem.sourceNote}`,
      definition:
        authorSummary.description ||
        'Concetto chiave emerso dalla citazione.',
    },
  };

  if (wqItems.length > 0 || authorSummary.extract) {
    await setCachedApiValue(cacheKey, builtQuote);
  }
  return builtQuote;
}

export async function fetchDynamicSacredQuote(
  seed: SacredSeed
): Promise<Quote> {
  const cacheKey = `dyn_sacred_${seed.id}`;
  const cached = await getCachedApiValue<Quote>(cacheKey);
  if (cached) return cached;

  const wikiContext = await fetchWikipediaSummary(seed.wikipediaTitle);

  if (seed.tradition === 'Corano') {
    try {
      const url = `https://api.alquran.cloud/v1/ayah/${seed.apiRef}/editions/quran-uthmani,en.transliteration,it.piccardo,en.asad,fr.hamidullah,de.bubenheim`;
      const res = await fetchWithTimeout(url);
      if (res.ok) {
        const json = await res.json();
        const editions = Array.isArray(json?.data) ? json.data : [];

        const arabic = editions[0]?.text || '';
        const translit = editions[1]?.text || '';
        const italian = editions[2]?.text || '';
        const english = editions[3]?.text || '';
        const french = editions[4]?.text || '';
        const german = editions[5]?.text || '';
        const surahName = editions[0]?.surah?.englishName || seed.title;

        const quranQuote: Quote = {
          id: seed.id,
          authorId: 'corano-sapienza',
          category: 'biblical',
          sacredTradition: 'Corano',
          epochId: 'biblico',
          italianText: italian || wikiContext.extract || seed.workLabel,
          author: seed.title,
          authorRole: 'Tradizione Coranica',
          work: `${seed.workLabel} (${surahName})`,
          dateLabel: seed.dateLabel,
          sortYear: seed.sortYear,
          whoWas: conciseParagraph(
            wikiContext.extract ||
              'Sura del Corano trasmessa in arabo classico nel VII secolo AD.',
            360
          ),
          meaning: `Versetto (${seed.apiRef}) nella traduzione italiana di Hamza Roberto Piccardo, affiancato dal testo arabo Uthmani originale.`,
          tags: ['Corano', 'Arabo Classico', surahName],
          original: arabic
            ? {
                language: 'Arabo Classico (Corano)',
                text: arabic,
                transliteration: translit,
                literalTranslation: italian,
              }
            : undefined,
          translations: {
            latin: '',
            english,
            french,
            german,
          },
          historicalEvent: {
            title: `Contesto storico della ${seed.workLabel}`,
            yearLabel: seed.dateLabel,
            description: conciseParagraph(
              wikiContext.extract ||
                'Contesto storico e filologico della Sura.',
              360
            ),
          },
          keyTerm: {
            word: surahName,
            language: 'Arabo Classico',
            etymology: `Sura del Corano (${seed.apiRef})`,
            definition:
              wikiContext.description || 'Capitolo della rivelazione coranica.',
          },
        };

        if (italian || arabic) {
          await setCachedApiValue(cacheKey, quranQuote);
        }
        return quranQuote;
      }
    } catch {
      // Fallback sotto
    }
  }

  const [latinRes, engRes, wqItems] = await Promise.all([
    fetchWithTimeout(
      `https://bible-api.com/${seed.apiRef}?translation=clementine`
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetchWithTimeout(`https://bible-api.com/${seed.apiRef}?translation=web`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetchWikiquoteQuotes(seed.wikiquoteTitle),
  ]);

  const latinVerse = (latinRes?.text || '').replace(/\s+/g, ' ').trim();
  const englishVerse = (engRes?.text || '').replace(/\s+/g, ' ').trim();
  const italianFromWq = wqItems[0]?.text || '';

  // Nessuna chiamata automatica a MyMemory in background
  const italianFinal =
    italianFromWq ||
    englishVerse ||
    wikiContext.extract ||
    latinVerse ||
    `${seed.title} — ${seed.workLabel}`;

  const bibleQuote: Quote = {
    id: seed.id,
    authorId: 'sacra-bibbia-profeti',
    category: 'biblical',
    sacredTradition: seed.tradition,
    epochId: 'biblico',
    italianText: italianFinal,
    author: seed.title,
    authorRole: 'Sacre Scritture',
    work: seed.workLabel,
    dateLabel: seed.dateLabel,
    sortYear: seed.sortYear,
    whoWas: conciseParagraph(
      wikiContext.extract ||
        `${seed.title}, libro sapienziale e profetico delle Sacre Scritture.`,
      360
    ),
    meaning: `Passo sacro (${seed.workLabel}) accompagnato dal testo latino della Vulgata Clementina.`,
    tags: [seed.tradition, 'Vulgata Latina', seed.title],
    original: latinVerse
      ? {
          language: 'Latino',
          text: latinVerse,
          literalTranslation: englishVerse || italianFinal,
        }
      : undefined,
    translations: {
      latin: latinVerse,
      english: englishVerse,
      french: '',
      german: '',
    },
    historicalEvent: {
      title: `Storia e composizione: ${seed.title}`,
      yearLabel: seed.dateLabel,
      description: conciseParagraph(
        wikiContext.extract ||
          `Inquadramento storico e filologico per ${seed.title}.`,
        360
      ),
    },
    keyTerm: {
      word: seed.workLabel,
      language: 'Tradizione Biblica (Ebraico / Greco / Latino)',
      etymology: `Riferimento canonico: ${seed.apiRef.replace(/\+/g, ' ')}`,
      definition: wikiContext.description || 'Testo delle Sacre Scritture.',
    },
  };

  if (italianFromWq || latinVerse || englishVerse) {
    await setCachedApiValue(cacheKey, bibleQuote);
  }
  return bibleQuote;
}

export async function fetchAuthorFullDossier(
  seed: AuthorSeed
): Promise<{ profile: AuthorProfile; quotes: Quote[] }> {
  const cacheKey = `author_dossier_v8_${seed.id}`;
  const cached = await getCachedApiValue<{
    profile: AuthorProfile;
    quotes: Quote[];
  }>(cacheKey);
  if (cached) return cached;

  const [summary, sections, eventSections, openLibWorks, wqQuotes] =
    await Promise.all([
      fetchWikipediaSummary(seed.wikiTitle),
      fetchWikipediaSections(seed.wikiTitle),
      seed.historicalEventWiki && seed.historicalEventWiki !== seed.wikiTitle
        ? fetchWikipediaSections(seed.historicalEventWiki)
        : Promise.resolve([]),
      fetchOpenLibraryWorks(seed.name),
      fetchWikiquoteQuotes(seed.wikiquoteTitle),
    ]);

  const periodSection =
    sections.find((s) =>
      /biografia|vita|storia|origini|contesto|giovinezza/i.test(s.title)
    ) ||
    sections[1] ||
    sections[0];

  const unusualSection =
    sections.find((s) =>
      /curiosit|stile|pensiero|processo|leggenda|personalit|morte|eredit|critica|politica/i.test(
        s.title
      )
    ) ||
    sections[sections.length - 1] ||
    sections[0];

  const worksList: FamousWork[] =
    openLibWorks.length > 0
      ? openLibWorks
      : sections
          .filter((s) => /opere|scritti|tragedie|poemi|pensiero/i.test(s.title))
          .map((s) => ({
            title: s.title,
            year: seed.yearBadge,
            description: conciseParagraph(s.content, 180),
          }));

  if (worksList.length === 0) {
    worksList.push({
      title: `Opere e scritti di ${seed.name}`,
      year: seed.yearBadge,
      description:
        summary.description || conciseParagraph(summary.extract, 180),
    });
  }

  const entityKind =
    seed.entityKind ||
    (seed.id.startsWith('wiki-') || seed.id.startsWith('disc-')
      ? classifyWikiEntity(seed.name, summary.description, summary.extract)
      : 'person');

  const studyChapters: StudyChapter[] =
    seed.savedChapters && seed.savedChapters.length >= 2 && sections.length === 0
      ? seed.savedChapters
      : buildDeduplicatedStudyChapters({
          seed,
          entityKind,
          summaryExtract: summary.extract,
          sections,
          eventSections,
        });

  const curatedMapped: ParsedWikiquoteItem[] = (seed.curatedQuotes || []).map(
    (q) => ({
      text: q.text,
      sourceNote: q.work,
    })
  );
  const seenQuoteKeys = new Set(
    curatedMapped.map((q) => q.text.slice(0, 36).toLowerCase())
  );
  const extraWq = wqQuotes.filter((q) => {
    const k = q.text.slice(0, 36).toLowerCase();
    if (seenQuoteKeys.has(k)) return false;
    seenQuoteKeys.add(k);
    return true;
  });

  const fallbackQuotes: ParsedWikiquoteItem[] =
    curatedMapped.length > 0 || extraWq.length > 0
      ? [...curatedMapped, ...extraWq.slice(0, 3)].slice(0, 7)
      : [
          {
            text: seed.satiricalHook,
            sourceNote: seed.historicalEventLabel,
          },
        ];

  const builtQuotes: Quote[] = fallbackQuotes.map((item, idx) => ({
    id: `${seed.id}-live-${idx}`,
    authorId: seed.id,
    category: 'historical',
    epochId: seed.epochId,
    italianText: item.text,
    author: seed.name,
    authorRole: `${seed.profession} (${seed.yearBadge})`,
    work: item.sourceNote,
    dateLabel: seed.yearBadge,
    sortYear: seed.sortYear,
    whoWas: seed.satiricalHook || conciseParagraph(summary.extract, 360),
    meaning:
      seed.connectionNote ||
      `Citazione di ${seed.name} nel contesto di "${seed.historicalEventLabel}".`,
    tags: [seed.name, seed.profession, seed.yearBadge],
    translations: {
      latin: '',
      english: '',
      french: '',
      german: '',
    },
    historicalEvent: {
      title: seed.historicalEventLabel,
      yearLabel: seed.yearBadge,
      description: conciseParagraph(
        eventSections[0]?.content || periodSection?.content || summary.extract,
        360
      ),
    },
    keyTerm: {
      word: item.sourceNote,
      language: seed.nationality,
      etymology: `Opera di ${seed.name}`,
      definition: summary.description,
    },
  }));

  const profile: AuthorProfile = {
    id: seed.id,
    name: seed.name,
    nationality: seed.nationality,
    profession: seed.profession,
    epochId: seed.epochId,
    subfolderId: seed.subfolderId,
    yearBadge: seed.yearBadge,
    lifeSpan: seed.lifeSpan,
    sortYear: seed.sortYear,
    portraitUrl: seed.portraitUrl || summary.thumbnailUrl,
    portraitCaption: `Ritratto storico (${seed.name})`,
    satiricalHook: seed.satiricalHook,
    simonNote: seed.simonNote,
    connectionNote: seed.connectionNote,
    connectedAuthorIds: seed.connectedAuthorIds,
    periodDefinition: conciseParagraph(
      periodSection?.content || summary.extract,
      460
    ),
    biography: conciseParagraph(
      summary.extract || `${seed.name}, ${summary.description}.`,
      420
    ),
    signatureWork: seed.signatureWork,
    coreThesis: seed.coreThesis,
    methodApproach: seed.methodApproach,
    famousWorks: worksList,
    unusualPersonalFact:
      seed.satiricalHook ||
      conciseParagraph(unusualSection?.content || summary.extract, 420),
    studyChapters,
    entityKind,
    sourceUrl: seed.sourceUrl || `https://it.wikipedia.org/wiki/${seed.wikiTitle}`,
  };

  const result = { profile, quotes: builtQuotes };
  if (summary.extract || wqQuotes.length > 0) {
    await setCachedApiValue(cacheKey, result);
  }
  return result;
}

export async function discoverAuthorsFromWikiCategory(
  category: WikiDiscoveryCategory
): Promise<AuthorSeed[]> {
  const cacheKey = `wiki_cat_disc_${category.id}`;
  const cached = await getCachedApiValue<AuthorSeed[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  try {
    const url = `https://it.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(
      category.wikiCategory
    )}&gcmnamespace=0&gcmlimit=18&prop=pageimages|extracts&exintro=1&explaintext=1&exchars=220&piprop=thumbnail&pithumbsize=400&format=json&origin=*`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const pagesObj = data?.query?.pages || {};
    const pages = Object.values(pagesObj) as Array<{
      pageid?: number;
      title?: string;
      extract?: string;
      thumbnail?: { source?: string };
    }>;

    const discovered: AuthorSeed[] = [];

    for (const p of pages) {
      const title = (p.title || '').trim();
      if (
        !title ||
        /^(filosofia|storia|elenco|lista|scuola|categoria|portale|glossario)/i.test(
          title
        )
      ) {
        continue;
      }

      const wikiSlug = encodeURIComponent(title.replace(/\s+/g, '_'));
      const slugId = `disc-${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}`;

      const firstSentence = (p.extract || '').split('. ')[0] || title;

      discovered.push({
        id: slugId,
        name: title,
        wikiTitle: wikiSlug,
        wikiquoteTitle: wikiSlug,
        nationality: category.defaultNationality,
        profession: category.defaultProfession,
        epochId: category.defaultEpochId,
        subfolderId: category.defaultSubfolderId,
        yearBadge:
          category.defaultEpochId === 'antichita'
            ? 'Antichità a.C.'
            : 'Età Moderna / AD',
        lifeSpan:
          firstSentence.length > 100
            ? firstSentence.slice(0, 100) + '...'
            : firstSentence,
        sortYear: category.defaultEpochId === 'antichita' ? -300 : 1850,
        historicalEventWiki: wikiSlug,
        historicalEventLabel: `Pensiero e opere di ${title}`,
        satiricalHook:
          firstSentence ||
          `${title}, pensatore scoperto ed entrato nella linea del tempo.`,
        connectionNote: `Collegato alla corrente "${category.label}".`,
        connectedAuthorIds: ['kant', 'nietzsche', 'socrate'],
        portraitUrl: p.thumbnail?.source,
        signatureWork: {
          title: `Opere principali di ${title}`,
          period:
            category.defaultEpochId === 'antichita'
              ? 'Antichità'
              : 'Età Moderna',
          whyItMatters:
            firstSentence ||
            `Contributo storico e filosofico di ${title} nella tradizione ${category.label}.`,
        },
        coreThesis:
          firstSentence ||
          `Contributo di ${title} al dibattito della corrente ${category.label}.`,
        methodApproach: `Indagine e scrittura nella tradizione ${category.label}.`,
        curatedQuotes: [],
      });
    }

    if (discovered.length > 0) {
      await setCachedApiValue(cacheKey, discovered);
    }
    return discovered;
  } catch {
    return [];
  }
}

export async function searchAndCreateAuthorFromWiki(
  searchQuery: string
): Promise<AuthorSeed | null> {
  try {
    const url = `https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      searchQuery
    )}&srlimit=1&format=json&origin=*`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const data = await res.json();
    const firstHit = data?.query?.search?.[0];
    if (!firstHit?.title) return null;

    const title: string = firstHit.title;
    const wikiSlug = encodeURIComponent(title.replace(/\s+/g, '_'));
    const summary = await fetchWikipediaSummary(wikiSlug);
    const entityKind = classifyWikiEntity(
      summary.title,
      summary.description,
      summary.extract
    );
    const suggested = suggestEpochForWikiEntry(
      summary.title,
      summary.description,
      summary.extract
    );

    const profession =
      entityKind !== 'person'
        ? entityKind === 'event'
          ? 'Storico, Politico e Statista'
          : entityKind === 'concept'
          ? 'Scienziato e Pensatore'
          : 'Scrittore e Poeta'
        : /pittore|scultore|artista|architetto/i.test(summary.description)
        ? 'Pittore, Artista e Genio Universale'
        : /filosof/i.test(summary.description)
        ? 'Filosofo'
        : /drammaturg|tragediograf|teatr/i.test(summary.description)
        ? 'Drammaturgo e Tragediografo'
        : /storic|politic|statist|imperator|presidente|magistrat/i.test(
            summary.description
          )
        ? 'Storico, Politico e Statista'
        : /fisic|scienziat|matematic|biolog|astron/i.test(summary.description)
        ? 'Scienziato e Pensatore'
        : 'Scrittore e Poeta';

    return {
      id: `wiki-${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}`,
      name: summary.title,
      wikiTitle: wikiSlug,
      wikiquoteTitle: wikiSlug,
      nationality:
        entityKind === 'person' ? 'Internazionale' : 'Patrimonio Culturale',
      profession,
      epochId: suggested.epochId,
      subfolderId: suggested.subfolderId,
      yearBadge: suggested.yearBadge,
      lifeSpan: summary.description || 'Voce enciclopedica da Wikipedia IT',
      sortYear: suggested.sortYear,
      historicalEventWiki: wikiSlug,
      historicalEventLabel:
        entityKind === 'person'
          ? `Pensiero, vita e contesto storico di ${summary.title}`
          : `${summary.title} · ${summary.description || 'Approfondimento storico e culturale'}`,
      satiricalHook: conciseParagraph(summary.extract, 380),
      connectionNote: summary.description
        ? `${summary.title}: ${summary.description}.`
        : `Approfondimento enciclopedico su ${summary.title} tratto da Wikipedia IT.`,
      connectedAuthorIds: [],
      portraitUrl: summary.thumbnailUrl || undefined,
      entityKind,
      sourceUrl: `https://it.wikipedia.org/wiki/${wikiSlug}`,
      signatureWork: {
        title:
          entityKind === 'person'
            ? `Opere e contributi di ${summary.title}`
            : summary.title,
        period: suggested.yearBadge,
        whyItMatters: conciseParagraph(summary.extract, 240),
      },
      coreThesis: conciseParagraph(summary.extract, 200),
      methodApproach:
        summary.description ||
        `Voce consultata da Wikipedia IT (${suggested.yearBadge}).`,
      curatedQuotes: [],
    };
  } catch {
    return null;
  }
}

export async function fetchDynamicHistoricalInquiry(
  seedOrQuestion: InquirySeed | string
): Promise<HistoricalInquiry> {
  const isString = typeof seedOrQuestion === 'string';
  const cacheKey = `dyn_inq_v8_${
    isString ? seedOrQuestion.toLowerCase().trim() : seedOrQuestion.id
  }`;
  const cached = await getCachedApiValue<HistoricalInquiry>(cacheKey);
  if (cached) return cached;

  let wikiTitle = isString ? '' : seedOrQuestion.wikiPageTitle;
  const questionText = isString ? seedOrQuestion : seedOrQuestion.question;

  if (isString) {
    const cleanedSearch = seedOrQuestion
      .replace(
        /^(perch[eé]\s+[eè]\s+successo|perch[eé]|come mai|come si [eè] arrivati a|cosa ha causato|spiegami)\s+/i,
        ''
      )
      .trim();
    try {
      const searchUrl = `https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        cleanedSearch
      )}&srlimit=1&format=json&origin=*`;
      const searchRes = await fetchWithTimeout(searchUrl);
      const searchData = searchRes.ok ? await searchRes.json() : null;
      const hitTitle = searchData?.query?.search?.[0]?.title || cleanedSearch;
      wikiTitle = encodeURIComponent(hitTitle.replace(/\s+/g, '_'));
    } catch {
      wikiTitle = encodeURIComponent(cleanedSearch.replace(/\s+/g, '_'));
    }
  }

  const protagonistWiki = isString
    ? wikiTitle
    : seedOrQuestion.protagonistWikiTitle || wikiTitle;

  const [summary, protagonistSummary, sections] = await Promise.all([
    fetchWikipediaSummary(wikiTitle),
    protagonistWiki !== wikiTitle
      ? fetchWikipediaSummary(protagonistWiki)
      : Promise.resolve(null),
    fetchWikipediaSections(wikiTitle),
  ]);

  const portraitUrl =
    (!isString && seedOrQuestion.coverImageUrl) ||
    protagonistSummary?.thumbnailUrl ||
    summary.thumbnailUrl ||
    '';

  const causesSection = sections.find((s) =>
    /origini|cause|contesto|premesse|storia|antefatti/i.test(s.title)
  );
  const consequencesSection = sections.find((s) =>
    /conseguenze|impatto|eredit|bilancio|controversie|processi|sviluppi/i.test(
      s.title
    )
  );

  const whyItHappened = isString
    ? conciseParagraph(
        causesSection?.content ||
          summary.extract ||
          `Le cause di "${summary.title}" affondano nelle contraddizioni politiche, economiche e umane del suo tempo.`,
        480
      )
    : seedOrQuestion.whyItHappenedContext;

  const presentRepercussions = isString
    ? conciseParagraph(
        consequencesSection?.content ||
          `L’eco di "${summary.title}" continua a orientare il modo in cui leggiamo conflitti, potere e memoria culturale nel presente.`,
        480
      )
    : seedOrQuestion.presentRepercussionsContext;

  const steps: InquiryStep[] = buildDeduplicatedInquirySteps({
    title: summary.title || questionText,
    wikiTitle,
    summaryExtract: summary.extract,
    whyItHappened,
    sections,
  });

  const satiricalHook = isString
    ? summary.description
      ? `${summary.title}: ${summary.description}.`
      : `Dietro "${summary.title}" si intrecciano cause profonde, scelte decisive e conseguenze durature.`
    : seedOrQuestion.satiricalHook;

  const dynamicRelatedAuthors = isString
    ? (() => {
        const hay = `${summary.title} ${summary.description} ${summary.extract}`.toLowerCase();
        const directMatches = AUTHOR_SEEDS.filter((a) => {
          const tokens = a.name
            .toLowerCase()
            .replace(/[^a-zà-ù\s]/gi, ' ')
            .split(/\s+/)
            .filter((t) => t.length >= 5);
          const surname = tokens[tokens.length - 1];
          return (
            hay.includes(a.name.toLowerCase()) ||
            (surname && new RegExp(`\\b${surname}\\b`, 'i').test(hay))
          );
        })
          .slice(0, 4)
          .map((a) => a.id);

        if (directMatches.length > 0) return directMatches;
        if (/troia|iliade|odissea|mito|achei|achille|ulisse/i.test(hay)) {
          return ['omero', 'virgilio', 'tucidide'];
        }
        if (/cosmo|stelle|fisic|quantist|univers|atom|scienz|pianet|astron/i.test(hay)) {
          return ['galileo', 'isaac-newton', 'einstein', 'feynman'];
        }
        if (/econom|banche|crisi|mercat|lavoro|finanz|industri/i.test(hay)) {
          return ['adam-smith', 'marx'];
        }
        if (/guerr|imper|battagl|esercit|roma|senat|repubblic/i.test(hay)) {
          return ['tucidide', 'sun-tzu', 'machiavelli'];
        }
        return ['tucidide', 'machiavelli', 'arendt'];
      })()
    : seedOrQuestion.relatedAuthorIds;

  const philosophicalTakeaway = isString
    ? buildSpecificInquiryMoral({
        title: summary.title || questionText,
        description: summary.description,
        extract: summary.extract,
      })
    : seedOrQuestion.moralTakeaway;

  const suggestedForSearch = isString
    ? suggestEpochForWikiEntry(
        summary.title || questionText,
        summary.description,
        summary.extract
      )
    : null;

  const inquiry: HistoricalInquiry = {
    id: isString
      ? `live-inq-${(summary.title || questionText)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`
      : seedOrQuestion.id,
    category: isString
      ? 'Potere, Congiure & Rivoluzioni'
      : seedOrQuestion.category,
    question: isString ? summary.title || questionText : questionText,
    subtitle: `${summary.title} — ${summary.description}`,
    satiricalHook,
    epochId: isString
      ? suggestedForSearch?.epochId || 'contemporanea'
      : seedOrQuestion.epochId,
    periodLabel: isString
      ? suggestedForSearch?.yearBadge || summary.title
      : seedOrQuestion.periodLabel,
    protagonistName: isString
      ? summary.title
      : seedOrQuestion.protagonistName,
    protagonistWikiTitle: protagonistWiki,
    portraitUrl,
    whyItHappened,
    overview: conciseParagraph(
      summary.extract || `Il quadro storico essenziale su "${summary.title}".`,
      420
    ),
    steps,
    presentRepercussions,
    philosophicalTakeaway,
    relatedQuoteIds: [],
    relatedAuthorIds: dynamicRelatedAuthors,
    tags: [summary.title, 'Perché è successo?'],
    isCustom: isString,
    sourceUrl: buildWikipediaSectionUrl(wikiTitle),
  };

  if (summary.extract || !isString) {
    await setCachedApiValue(cacheKey, inquiry);
  }
  return inquiry;
}

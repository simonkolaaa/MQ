import { describe, expect, it } from 'vitest';
import liveInvestigationsJson from '../../public/data/live-investigations.json';
import faviconSvgRaw from '../../public/favicon.svg?raw';
import indexHtmlRaw from '../../index.html?raw';
import authModalRaw from '../components/AuthModal.tsx?raw';
import collectionSectionRaw from '../components/CollectionSection.tsx?raw';
import collectionGateRaw from './collectionGate.ts?raw';
import guidedToursRaw from '../services/guidedTours.ts?raw';
import {
  filterAuthorSeeds,
  filterQuotes,
  getChronologicalTimeline,
  pickDailySeeds,
} from './quoteEngine';
import {
  AUTHOR_SEEDS,
  INQUIRY_SEEDS,
  SACRED_SEEDS,
  SUBFOLDER_MOVEMENTS,
} from '../data/seeds';
import { SIMON_STUDY_NOTES } from '../data/simonNotes';
import { IDEOLOGIES_CATALOG } from '../data/ideologies';
import {
  filterSymposiumEntries,
  SYMPOSIUM_ENTRIES,
  SYMPOSIUM_THEMES,
} from '../data/symposiumData';
import { ZODIAC_ELEMENTS, ZODIAC_SIGNS } from '../data/zodiacData';
import { EARTH_LIFE_ERAS } from '../data/earthEras';
import {
  describePendingCollectionAction,
  evaluateCollectionAccess,
} from './collectionGate';
import {
  buildDeduplicatedStudyChapters,
  classifyWikiEntity,
  removeCustomAtlasEntry,
  suggestEpochForWikiEntry,
  upsertCustomAtlasEntry,
} from './studySteps';
import {
  buildDeduplicatedInquirySteps,
  buildMoralDeepDiveParagraphs,
  buildSpecificInquiryMoral,
  isInquirySavedInList,
  removeSavedInquiryFromList,
  upsertSavedInquiry,
} from './inquiryHelpers';
import { compareThinkers } from './thinkerCompare';
import { buildInfluenceGraph, getNodeInfluences } from './influenceGraph';
import { validateLiveInvestigationsPayload } from './liveInvestigationsSchema';
import { FAMOUS_MATCHUPS } from '../components/ThinkerCompareSection';
import {
  cleanWikiHtmlText,
  isInvalidMyMemoryResponse,
  parseWikiquoteHtml,
} from '../services/liveWikiApi';
import {
  buildMqUserStatePayload,
  mergeLocalAndCloudState,
  MQ_USER_STATE_COLUMNS,
} from '../services/cloudSync';
import { pruneDiscoveredHistory } from '../state/useCollection';
import { Quote, UserQuoteRecord } from './types';

function makeQuote(id: string, isCustom = false): Quote {
  return {
    id,
    authorId: 'socrate',
    category: 'historical',
    epochId: 'antichita',
    italianText: `Citazione di prova numero ${id}`,
    author: 'Socrate',
    authorRole: 'Filosofo',
    work: 'Apologia',
    dateLabel: '399 a.C.',
    sortYear: -399,
    whoWas: 'Filosofo greco.',
    meaning: 'Esame critico.',
    tags: ['Socrate'],
    translations: { latin: '', english: '', french: '', german: '' },
    historicalEvent: {
      title: 'Processo a Socrate',
      yearLabel: '399 a.C.',
      description: 'Contesto.',
    },
    keyTerm: {
      word: 'Ricerca',
      language: 'GR',
      etymology: 'Opera',
      definition: 'Def.',
    },
    isCustom,
  };
}

describe('quoteEngine, Cloud Sync, Espansioni Funzionali & Resilienza API', () => {
  it('seleziona in modo deterministico 1 Voce Storica + 1 Passo Bibbia + 1 Versetto Corano per la Home', () => {
    const first = pickDailySeeds(AUTHOR_SEEDS, SACRED_SEEDS, '2026-11-16');
    const second = pickDailySeeds(AUTHOR_SEEDS, SACRED_SEEDS, '2026-11-16');

    expect(first.authorSeed.id).toBe(second.authorSeed.id);
    expect(first.bibleSeed.id).toBe(second.bibleSeed.id);
    expect(first.quranSeed.id).toBe(second.quranSeed.id);
    expect(first.bibleSeed.tradition).toBe('Bibbia');
    expect(first.quranSeed.tradition).toBe('Corano');
  });

  it('pulisce correttamente il markup HTML e fa parsing difensivo di Wikiquote', () => {
    const rawHtml =
      '«Una vita senza <b>ricerca</b> non è degna di essere vissuta.»<sup>[1]</sup><ul><li>(Apologia)</li></ul>';
    const cleaned = cleanWikiHtmlText(rawHtml);
    expect(cleaned).toBe(
      '«Una vita senza ricerca non è degna di essere vissuta.»'
    );

    const parsed = parseWikiquoteHtml(
      `<ul><li>Una vita senza ricerca non è degna di essere vissuta.<ul><li>Apologia di Socrate</li></ul></li><li>Vedi anche</li></ul>`,
      'Socrate'
    );
    expect(parsed).toHaveLength(1);
    expect(parsed[0].text).toContain('Una vita senza ricerca');
    expect(parsed[0].sourceNote).toBe('Apologia di Socrate');
  });

  it('blocca le risposte di errore o rate-limit di MyMemory', () => {
    expect(
      isInvalidMyMemoryResponse(
        'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.',
        200
      )
    ).toBe(true);
    expect(isInvalidMyMemoryResponse('Testo valido', 429)).toBe(true);
    expect(isInvalidMyMemoryResponse('', 200)).toBe(true);
    expect(
      isInvalidMyMemoryResponse('An unexamined life is not worth living.', 200)
    ).toBe(false);
  });

  it('limita la cronologia automatica a 150 voci senza mai rimuovere Preferiti, Note o Citazioni manuali', () => {
    const quotes: Quote[] = [];
    const records: Record<string, UserQuoteRecord> = {};

    for (let i = 0; i < 180; i++) {
      const id = `q-${i}`;
      const isCustom = i === 175;
      quotes.push(makeQuote(id, isCustom));
      records[id] = {
        quoteId: id,
        unlocked: true,
        favorite: i === 170,
        note: i === 172 ? 'Nota importante' : '',
        unlockedAt: '2026-12-26',
      };
    }

    const pruned = pruneDiscoveredHistory(quotes, records, 150);
    expect(pruned).toHaveLength(153);
    expect(pruned.some((q) => q.id === 'q-170')).toBe(true);
    expect(pruned.some((q) => q.id === 'q-172')).toBe(true);
    expect(pruned.some((q) => q.id === 'q-175')).toBe(true);
  });

  it('costruisce il payload esatto di public.mq_user_state con esclusivamente le 8 colonne valide', () => {
    const customQ = makeQuote('custom-1', true);
    const payload = buildMqUserStatePayload(
      'user-123',
      {
        discoveredQuotes: [makeQuote('auto-1', false), customQ],
        records: {
          'auto-1': {
            quoteId: 'auto-1',
            unlocked: true,
            favorite: true,
            note: 'Riflessione locale',
            unlockedAt: '2026-12-29',
          },
        },
        studiedAuthors: { kant: true, socrate: false },
        extraAuthorSeeds: [],
        recentSearches: ['Kant', 'kant', 'Verga'],
      },
      '2026-12-29T12:00:00.000Z'
    );

    expect(Object.keys(payload).sort()).toEqual(
      [...MQ_USER_STATE_COLUMNS].sort()
    );
    expect(Object.keys(payload)).toHaveLength(8);
    expect(payload.user_id).toBe('user-123');
    expect(payload.favorites).toEqual(['auto-1']);
    expect(payload.personal_notes).toEqual({ 'auto-1': 'Riflessione locale' });
    expect(payload.custom_quotes).toHaveLength(1);
    expect(payload.studied_authors).toEqual({ kant: true });
    expect(payload.recent_searches).toEqual(['Kant', 'Verga']);
  });

  it('esegue un merge non distruttivo tra localStorage e Cloud (Supabase)', () => {
    const localCustom = makeQuote('custom-local', true);
    const cloudCustom = makeQuote('custom-cloud', true);

    const merged = mergeLocalAndCloudState(
      {
        discoveredQuotes: [localCustom],
        records: {
          'q-shared': {
            quoteId: 'q-shared',
            unlocked: true,
            favorite: true,
            note: 'Nota scritta su desktop',
            unlockedAt: '2026-12-29',
          },
        },
        studiedAuthors: { kant: true },
        extraAuthorSeeds: [],
        recentSearches: ['Kant'],
      },
      {
        user_id: 'user-123',
        favorites: ['q-cloud-only'],
        personal_notes: {
          'q-shared': 'Nota scritta su mobile',
          'q-cloud-only': 'Appunto cloud',
        },
        custom_quotes: [cloudCustom],
        custom_atlas_authors: [],
        studied_authors: { nietzsche: true },
        recent_searches: ['Nietzsche', 'Kant'],
        updated_at: '2026-12-29T11:00:00.000Z',
      }
    );

    expect(merged.discoveredQuotes.map((q) => q.id)).toEqual(
      expect.arrayContaining(['custom-local', 'custom-cloud'])
    );
    expect(merged.records['q-shared'].favorite).toBe(true);
    expect(merged.records['q-shared'].note).toContain('Nota scritta su desktop');
    expect(merged.records['q-shared'].note).toContain('Nota scritta su mobile');
    expect(merged.records['q-cloud-only'].favorite).toBe(true);
    expect(merged.records['q-cloud-only'].note).toBe('Appunto cloud');
    expect(merged.studiedAuthors).toEqual({ kant: true, nietzsche: true });
    expect(merged.recentSearches).toEqual(['Kant', 'Nietzsche']);
  });

  it('filtra correttamente il Simposio Tematico per tema, tradizione e ricerca testuale', () => {
    const libertyEntries = filterSymposiumEntries(SYMPOSIUM_ENTRIES, {
      themeId: 'liberta',
      tradition: 'all',
    });
    expect(libertyEntries.length).toBeGreaterThanOrEqual(4);
    expect(libertyEntries.every((e) => e.themeId === 'liberta')).toBe(true);

    const stoicOnly = filterSymposiumEntries(SYMPOSIUM_ENTRIES, {
      themeId: 'all',
      tradition: 'Stoicismo',
    });
    expect(stoicOnly.length).toBeGreaterThanOrEqual(3);
    expect(stoicOnly.every((e) => e.tradition === 'Stoicismo')).toBe(true);

    const searchRes = filterSymposiumEntries(SYMPOSIUM_ENTRIES, {
      themeId: 'all',
      tradition: 'all',
      query: 'farfalla',
    });
    expect(searchRes).toHaveLength(1);
    expect(searchRes[0].authorName).toBe('Zhuangzi');
  });

  it('calcola correttamente il Confronto tra Pensatori (VS Filosofico)', () => {
    const voltaire = AUTHOR_SEEDS.find((a) => a.id === 'voltaire')!;
    const kant = AUTHOR_SEEDS.find((a) => a.id === 'kant')!;
    const cmp = compareThinkers(voltaire, kant, AUTHOR_SEEDS);

    expect(cmp.yearGap).toBe(Math.abs(voltaire.sortYear - kant.sortYear));
    expect(cmp.relationshipKind).toBe('direct');
    expect(cmp.contrastHighlights.length).toBeGreaterThanOrEqual(4);
    expect(cmp.left.emblematicQuote.length).toBeGreaterThan(10);
    expect(cmp.right.emblematicQuote.length).toBeGreaterThan(10);
  });

  it('costruisce il grafo direzionale della Mappa Influenze con nodi in ingresso e uscita', () => {
    const graph = buildInfluenceGraph(AUTHOR_SEEDS, 'all', 'all');
    expect(graph.nodes.length).toBe(AUTHOR_SEEDS.length);
    expect(graph.edges.length).toBeGreaterThan(20);

    const kantInfluences = getNodeInfluences(graph, 'kant');
    expect(kantInfluences.incoming.length).toBeGreaterThanOrEqual(1);
    expect(kantInfluences.outgoing.length).toBeGreaterThanOrEqual(1);
    expect(
      kantInfluences.incoming.every(
        (n) => n.sortYear <= AUTHOR_SEEDS.find((a) => a.id === 'kant')!.sortYear
      )
    ).toBe(true);

    const filteredGraph = buildInfluenceGraph(
      AUTHOR_SEEDS,
      'illuminismo_ottocento',
      'illuminismo-criticismo'
    );
    expect(filteredGraph.nodes.map((n) => n.id)).toEqual(
      expect.arrayContaining(['voltaire', 'rousseau', 'adam-smith', 'kant'])
    );
  });

  it('mantiene coerenza storica tra Ideologie e Autori (zero Svevo/Verga su Capitalismo e ruoli Teorico/Critico validi)', () => {
    const validAuthorIds = new Set(AUTHOR_SEEDS.map((a) => a.id));

    for (const ideo of IDEOLOGIES_CATALOG) {
      expect(ideo.linkedAuthors.length).toBeGreaterThanOrEqual(2);
      for (const link of ideo.linkedAuthors) {
        expect(validAuthorIds.has(link.authorId)).toBe(true);
        expect(['Teorico', 'Critico', 'Precursore']).toContain(link.role);
      }
    }

    const capitalism = IDEOLOGIES_CATALOG.find((i) => i.id === 'capitalismo')!;
    expect(capitalism.linkedAuthorIds).not.toContain('svevo');
    expect(capitalism.linkedAuthorIds).not.toContain('verga');
    expect(capitalism.linkedAuthors).toEqual(
      expect.arrayContaining([
        { authorId: 'adam-smith', role: 'Teorico' },
        { authorId: 'marx', role: 'Critico' },
      ])
    );

    const conservatorismo = IDEOLOGIES_CATALOG.find(
      (i) => i.id === 'conservatorismo'
    )!;
    expect(conservatorismo.linkedAuthorIds).not.toContain('verga');

    // Verifica tutti i 13 confronti rapidi VS Filosofico puntino ad autori nel catalogo
    expect(FAMOUS_MATCHUPS.length).toBeGreaterThanOrEqual(12);
    for (const m of FAMOUS_MATCHUPS) {
      expect(validAuthorIds.has(m.leftId)).toBe(true);
      expect(validAuthorIds.has(m.rightId)).toBe(true);
      const left = AUTHOR_SEEDS.find((a) => a.id === m.leftId)!;
      const right = AUTHOR_SEEDS.find((a) => a.id === m.rightId)!;
      const cmp = compareThinkers(left, right, AUTHOR_SEEDS);
      expect(cmp.breakingPoints).toHaveLength(3);
      expect(cmp.left.signatureWork.title.trim().length).toBeGreaterThan(2);
      expect(cmp.right.signatureWork.title.trim().length).toBeGreaterThan(2);
    }

    // Verifica presenza delle 4 grandi correnti aggiunte in Ideologie
    const ideoIds = IDEOLOGIES_CATALOG.map((i) => i.id);
    expect(ideoIds).toEqual(
      expect.arrayContaining([
        'umanesimo',
        'illuminismo',
        'socialismo',
        'esistenzialismo',
        'stoicismo',
      ])
    );
  });

  it('garantisce integrità del catalogo espanso: 0 ID duplicati, signatureWork sul 100%, >=3 citazioni con fonte e zero link orfani in Influenze', () => {
    expect(AUTHOR_SEEDS.length).toBeGreaterThanOrEqual(80);

    // 1. Zero ID duplicati
    const ids = AUTHOR_SEEDS.map((a) => a.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);

    // 2. Presenza di tutti i pilastri chiave aggiunti (inclusi Sun Tzu, Giulio Cesare, Newton)
    expect(AUTHOR_SEEDS.length).toBeGreaterThanOrEqual(86);
    expect(ids).toEqual(
      expect.arrayContaining([
        'omero',
        'esiodo',
        'saffo',
        'sun-tzu',
        'tucidide',
        'giulio-cesare',
        'cicerone',
        'lucrezio',
        'virgilio',
        'orazio',
        'ovidio',
        'petrarca',
        'boccaccio',
        'erasmo',
        'galileo',
        'cervantes',
        'cartesio',
        'hobbes',
        'isaac-newton',
        'montesquieu',
        'goethe',
        'manzoni',
        'victor-hugo',
        'darwin',
        'tolstoj',
        'oscar-wilde',
        'mary-shelley',
        'einstein',
        'kafka',
        'orwell',
        'camus',
        'umberto-eco',
        'feynman',
      ])
    );

    const validSubfolders = new Set(SUBFOLDER_MOVEMENTS.map((s) => s.id));

    for (const author of AUTHOR_SEEDS) {
      // 3. signatureWork, coreThesis e methodApproach completi sul 100% degli autori
      expect(author.signatureWork, `signatureWork mancante su ${author.id}`).toBeDefined();
      expect(author.signatureWork.title.trim().length).toBeGreaterThan(2);
      expect(author.signatureWork.period.trim().length).toBeGreaterThan(2);
      expect(author.signatureWork.whyItMatters.trim().length).toBeGreaterThan(30);
      expect(author.coreThesis.trim().length, `coreThesis mancante su ${author.id}`).toBeGreaterThan(20);
      expect(author.methodApproach.trim().length, `methodApproach mancante su ${author.id}`).toBeGreaterThan(15);

      // 4. Almeno 3 citazioni autentiche con fonte esatta per ogni autore
      expect(
        author.curatedQuotes.length,
        `Meno di 3 citazioni su ${author.id}`
      ).toBeGreaterThanOrEqual(3);
      for (const q of author.curatedQuotes) {
        expect(q.text.trim().length).toBeGreaterThan(8);
        expect(q.work.trim().length).toBeGreaterThan(3);
      }

      // 5. Subfolder valida + zero link orfani e zero self-link in Influenze
      expect(validSubfolders.has(author.subfolderId)).toBe(true);
      expect(author.connectedAuthorIds.length).toBeGreaterThanOrEqual(1);
      for (const targetId of author.connectedAuthorIds) {
        expect(targetId).not.toBe(author.id);
        expect(
          uniqueIds.has(targetId),
          `Link orfano ${author.id} -> ${targetId}`
        ).toBe(true);
      }
    }

    // 6. Verifica catene storiche chiave nel grafo delle influenze
    const fullGraph = buildInfluenceGraph(AUTHOR_SEEDS, 'all', 'all');
    const edgeSet = new Set(fullGraph.edges.map((e) => e.id));
    expect(edgeSet.has('omero->virgilio')).toBe(true);
    expect(edgeSet.has('virgilio->dante-alighieri')).toBe(true);
    expect(edgeSet.has('saffo->orazio')).toBe(true);
    expect(edgeSet.has('sun-tzu->machiavelli')).toBe(true);
    expect(edgeSet.has('giulio-cesare->machiavelli')).toBe(true);
    expect(edgeSet.has('hobbes->rousseau')).toBe(true);
    expect(edgeSet.has('john-locke->montesquieu')).toBe(true);
    expect(edgeSet.has('dostoevskij->nietzsche')).toBe(true);
    expect(edgeSet.has('nietzsche->camus')).toBe(true);
    expect(edgeSet.has('galileo->isaac-newton')).toBe(true);
    expect(edgeSet.has('isaac-newton->einstein')).toBe(true);
    expect(edgeSet.has('einstein->feynman')).toBe(true);

    // 7. Verifica 3 nuovi grandi temi nel Simposio
    const themeIds = SYMPOSIUM_THEMES.map((t) => t.id);
    expect(themeIds).toEqual(
      expect.arrayContaining([
        'amore_bellezza',
        'guerra_destino_memoria',
        'scienza_dubbio_verita',
      ])
    );
    for (const tid of [
      'amore_bellezza',
      'guerra_destino_memoria',
      'scienza_dubbio_verita',
    ] as const) {
      expect(
        filterSymposiumEntries(SYMPOSIUM_ENTRIES, {
          themeId: tid,
          tradition: 'all',
        }).length
      ).toBeGreaterThanOrEqual(5);
    }
  });

  it('garantisce che tutti i 17 dossier storici abbiano immagini reali, autori pertinenti e morale personalizzata (zero template "le parrucche")', () => {
    expect(INQUIRY_SEEDS.length).toBeGreaterThanOrEqual(17);
    const validAuthorIds = new Set(AUTHOR_SEEDS.map((a) => a.id));
    const byId = new Map(INQUIRY_SEEDS.map((i) => [i.id, i]));

    expect(Array.from(byId.keys())).toEqual(
      expect.arrayContaining([
        'caduta-impero-romano-occidente',
        'peste-nera-1348',
        'gutenberg-invenzione-stampa',
        'progetto-manhattan-bomba-atomica',
        'caduta-muro-di-berlino-1989',
      ])
    );

    for (const seed of INQUIRY_SEEDS) {
      expect(seed.coverImageUrl).toMatch(/^https:\/\/.+\.(jpg|jpeg|png|webp)/i);
      expect(seed.moralTakeaway.trim().length).toBeGreaterThan(35);
      expect(seed.moralTakeaway.toLowerCase()).not.toContain('parrucche');
      expect(seed.relatedAuthorIds.length).toBeGreaterThanOrEqual(2);
      for (const authId of seed.relatedAuthorIds) {
        expect(validAuthorIds.has(authId), `Autore orfano ${authId} in ${seed.id}`).toBe(true);
      }
    }

    // Audit specifico richiesto sui collegamenti storici/tematici chiave
    expect(byId.get('big-bang-polvere-di-stelle')!.relatedAuthorIds).toEqual([
      'einstein',
      'isaac-newton',
      'galileo',
      'feynman',
    ]);
    expect(byId.get('idi-di-marzo-cesare-autogol')!.relatedAuthorIds).toEqual([
      'giulio-cesare',
      'cicerone',
      'machiavelli',
    ]);
    expect(byId.get('bolla-tulipani-wall-street-2008')!.relatedAuthorIds).toEqual([
      'adam-smith',
      'marx',
    ]);
    expect(byId.get('rivoluzione-francese-ghigliottina')!.relatedAuthorIds).toEqual([
      'voltaire',
      'rousseau',
      'montesquieu',
    ]);
    expect(byId.get('peste-nera-1348')!.relatedAuthorIds).toEqual([
      'boccaccio',
      'petrarca',
    ]);
    expect(byId.get('progetto-manhattan-bomba-atomica')!.relatedAuthorIds).toEqual([
      'einstein',
      'feynman',
      'arendt',
    ]);
    expect(byId.get('caduta-impero-romano-occidente')!.relatedAuthorIds).toEqual([
      'agostino',
      'marco-aurelio',
      'machiavelli',
    ]);

    // Verifica monogramma MQ nella favicon SVG e collegamento in index.html
    expect(faviconSvgRaw).toContain('>MQ<');
    expect(indexHtmlRaw).toContain('favicon.svg');
  });

  it('valida i 12 segni dello Zodiaco & Origini (immagini storiche, elementi e radici babilonesi/mitologiche)', () => {
    expect(ZODIAC_SIGNS).toHaveLength(12);
    const ids = new Set(ZODIAC_SIGNS.map((z) => z.id));
    expect(ids.size).toBe(12);

    for (const sign of ZODIAC_SIGNS) {
      expect(ZODIAC_ELEMENTS).toContain(sign.element);
      expect(sign.symbol.trim().length).toBeGreaterThan(0);
      expect(sign.imageUrl).toMatch(/^https:\/\/.+\.(jpg|jpeg|png|webp)/i);
      expect(sign.babylonianRoots.trim().length).toBeGreaterThan(40);
      expect(sign.grecoRomanMyth.trim().length).toBeGreaterThan(40);
      expect(sign.symbolicMeaning.trim().length).toBeGreaterThan(30);
      expect(sign.culturalTraits.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('genera La Differenza Chiave logica sia per coppie curate sia per coppie arbitrarie e protegge Raccolta da ospite', () => {
    // 1. Coppia curata: Giulio Cesare vs Sun Tzu
    const cesare = AUTHOR_SEEDS.find((a) => a.id === 'giulio-cesare')!;
    const sunTzu = AUTHOR_SEEDS.find((a) => a.id === 'sun-tzu')!;
    const curatedCmp = compareThinkers(cesare, sunTzu, AUTHOR_SEEDS);
    expect(curatedCmp.keyDifference.isCurated).toBe(true);
    expect(curatedCmp.keyDifference.explanation.length).toBeGreaterThan(60);
    expect(curatedCmp.keyDifference.explanation).toContain('De bello Gallico');

    // 2. Coppia curata: Newton vs Einstein
    const newton = AUTHOR_SEEDS.find((a) => a.id === 'isaac-newton')!;
    const einstein = AUTHOR_SEEDS.find((a) => a.id === 'einstein')!;
    const physCmp = compareThinkers(newton, einstein, AUTHOR_SEEDS);
    expect(physCmp.keyDifference.isCurated).toBe(true);
    expect(physCmp.keyDifference.explanation).toContain('Principia');

    // 3. Coppia casuale non curata: Saffo vs Richard Feynman (motore logico di fallback)
    const saffo = AUTHOR_SEEDS.find((a) => a.id === 'saffo')!;
    const feynman = AUTHOR_SEEDS.find((a) => a.id === 'feynman')!;
    const randomCmp = compareThinkers(saffo, feynman, AUTHOR_SEEDS);
    expect(randomCmp.keyDifference.isCurated).toBe(false);
    expect(randomCmp.keyDifference.explanation.length).toBeGreaterThan(80);
    expect(randomCmp.keyDifference.explanation).toContain('Saffo');
    expect(randomCmp.keyDifference.explanation).toContain('Richard Feynman');

    // 4. Gate di accesso Raccolta (ospite bloccato vs autenticato sbloccato)
    const guestAccess = evaluateCollectionAccess(false);
    expect(guestAccess.allowed).toBe(false);
    expect(guestAccess.requiresAuth).toBe(true);

    const authAccess = evaluateCollectionAccess(true);
    expect(authAccess.allowed).toBe(true);
    expect(authAccess.requiresAuth).toBe(false);

    expect(
      describePendingCollectionAction({
        type: 'toggle_favorite',
        quoteId: 'q-1',
      })
    ).toContain('Preferiti');
  });

  it('valida le 6 tappe cronologiche di Origini & Ere della Vita (earthEras.ts)', () => {
    expect(EARTH_LIFE_ERAS).toHaveLength(6);

    // Verifica ordine cronologico decrescente in milioni di anni fa (startMya)
    for (let i = 1; i < EARTH_LIFE_ERAS.length; i++) {
      expect(EARTH_LIFE_ERAS[i].order).toBe(i + 1);
      expect(EARTH_LIFE_ERAS[i].startMya).toBeLessThan(
        EARTH_LIFE_ERAS[i - 1].startMya
      );
    }

    const eraIds = EARTH_LIFE_ERAS.map((e) => e.id);
    expect(eraIds).toEqual([
      'big-bang-cosmologia',
      'adeano-archeano',
      'proterozoico',
      'paleozoico',
      'mesozoico',
      'cenozoico',
    ]);

    for (const era of EARTH_LIFE_ERAS) {
      expect(era.title.trim().length).toBeGreaterThan(5);
      expect(era.timeframe.trim().length).toBeGreaterThan(5);
      expect(era.earthConditions.trim().length).toBeGreaterThan(30);
      expect(era.lifeHighlights.length).toBeGreaterThanOrEqual(3);
      expect(era.turningPoint.trim().length).toBeGreaterThan(30);
      expect(era.whyItMattersToday.trim().length).toBeGreaterThan(30);
      expect(era.subPeriods.length).toBeGreaterThanOrEqual(3);
      expect(era.imageUrl).toMatch(/^https:\/\/.+\.(jpg|jpeg|png|webp)/i);
    }

    const paleozoico = EARTH_LIFE_ERAS.find((e) => e.id === 'paleozoico')!;
    const mesozoico = EARTH_LIFE_ERAS.find((e) => e.id === 'mesozoico')!;
    const cenozoico = EARTH_LIFE_ERAS.find((e) => e.id === 'cenozoico')!;
    expect(paleozoico.subPeriods.map((s) => s.name)).toEqual(
      expect.arrayContaining(['Cambriano', 'Devoniano', 'Carbonifero', 'Permiano'])
    );
    expect(mesozoico.subPeriods.map((s) => s.name)).toEqual(
      expect.arrayContaining(['Triassico', 'Giurassico', 'Cretaceo'])
    );
    expect(cenozoico.subPeriods.length).toBeGreaterThanOrEqual(3);
  });

  it('valida public/data/live-investigations.json e la funzione di validazione schema', () => {
    const raw = liveInvestigationsJson;
    const check = validateLiveInvestigationsPayload(raw);

    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(raw.items.length).toBeGreaterThanOrEqual(4);
    for (const item of raw.items) {
      expect(item.hypotheses.length).toBeGreaterThanOrEqual(2);
      expect(item.sources.length).toBeGreaterThanOrEqual(1);
      expect(item.imageUrl).toMatch(/^https?:\/\//i);
    }

    // Verifica che il validatore rifiuti payload incompleti
    const badCheck = validateLiveInvestigationsPayload({
      updatedAt: 'not-a-date',
      items: [{ id: 'x', hypotheses: [{ label: 'solo una' }] }],
    });
    expect(badCheck.valid).toBe(false);
    expect(badCheck.errors.length).toBeGreaterThan(0);
  });

  it('organizza filosofi e poeti in Costellazioni / Correnti con appunti del Quaderno senza prefisso duplicato', () => {
    const illuminismoSubfolder = SUBFOLDER_MOVEMENTS.find(
      (sf) => sf.id === 'illuminismo-criticismo'
    );
    expect(illuminismoSubfolder).toBeDefined();

    const illuministi = filterAuthorSeeds(AUTHOR_SEEDS, {
      subfolderId: 'illuminismo-criticismo',
    });
    expect(illuministi.map((a) => a.id)).toEqual(
      expect.arrayContaining(['voltaire', 'rousseau', 'adam-smith', 'kant'])
    );

    expect(SIMON_STUDY_NOTES.length).toBeGreaterThanOrEqual(8);
    expect(
      SIMON_STUDY_NOTES.every(
        (n) =>
          n.simonSays.trim().length > 20 &&
          !/^Simon dice:/i.test(n.simonSays.trim())
      )
    ).toBe(true);

    expect(INQUIRY_SEEDS.length).toBeGreaterThanOrEqual(11);
    expect(INQUIRY_SEEDS.every((inq) => inq.question.length <= 85)).toBe(true);

    const ideologyIds = IDEOLOGIES_CATALOG.map((i) => i.id);
    expect(ideologyIds).toEqual(
      expect.arrayContaining([
        'socialismo',
        'comunismo',
        'capitalismo',
        'liberalismo',
        'anarchismo',
        'conservatorismo',
        'nazionalismo',
        'fascismo',
      ])
    );
  });

  it('filtra e ordina cronologicamente le citazioni salvate nella Raccolta', () => {
    const sampleQuotes: Quote[] = [
      {
        ...makeQuote('q-1'),
        authorId: 'pasolini',
        author: 'Pier Paolo Pasolini',
        work: 'Scritti corsari',
        dateLabel: '1974 AD',
        sortYear: 1974,
        tags: ['Pasolini'],
        historicalEvent: {
          title: 'Anni di piombo',
          yearLabel: '1974 AD',
          description: 'Contesto.',
        },
      },
      { ...makeQuote('q-2'), author: 'Socrate', sortYear: -399 },
    ];

    const filtered = filterQuotes(sampleQuotes, { query: 'Socrate' });
    expect(filtered).toHaveLength(1);

    const timeline = getChronologicalTimeline(sampleQuotes);
    expect(timeline[0].id).toBe('q-2');
    expect(timeline[1].id).toBe('q-1');
  });

  it('deduplica le tappe di studio (Tappa 1 ≠ Tappa 2), usa etichette coerenti per non-persone ed esclude sezioni tecniche', () => {
    const extract =
      'Atlantide è una leggendaria isola menzionata per la prima volta dal filosofo greco Platone nei dialoghi Timeo e Crizia intorno al 360 a.C.';
    const kind = classifyWikiEntity('Atlantide', 'isola leggendaria', extract);
    expect(kind).toBe('myth');

    const epoch = suggestEpochForWikiEntry('Atlantide', 'isola leggendaria', extract);
    expect(epoch.epochId).toBe('origini_cosmo');

    const seed = {
      ...AUTHOR_SEEDS[0],
      id: 'wiki-atlantide',
      name: 'Atlantide',
      role: 'Isola leggendaria',
      epochId: epoch.epochId,
      subfolderId: epoch.subfolderId,
      yearBadge: epoch.yearBadge,
      sortYear: epoch.sortYear,
      wikiTitle: 'Atlantide',
      wikiquoteTitle: 'Atlantide',
      historicalEventLabel: 'Dialoghi di Platone',
      historicalEventWiki: 'Atlantide',
      satiricalHook: extract,
      connectionNote: 'Mito & Leggenda · Voce Wikipedia IT',
      isUserAdded: false,
      entityKind: kind,
      sourceUrl: 'https://it.wikipedia.org/wiki/Atlantide',
    };

    const chapters = buildDeduplicatedStudyChapters({
      seed,
      entityKind: kind,
      summaryExtract: extract,
      sections: [
        // Sezione duplicata dell'incipit + titolo legacy "Il Ritratto in Breve" -> deve essere scartata
        {
          title: 'Il Ritratto in Breve',
          content: extract,
          fullContent: extract,
        },
        // Sezione reale che ripete l'incipit -> deve essere deduplicata
        {
          title: 'Introduzione ripetuta',
          content: `${extract} Ulteriore testo uguale all'inizio.`,
          fullContent: `${extract} Ulteriore testo uguale all'inizio.`,
        },
        // Sezioni reali distinte -> devono restare
        {
          title: 'Il racconto di Platone',
          content:
            'Nei dialoghi Timeo e Crizia, Platone descrive Atlantide come una potenza navale situata oltre le Colonne d’Ercole che sfidò Atene prima di inabissarsi.',
          fullContent:
            'Nei dialoghi Timeo e Crizia, Platone descrive Atlantide come una potenza navale situata oltre le Colonne d’Ercole che sfidò Atene prima di inabissarsi.\n\nSecondo la maggior parte degli storici moderni il racconto aveva valore allegorico e filosofico.',
        },
        {
          title: 'Ipotesi storiche e geologiche',
          content:
            'Diversi studiosi hanno collegato il mito all’eruzione minoica di Santorini (Thera) del XVII secolo a.C. e al collasso della civiltà cretese.',
        },
        // Sezioni tecniche -> devono essere escluse
        { title: 'Note', content: 'Elenco di note bibliografiche con oltre cinquanta caratteri per testare il filtro.' },
        { title: 'Bibliografia', content: 'Platone, Timeo e Crizia, edizione critica con note di commento integrali.' },
        { title: 'Voci correlate', content: 'Platone, Colonne d’Ercole, Civiltà minoica, Santorini, Lemuria, Mu.' },
        { title: 'Altri progetti', content: 'Wikimedia Commons contiene immagini o altri file su Atlantide.' },
      ],
    });

    expect(chapters.length).toBe(3);
    expect(chapters[0].title).toBe('Panoramica & Definizione');
    expect(chapters[0].title).not.toMatch(/Chi era davvero|Dietro il Mito/i);
    expect(chapters[1].title).toBe('Il racconto di Platone');
    expect(chapters[2].title).toBe('Ipotesi storiche e geologiche');
    expect(chapters[0].content).not.toBe(chapters[1].content);
    expect(chapters.map((c) => c.title)).not.toEqual(
      expect.arrayContaining(['Il Ritratto in Breve', 'Note', 'Bibliografia', 'Voci correlate', 'Altri progetti'])
    );
    expect(chapters[1].wikiSectionUrl).toBe(
      'https://it.wikipedia.org/wiki/Atlantide#Il_racconto_di_Platone'
    );
  });

  it('serializza voci aggiunte alla Storia in custom_atlas_authors (8 colonne esatte), previene duplicati e rimuove in modo pulito', () => {
    const customEntry = {
      ...AUTHOR_SEEDS[0],
      id: 'wiki-atlantide',
      name: 'Atlantide',
      role: 'Isola leggendaria',
      epochId: 'origini_cosmo' as const,
      subfolderId: 'big-bang-mito-logos',
      yearBadge: 'Origini & Mito',
      sortYear: -900,
      wikiTitle: 'Atlantide',
      wikiquoteTitle: 'Atlantide',
      historicalEventLabel: 'Mito platonico',
      historicalEventWiki: 'Atlantide',
      satiricalHook: 'Isola leggendaria descritta da Platone.',
      connectionNote: 'Mito & Leggenda',
      entityKind: 'myth' as const,
      sourceUrl: 'https://it.wikipedia.org/wiki/Atlantide',
      portraitUrl: 'https://upload.wikimedia.org/wikipedia/commons/sample.jpg',
    };

    // Aggiunta + prevenzione duplicati (stesso id o stesso wikiTitle con id diverso)
    const afterFirst = upsertCustomAtlasEntry([], customEntry);
    expect(afterFirst).toHaveLength(1);
    expect(afterFirst[0].isUserAdded).toBe(true);

    const afterDuplicateId = upsertCustomAtlasEntry(afterFirst, customEntry);
    expect(afterDuplicateId).toHaveLength(1);

    const afterDuplicateWiki = upsertCustomAtlasEntry(afterDuplicateId, {
      ...customEntry,
      id: 'wiki-atlantide-clone',
      epochId: 'antichita',
    });
    expect(afterDuplicateWiki).toHaveLength(1);
    expect(afterDuplicateWiki[0].epochId).toBe('antichita');

    // Serializzazione nel payload rigoroso a 8 colonne di public.mq_user_state
    const payload = buildMqUserStatePayload('user-uuid-42', {
      discoveredQuotes: [],
      records: {},
      studiedAuthors: {},
      extraAuthorSeeds: afterDuplicateWiki,
      recentSearches: ['Atlantide'],
    });
    expect(Object.keys(payload).sort()).toEqual([...MQ_USER_STATE_COLUMNS].sort());
    expect(Object.keys(payload)).toHaveLength(8);
    expect(payload.custom_atlas_authors).toHaveLength(1);
    expect(payload.custom_atlas_authors[0].wikiTitle).toBe('Atlantide');
    expect(payload.custom_atlas_authors[0].isUserAdded).toBe(true);

    // Messaggio gate ospite per save_atlas_entry
    const pendingHint = describePendingCollectionAction({
      type: 'save_atlas_entry',
      entry: customEntry,
    });
    expect(pendingHint).toMatch(/Atlantide/);

    // Rimozione pulita
    const afterRemove = removeCustomAtlasEntry(afterDuplicateWiki, 'Atlantide');
    expect(afterRemove).toHaveLength(0);
  });

  it('rimuove tecnicismi SQL (mq_user_state, CLOUD SYNC OPZIONALE · UE) dai testi UI e salva inchieste nelle 8 colonne valide senza duplicati', () => {
    // 1. Nessuna occorrenza di mq_user_state o kicker tecnici nei testi visibili UI
    expect(authModalRaw).not.toMatch(/mq_user_state/i);
    expect(authModalRaw).not.toMatch(/Cloud Sync Opzionale\s*·\s*UE/i);
    expect(collectionSectionRaw).not.toMatch(/mq_user_state/i);
    expect(collectionSectionRaw).not.toMatch(/Cloud Sync UE \(Francoforte\)/i);
    expect(collectionGateRaw).not.toMatch(/mq_user_state/i);
    expect(guidedToursRaw).not.toMatch(/mq_user_state/i);

    // 2. Sezioni deduplicate & Morale specifica per una ricerca in Inchieste (es. Guerra di Troia)
    const troyExtract =
      'La guerra di Troia fu uno dei conflitti più celebri della mitologia greca, combattuto dagli Achei contro la città di Troia e raccontato nell’Iliade di Omero.';
    const steps = buildDeduplicatedInquirySteps({
      title: 'Guerra di Troia',
      wikiTitle: 'Guerra_di_Troia',
      summaryExtract: troyExtract,
      whyItHappened: troyExtract,
      sections: [
        { title: 'Il Ritratto in Breve', content: troyExtract },
        {
          title: 'Le fonti epiche e archeologiche',
          content:
            'Gli scavi di Heinrich Schliemann a Hisarlık nel XIX secolo dimostrarono l’esistenza di un insediamento strategico sullo stretto dei Dardanelli.',
        },
        { title: 'Note', content: 'Note bibliografiche di lunghezza superiore a cinquanta caratteri per test.' },
        { title: 'Voci correlate', content: 'Iliade, Odissea, Omero, Achille, Ulisse, Ettore, Priamo.' },
      ],
    });
    expect(steps.length).toBe(2);
    expect(steps[0].phaseTitle).toBe('Panoramica & Cause');
    expect(steps[1].phaseTitle).toBe('Le fonti epiche e archeologiche');

    const moral = buildSpecificInquiryMoral({
      title: 'Guerra di Troia',
      description: 'conflitto della mitologia greca',
      extract: troyExtract,
    });
    expect(moral).toMatch(/Guerra di Troia/);
    expect(moral).not.toMatch(/parrucche/i);

    const sampleInquiry = {
      id: 'live-inq-guerra-di-troia',
      category: 'Potere, Congiure & Rivoluzioni' as const,
      question: 'Guerra di Troia',
      subtitle: 'Guerra di Troia — conflitto mitologico',
      satiricalHook: 'Guerra di Troia: conflitto della mitologia greca.',
      epochId: 'origini_cosmo' as const,
      periodLabel: 'Origini & Mito',
      protagonistName: 'Guerra di Troia',
      protagonistWikiTitle: 'Guerra_di_Troia',
      portraitUrl: 'https://upload.wikimedia.org/wikipedia/commons/sample.jpg',
      whyItHappened: troyExtract,
      overview: troyExtract,
      steps,
      presentRepercussions: 'Archetipo letterario e culturale dell’Occidente.',
      philosophicalTakeaway: moral,
      relatedQuoteIds: [],
      relatedAuthorIds: ['omero', 'virgilio'],
      tags: ['Guerra di Troia'],
      isCustom: true,
      sourceUrl: 'https://it.wikipedia.org/wiki/Guerra_di_Troia',
    };

    expect(buildMoralDeepDiveParagraphs(sampleInquiry).length).toBeGreaterThanOrEqual(3);

    // 3. Salvataggio senza duplicati + payload rigorosamente sulle 8 colonne SQL + merge Cloud
    const savedOnce = upsertSavedInquiry([], sampleInquiry);
    expect(savedOnce).toHaveLength(1);
    expect(isInquirySavedInList(savedOnce, sampleInquiry)).toBe(true);

    const savedTwice = upsertSavedInquiry(savedOnce, {
      ...sampleInquiry,
      id: 'live-inq-duplicate-ts',
    });
    expect(savedTwice).toHaveLength(1);

    const payload = buildMqUserStatePayload('user-uuid-99', {
      discoveredQuotes: [],
      records: {},
      studiedAuthors: {},
      extraAuthorSeeds: [],
      recentSearches: ['Guerra di Troia'],
      savedInquiries: savedTwice,
    });
    expect(Object.keys(payload).sort()).toEqual([...MQ_USER_STATE_COLUMNS].sort());
    expect(Object.keys(payload)).toHaveLength(8);

    // Merge non distruttivo dal Cloud: recupera l'inchiesta senza inquinare le note delle citazioni
    const merged = mergeLocalAndCloudState(
      {
        discoveredQuotes: [],
        records: {},
        studiedAuthors: {},
        extraAuthorSeeds: [],
        recentSearches: [],
        savedInquiries: [],
      },
      payload
    );
    expect(merged.savedInquiries).toHaveLength(1);
    expect(merged.savedInquiries[0].question).toBe('Guerra di Troia');
    expect(Object.keys(merged.records)).toHaveLength(0);

    // Messaggio gate ospite privo di tecnicismi SQL
    const hint = describePendingCollectionAction({
      type: 'save_inquiry',
      inquiry: sampleInquiry,
    });
    expect(hint).toMatch(/Guerra di Troia/);
    expect(hint).not.toMatch(/mq_user_state/i);

    // Rimozione pulita
    const afterRemoveInq = removeSavedInquiryFromList(
      merged.savedInquiries,
      merged.savedInquiries[0].id
    );
    expect(afterRemoveInq).toHaveLength(0);
  });
});

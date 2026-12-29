/**
 * Pipeline automatica a costo zero per aggiornare public/data/live-investigations.json:
 * 1) Legge esclusivamente process.env.GEMINI_API_KEY (mai variabili VITE_*)
 * 2) Scarica in parallelo feed RSS pubblici affidabili (anti-allucinazione)
 * 3) Sintetizza 4–6 dossier strutturati via Gemini API (gemini-2.5-flash, JSON mode)
 * 4) Verifica immagini reali da Wikimedia Commons (non SVG, risoluzione >= 500px, fallback fotografici reali)
 * 5) Valida rigorosamente lo schema e scrive in modo atomico senza mai corrompere un JSON esistente.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(
  __dirname,
  '../public/data/live-investigations.json'
);

const RSS_FEEDS = [
  { name: 'ANSA Mondo', url: 'https://www.ansa.it/sito/notizie/mondo/mondo_rss.xml' },
  { name: 'ANSA Politica', url: 'https://www.ansa.it/sito/notizie/politica/politica_rss.xml' },
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'The Guardian World', url: 'https://www.theguardian.com/world/rss' },
  { name: 'Euronews', url: 'https://it.euronews.com/rss' },
];

const VERIFIED_FALLBACK_PHOTOS = [
  {
    match: /europ|ue|bruxelles|nato|diplom|politic|guerr|conflitt/i,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Belgique_-_Bruxelles_-_Schuman_-_Berlaymont_-_01.jpg/960px-Belgique_-_Bruxelles_-_Schuman_-_Berlaymont_-_01.jpg',
    imageCredit: 'Wikimedia Commons · Palazzo Berlaymont, Bruxelles',
  },
  {
    match: /ai|intelligenz|tech|energ|elettr|climat|data/i,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Utah_Data_Center_Panorama_%28cropped%29.jpg/960px-Utah_Data_Center_Panorama_%28cropped%29.jpg',
    imageCredit: 'Wikimedia Commons · Infrastruttura Data Center',
  },
  {
    match: /econom|mercat|dazi|commerc|finanz|banche|petrol|inflaz/i,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/MAERSK_MC_KINNEY_M%C3%96LLER_%26_MARSEILLE_MAERSK_%2848694054418%29.jpg/960px-MAERSK_MC_KINNEY_M%C3%96LLER_%26_MARSEILLE_MAERSK_%2848694054418%29.jpg',
    imageCredit: 'Wikimedia Commons · Commercio marittimo globale',
  },
  {
    match: /spazi|scienz|nasa|luna|fisic|medicin|ricerc/i,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/2a/JWST_spacecraft_model_3.png',
    imageCredit: 'Wikimedia Commons / NASA · James Webb Space Telescope',
  },
];

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateLiveInvestigationsPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: ['Payload non valido'] };
  }
  if (
    typeof payload.updatedAt !== 'string' ||
    Number.isNaN(Date.parse(payload.updatedAt))
  ) {
    errors.push('updatedAt non valido');
  }
  if (!Array.isArray(payload.items) || payload.items.length < 1) {
    errors.push('items mancante o vuoto');
    return { valid: false, errors };
  }

  payload.items.forEach((item, idx) => {
    const p = `items[${idx}]`;
    for (const f of ['id', 'title', 'category', 'publishedAt', 'summary', 'imageCredit']) {
      if (typeof item?.[f] !== 'string' || !item[f].trim()) {
        errors.push(`${p}.${f} mancante`);
      }
    }
    if (!isValidHttpUrl(item?.imageUrl)) {
      errors.push(`${p}.imageUrl non valido`);
    }
    if (
      !Array.isArray(item?.confirmedFacts) ||
      item.confirmedFacts.length < 2 ||
      !item.confirmedFacts.every((x) => typeof x === 'string' && x.trim())
    ) {
      errors.push(`${p}.confirmedFacts invalido`);
    }
    if (
      !Array.isArray(item?.hypotheses) ||
      item.hypotheses.length < 2 ||
      !item.hypotheses.every(
        (h) =>
          h &&
          typeof h.label === 'string' &&
          h.label.trim() &&
          typeof h.stance === 'string' &&
          h.stance.trim() &&
          typeof h.explanation === 'string' &&
          h.explanation.trim()
      )
    ) {
      errors.push(`${p}.hypotheses invalido`);
    }
    if (
      !Array.isArray(item?.sources) ||
      item.sources.length < 1 ||
      !item.sources.every(
        (s) => s && typeof s.name === 'string' && s.name.trim() && isValidHttpUrl(s.url)
      )
    ) {
      errors.push(`${p}.sources invalido`);
    }
  });

  return { valid: errors.length === 0, errors };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'MemorableQuotesBot/1.0 (https://github.com/simonkolaaa)',
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function decodeXmlEntities(str) {
  return (str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, '’')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xmlText, sourceName) {
  const items = [];
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(xmlText)) !== null) {
    const block = m[1];
    const title = decodeXmlEntities(
      block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''
    );
    const link = decodeXmlEntities(
      block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] || ''
    );
    const description = decodeXmlEntities(
      block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] || ''
    );
    const pubDate = decodeXmlEntities(
      block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] || ''
    );

    if (title.length >= 15 && isValidHttpUrl(link)) {
      items.push({
        source: sourceName,
        title,
        link,
        description: description.slice(0, 260),
        pubDate,
      });
    }
    if (items.length >= 12) break;
  }
  return items;
}

async function collectRssHeadlines() {
  const settled = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      const res = await fetchWithTimeout(feed.url, {}, 9000);
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRssItems(xml, feed.name);
    })
  );

  const all = [];
  for (const s of settled) {
    if (s.status === 'fulfilled') all.push(...s.value);
  }
  return all.slice(0, 45);
}

function pickFallbackPhoto(textHint) {
  const found = VERIFIED_FALLBACK_PHOTOS.find((p) => p.match.test(textHint));
  return found || VERIFIED_FALLBACK_PHOTOS[0];
}

async function searchWikimediaCommons(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=960&format=json`;
  const res = await fetchWithTimeout(url, {}, 8000);
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});
  const valid = pages.find((page) => {
    const info = page?.imageinfo?.[0];
    if (!info) return false;
    const mimeOk = /^image\/(jpeg|png|webp)$/i.test(info.mime || '');
    const notIcon = !/(icon|logo|symbol|flag|map_blank|pictogram|coat_of_arms)/i.test(
      page.title || ''
    );
    return mimeOk && notIcon && info.width >= 500 && (info.thumburl || info.url);
  });
  if (!valid) return null;
  const info = valid.imageinfo[0];
  const cleanUrl = (info.thumburl || info.url).split('?')[0];
  const artistRaw = info?.extmetadata?.Artist?.value || 'Wikimedia Commons';
  const credit = decodeXmlEntities(artistRaw).slice(0, 70) || 'Wikimedia Commons';
  return {
    imageUrl: cleanUrl,
    imageCredit: `Wikimedia Commons · ${credit}`,
  };
}

async function searchWikipediaLeadPhoto(query) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=960&format=json`;
  const res = await fetchWithTimeout(url, {}, 8000);
  if (!res.ok) return null;
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {}).sort(
    (a, b) => (a.index ?? 99) - (b.index ?? 99)
  );
  const valid = pages.find((page) => {
    const src = page?.thumbnail?.source || '';
    const w = page?.thumbnail?.width || 0;
    const notSvgOrIcon =
      src &&
      !/\.svg/i.test(src) &&
      !/(icon|logo|symbol|flag_of|coat_of_arms|map_blank|locator_map)/i.test(src);
    return notSvgOrIcon && w >= 400;
  });
  if (!valid) return null;
  return {
    imageUrl: valid.thumbnail.source.split('?')[0],
    imageCredit: `Wikimedia Commons · ${valid.title}`,
  };
}

async function resolveWikimediaPhoto(query, fallbackHint) {
  const cleanQuery = (query || '').trim();
  const shortQuery = cleanQuery.split(/\s+/).slice(0, 2).join(' ');

  if (cleanQuery) {
    try {
      const fromCommons = await searchWikimediaCommons(cleanQuery);
      if (fromCommons) return fromCommons;

      const fromWiki = await searchWikipediaLeadPhoto(cleanQuery);
      if (fromWiki) return fromWiki;

      if (shortQuery && shortQuery !== cleanQuery) {
        const fromWikiShort = await searchWikipediaLeadPhoto(shortQuery);
        if (fromWikiShort) return fromWikiShort;
      }
    } catch {
      // fallback fotografico reale sotto
    }
  }
  const fb = pickFallbackPhoto(fallbackHint);
  return { imageUrl: fb.imageUrl, imageCredit: fb.imageCredit };
}

async function generateDossiersWithGemini(apiKey, preferredModel, headlines) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const feedContext = headlines
    .map(
      (h, idx) =>
        `[${idx + 1}] (${h.source}) ${h.title} — ${h.description} | URL: ${h.link}`
    )
    .join('\n');

  const prompt = `Sei il redattore capo di "Memorable Quotes", rivista culturale e di approfondimento storico-politico in italiano.
Data odierna: ${todayIso}.

REGOLA ANTI-ALLUCINAZIONE OBBLIGATORIA:
Usa ESCLUSIVAMENTE le notizie reali riportate nei feed RSS qui sotto. Non inventare mai fatti, cifre, date o URL.

COMPITO:
Raggruppa i 4-5 grandi temi geopolitici, economici, sociali o scientifici più rilevanti presenti nelle notizie sotto e genera un JSON valido con la struttura ESATTA:
{
  "items": [
    {
      "id": "slug-univoco-breve",
      "title": "Titolo editoriale incisivo in italiano (max 85 caratteri)",
      "category": "Categoria sintetica (es. Geopolitica, Economia & Mercati, Scienza & Energia, Società)",
      "publishedAt": "${todayIso}",
      "summary": "Sintesi chiara e bilanciata in 2 frasi.",
      "confirmedFacts": ["Fatto accertato 1", "Fatto accertato 2", "Fatto accertato 3"],
      "hypotheses": [
        {
          "label": "Nome sintetico scenario/ipotesi 1",
          "stance": "Chiave di lettura (2-3 parole)",
          "explanation": "Spiegazione equilibrata in 2 frasi."
        },
        {
          "label": "Nome sintetico scenario/ipotesi 2",
          "stance": "Chiave di lettura opposta/complementare",
          "explanation": "Spiegazione equilibrata in 2 frasi."
        }
      ],
      "imageSearchQuery": "Clean English photographic search term for Wikimedia Commons (no icons/logos)",
      "sources": [
        { "name": "Nome testata", "url": "URL esatto preso dai feed qui sotto" }
      ]
    }
  ]
}

NOTIZIE REALI DAI FEED RSS:
${feedContext}`;

  const candidateModels = Array.from(
    new Set([
      preferredModel,
      'gemini-2.5-flash',
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-2.5-flash-lite',
    ].filter(Boolean))
  );

  let lastError = null;
  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.3,
            },
          }),
        },
        30000
      );

      if (res.status === 404) {
        const errText = await res.text().catch(() => '');
        console.warn(
          `[update:investigations] Modello ${model} non disponibile (HTTP 404), provo fallback...`
        );
        lastError = new Error(
          `Gemini API HTTP 404 (${model}): ${errText.slice(0, 140)}`
        );
        break;
      }

      if (res.status === 503 || res.status === 429) {
        const errText = await res.text().catch(() => '');
        console.warn(
          `[update:investigations] Modello ${model} sovraccarico (HTTP ${res.status}, tentativo ${attempt}/2)...`
        );
        lastError = new Error(
          `Gemini API HTTP ${res.status} (${model}): ${errText.slice(0, 140)}`
        );
        await new Promise((r) => setTimeout(r, 2500));
        continue;
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(
          `Gemini API HTTP ${res.status} (${model}): ${errText.slice(0, 200)}`
        );
      }

      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!rawText) {
        throw new Error(`Risposta vuota da Gemini API (${model}).`);
      }
      console.log(`[update:investigations] Sintesi completata con ${model}.`);
      return JSON.parse(rawText);
    }
  }

  throw lastError || new Error('Nessun modello Gemini disponibile.');
}

async function atomicWriteJson(filePath, payload) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp-${Date.now()}`;
  await fs.writeFile(tmpPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  await fs.rename(tmpPath, filePath);
}

async function main() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

  if (!apiKey) {
    console.warn(
      '[update:investigations] GEMINI_API_KEY non configurata: mantengo intatto public/data/live-investigations.json.'
    );
    process.exit(0);
  }

  console.log('[update:investigations] Raccolta feed RSS pubblici...');
  const headlines = await collectRssHeadlines();
  if (headlines.length < 4) {
    console.error(
      `[update:investigations] Troppi pochi articoli dai feed RSS (${headlines.length}). File esistente preservato.`
    );
    process.exit(1);
  }
  console.log(
    `[update:investigations] Raccolti ${headlines.length} titoli reali. Sintesi con ${model}...`
  );

  const generated = await generateDossiersWithGemini(apiKey, model, headlines);
  const rawItems = Array.isArray(generated?.items) ? generated.items : [];

  const enrichedItems = [];
  for (const item of rawItems.slice(0, 6)) {
    const photo = await resolveWikimediaPhoto(
      item.imageSearchQuery,
      `${item.category || ''} ${item.title || ''}`
    );
    enrichedItems.push({
      id: String(item.id || '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, ''),
      title: String(item.title || '').trim(),
      category: String(item.category || 'Attualità').trim(),
      publishedAt: String(
        item.publishedAt || new Date().toISOString().slice(0, 10)
      ).trim(),
      summary: String(item.summary || '').trim(),
      confirmedFacts: Array.isArray(item.confirmedFacts)
        ? item.confirmedFacts.slice(0, 4).map((f) => String(f).trim())
        : [],
      hypotheses: Array.isArray(item.hypotheses)
        ? item.hypotheses.slice(0, 3).map((h) => ({
            label: String(h?.label || '').trim(),
            stance: String(h?.stance || '').trim(),
            explanation: String(h?.explanation || '').trim(),
          }))
        : [],
      imageSearchQuery: String(item.imageSearchQuery || '').trim(),
      imageUrl: photo.imageUrl,
      imageCredit: photo.imageCredit,
      sources: Array.isArray(item.sources)
        ? item.sources
            .filter((s) => s && isValidHttpUrl(s.url))
            .slice(0, 4)
            .map((s) => ({
              name: String(s.name || 'Fonte').trim(),
              url: String(s.url).trim(),
            }))
        : [],
    });
    // Breve pausa gentile verso Wikimedia Commons
    await new Promise((r) => setTimeout(r, 350));
  }

  const finalPayload = {
    updatedAt: new Date().toISOString(),
    items: enrichedItems,
  };

  const validation = validateLiveInvestigationsPayload(finalPayload);
  if (!validation.valid) {
    console.error(
      '[update:investigations] Validazione schema fallita, file esistente NON toccato:',
      validation.errors
    );
    process.exit(1);
  }

  await atomicWriteJson(OUTPUT_PATH, finalPayload);
  console.log(
    `[update:investigations] Scrittura atomica completata (${finalPayload.items.length} dossier in public/data/live-investigations.json).`
  );
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  main().catch((err) => {
    console.error('[update:investigations] Errore (file esistente preservato):', err.message);
    process.exit(1);
  });
}

export interface LiveInvestigationHypothesis {
  label: string;
  stance: string;
  explanation: string;
}

export interface LiveInvestigationSource {
  name: string;
  url: string;
}

export interface LiveInvestigationItem {
  id: string;
  title: string;
  category: string;
  publishedAt: string;
  summary: string;
  confirmedFacts: string[];
  hypotheses: LiveInvestigationHypothesis[];
  imageSearchQuery?: string;
  imageUrl: string;
  imageCredit: string;
  sources: LiveInvestigationSource[];
}

export interface LiveInvestigationsPayload {
  updatedAt: string;
  items: LiveInvestigationItem[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validatore rigoroso dello schema di public/data/live-investigations.json
 * (condiviso tra UI, unit test Vitest e pipeline di aggiornamento).
 */
export function validateLiveInvestigationsPayload(
  payload: unknown
): ValidationResult {
  const errors: string[] = [];

  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: ['Payload non valido o vuoto.'] };
  }

  const obj = payload as Record<string, unknown>;

  if (!isNonEmptyString(obj.updatedAt) || Number.isNaN(Date.parse(obj.updatedAt))) {
    errors.push('Campo top-level updatedAt mancante o non ISO valido.');
  }

  if (!Array.isArray(obj.items) || obj.items.length < 1) {
    errors.push('Campo items deve essere un array non vuoto.');
    return { valid: false, errors };
  }

  obj.items.forEach((raw, idx) => {
    const prefix = `items[${idx}]`;
    if (!raw || typeof raw !== 'object') {
      errors.push(`${prefix} non è un oggetto valido.`);
      return;
    }
    const item = raw as Record<string, unknown>;

    if (!isNonEmptyString(item.id)) errors.push(`${prefix}.id mancante.`);
    if (!isNonEmptyString(item.title)) errors.push(`${prefix}.title mancante.`);
    if (!isNonEmptyString(item.category)) errors.push(`${prefix}.category mancante.`);
    if (!isNonEmptyString(item.publishedAt)) errors.push(`${prefix}.publishedAt mancante.`);
    if (!isNonEmptyString(item.summary)) errors.push(`${prefix}.summary mancante.`);
    if (!isValidHttpUrl(item.imageUrl)) {
      errors.push(`${prefix}.imageUrl mancante o URL non valido.`);
    }
    if (!isNonEmptyString(item.imageCredit)) {
      errors.push(`${prefix}.imageCredit mancante.`);
    }

    if (
      !Array.isArray(item.confirmedFacts) ||
      item.confirmedFacts.length < 2 ||
      !item.confirmedFacts.every(isNonEmptyString)
    ) {
      errors.push(`${prefix}.confirmedFacts deve contenere almeno 2 fatti accertati.`);
    }

    if (!Array.isArray(item.hypotheses) || item.hypotheses.length < 2) {
      errors.push(`${prefix}.hypotheses deve contenere almeno 2 ipotesi a confronto.`);
    } else {
      item.hypotheses.forEach((hyp, hIdx) => {
        const h = hyp as Record<string, unknown>;
        if (
          !h ||
          !isNonEmptyString(h.label) ||
          !isNonEmptyString(h.stance) ||
          !isNonEmptyString(h.explanation)
        ) {
          errors.push(`${prefix}.hypotheses[${hIdx}] incompleta.`);
        }
      });
    }

    if (!Array.isArray(item.sources) || item.sources.length < 1) {
      errors.push(`${prefix}.sources deve contenere almeno 1 fonte reale.`);
    } else {
      item.sources.forEach((src, sIdx) => {
        const s = src as Record<string, unknown>;
        if (!s || !isNonEmptyString(s.name) || !isValidHttpUrl(s.url)) {
          errors.push(`${prefix}.sources[${sIdx}] nome o URL non valido.`);
        }
      });
    }
  });

  return { valid: errors.length === 0, errors };
}

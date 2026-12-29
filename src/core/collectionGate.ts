import type { AuthorSeed } from '../data/seeds';
import type { HistoricalInquiry } from './types';

export type PendingCollectionAction =
  | { type: 'toggle_favorite'; quoteId: string }
  | { type: 'save_note'; quoteId: string; note: string }
  | { type: 'open_custom_modal' }
  | { type: 'toggle_author_studied'; authorId: string }
  | { type: 'save_atlas_entry'; entry: AuthorSeed }
  | { type: 'save_inquiry'; inquiry: HistoricalInquiry };

export interface CollectionAccessDecision {
  allowed: boolean;
  requiresAuth: boolean;
  reason?: string;
}

/**
 * Regola di accesso alla Raccolta Personale:
 * - Da ospite (isAuthenticated = false): Raccolta bloccata e salvataggi accodati dopo l'accesso.
 * - Da autenticato (isAuthenticated = true): accesso completo con Cloud Sync.
 */
export function evaluateCollectionAccess(
  isAuthenticated: boolean
): CollectionAccessDecision {
  if (isAuthenticated) {
    return { allowed: true, requiresAuth: false };
  }
  return {
    allowed: false,
    requiresAuth: true,
    reason:
      'Accedi o registrati per sbloccare la Raccolta personale e sincronizzare preferiti, note, citazioni e inchieste su tutti i tuoi dispositivi.',
  };
}

export function describePendingCollectionAction(
  action: PendingCollectionAction | null
): string {
  if (!action) return '';
  switch (action.type) {
    case 'toggle_favorite':
      return 'Accedi per salvare questa citazione nei tuoi Preferiti (verrà salvata nel tuo account subito dopo l’accesso).';
    case 'save_note':
      return 'Accedi per salvare la tua nota personale (verrà salvata nel tuo account subito dopo l’accesso).';
    case 'open_custom_modal':
      return 'Accedi per creare e sincronizzare una nuova citazione personale nella tua Raccolta.';
    case 'toggle_author_studied':
      return 'Accedi per segnare questo autore come studiato nel tuo profilo sincronizzato.';
    case 'save_atlas_entry':
      return `Accedi per aggiungere «${action.entry.name}» al corso della storia nel tuo Atlante (verrà salvata nel tuo account subito dopo l’accesso).`;
    case 'save_inquiry':
      return `Accedi per salvare l’inchiesta «${action.inquiry.question}» nella tua Raccolta (verrà salvata nel tuo account subito dopo l’accesso).`;
  }
}

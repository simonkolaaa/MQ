import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').toString().trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '')
  .toString()
  .trim();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured: boolean =
  isValidHttpUrl(rawUrl) && rawAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Restituisce il nome visualizzato dell'utente autenticato rispettando
 * l'ordine di priorità: display_name || full_name || name || user_name || email.
 */
export function getUserDisplayName(user: User | null | undefined): string {
  if (!user) return '';
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const candidates = [
    meta.display_name,
    meta.full_name,
    meta.name,
    meta.user_name,
    user.email,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return 'Lettore';
}

import React, { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  CheckCircle2,
  CloudOff,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { SyncErrorInfo, SyncStatus } from '../state/useAuthSync';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  displayName: string;
  syncStatus: SyncStatus;
  syncError: SyncErrorInfo | null;
  lastSyncedAt: string | null;
  onRetrySync: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteAccount: () => Promise<{ ok: boolean; errorMessage?: string }>;
  pendingActionHint?: string;
}

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
    />
  </svg>
);

const GitHubIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-4 h-4 shrink-0"
    aria-hidden="true"
  >
    <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.6 3 8.5 7.2 9.9.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.6 1.1 1.6 1.1 1 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.5-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.8 0 0 .9-.3 2.9 1.1.8-.2 1.7-.3 2.6-.3.9 0 1.8.1 2.6.3 2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5 4.2-1.4 7.2-5.3 7.2-9.9 0-5.8-4.7-10.5-10.5-10.5z" />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  displayName,
  syncStatus,
  syncError,
  lastSyncedAt,
  onRetrySync,
  onSignOut,
  onDeleteAccount,
  pendingActionHint,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [nameInput, setNameInput] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(
    null
  );
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    message: string;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFeedback(null);
      setConfirmDelete(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const redirectTo = window.location.origin + window.location.pathname;

  const handleOAuth = async (provider: 'google' | 'github') => {
    if (!isSupabaseConfigured || !supabase) return;
    setFeedback(null);
    setOauthLoading(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) {
        setFeedback({ type: 'err', message: error.message });
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        message:
          err instanceof Error ? err.message : 'Errore accesso OAuth.',
      });
    } finally {
      setOauthLoading(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) return;
    setFeedback(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setFeedback({
            type: 'err',
            message: 'Credenziali non valide o email non ancora confermata.',
          });
        } else {
          onClose();
        }
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: nameInput.trim()
              ? { display_name: nameInput.trim() }
              : undefined,
          },
        });
        if (error) {
          setFeedback({ type: 'err', message: error.message });
        } else {
          setFeedback({
            type: 'ok',
            message:
              'Registrazione inviata! Controlla la tua email per confermare l’account.',
          });
        }
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        message: err instanceof Error ? err.message : 'Errore autenticazione.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    setFeedback(null);
    const res = await onDeleteAccount();
    setDeleting(false);
    if (!res.ok) {
      setFeedback({
        type: 'err',
        message: res.errorMessage || 'Eliminazione account non riuscita.',
      });
    } else {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs"
    >
      {/* Contenitore esterno rounded-2xl overflow-hidden */}
      <div className="w-full max-w-md rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl">
        {/* Wrapper interno max-h-[88dvh] overflow-y-auto con spaziature compatte */}
        <div
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className="max-h-[88dvh] overflow-y-auto p-5 space-y-4"
        >
          {/* Header pulito e diretto (senza kicker tecnici) */}
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-9 h-9 mt-0.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] flex items-center justify-center font-serif-editorial text-[14px] italic font-semibold tracking-tight leading-none select-none shrink-0 border border-[var(--accent-gold)]/40">
                MQ
              </div>
              <div className="min-w-0 space-y-0.5">
                <h2
                  id="auth-modal-title"
                  className="font-serif-editorial text-2xl sm:text-[26px] text-[var(--text-main)] m-0 leading-tight truncate"
                >
                  {user
                    ? displayName
                    : mode === 'login'
                    ? 'Accedi a Memorable Quotes'
                    : 'Crea il tuo account'}
                </h2>
                <p className="text-xs text-[var(--text-muted)] m-0 leading-snug">
                  {user
                    ? 'Gestisci il tuo profilo e la sincronizzazione.'
                    : 'Salva preferiti, note, ricerche storiche e inchieste sincronizzate su tutti i tuoi dispositivi.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi modale account"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {user ? (
            /* ===============================================================
               VISTA PROFILO AUTENTICATO + SYNC + ELIMINA ACCOUNT GDPR
            =============================================================== */
            <div className="space-y-4">
              <div className="bento-subbox p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
                  <UserCheck className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  <span className="truncate">{displayName}</span>
                </div>
                {user.email && (
                  <p className="font-mono-meta text-xs text-[var(--text-muted)] m-0 truncate">
                    {user.email}
                  </p>
                )}
              </div>

              {/* Stato sincronizzazione */}
              <div className="bento-subbox p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                    Stato Cloud Sync
                  </span>
                  <span
                    className={`font-mono-meta text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      syncStatus === 'synced'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : syncStatus === 'error'
                        ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {syncStatus === 'synced'
                      ? 'Sincronizzato'
                      : syncStatus === 'syncing'
                      ? 'Sincronizzazione...'
                      : syncStatus === 'error'
                      ? `Errore (${syncError?.code || 'SYNC'})`
                      : 'Pronto'}
                  </span>
                </div>

                {syncError && (
                  <p className="text-xs text-red-600 dark:text-red-400 m-0 break-words">
                    [{syncError.code}] {syncError.message}
                  </p>
                )}

                {lastSyncedAt && !syncError && (
                  <p className="font-mono-meta text-[11px] text-[var(--text-faint)] m-0">
                    Ultimo sync:{' '}
                    {new Date(lastSyncedAt).toLocaleTimeString('it-IT', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => void onRetrySync()}
                  disabled={syncStatus === 'syncing'}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-mono-meta text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer hover:bg-[var(--bg-inset)]"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      syncStatus === 'syncing' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>Sincronizza ora</span>
                </button>
              </div>

              {feedback && (
                <div
                  role="alert"
                  className={`px-3 py-2 rounded-xl text-xs font-mono-meta flex items-center gap-2 ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-red-500/15 text-red-700 dark:text-red-300'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{feedback.message}</span>
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                  onClose();
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-mono-meta uppercase tracking-wider text-[var(--text-main)] font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Esci</span>
              </button>

              {/* Zona GDPR: Elimina account e dati cloud */}
              <div className="p-3.5 rounded-xl border border-red-500/40 bg-red-500/5 space-y-2.5">
                <div className="flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-wider text-red-600 dark:text-red-400 font-semibold">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Diritto all’oblio (GDPR)</span>
                </div>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Elimina account e dati cloud</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--text-main)] m-0">
                      Confermi l’eliminazione irreversibile dell’account, di
                      tutti i dati su Supabase e della cache locale?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono-meta cursor-pointer"
                      >
                        Annulla
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => void handleDeleteConfirm()}
                        className="min-h-[40px] rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-mono-meta font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {deleting && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        )}
                        <span>Conferma</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ===============================================================
               VISTA LOGIN / SIGNUP COMPATTA (ZERO SCROLL SU 1366x768)
            =============================================================== */
            <div className="space-y-3.5">
              {pendingActionHint && (
                <div className="px-3 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--accent-gold)]/60 text-[11px] font-mono-meta text-[var(--text-main)] leading-snug">
                  {pendingActionHint}
                </div>
              )}

              {/* Switch Login / Registrati */}
              <div className="grid grid-cols-2 gap-1 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFeedback(null);
                  }}
                  className={`min-h-[38px] rounded-lg font-mono-meta text-xs uppercase tracking-wider cursor-pointer transition-all ${
                    mode === 'login'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Accedi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setFeedback(null);
                  }}
                  className={`min-h-[38px] rounded-lg font-mono-meta text-xs uppercase tracking-wider cursor-pointer transition-all ${
                    mode === 'signup'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Registrati
                </button>
              </div>

              {!isSupabaseConfigured && (
                <div
                  role="status"
                  className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2"
                >
                  <CloudOff className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Cloud Sync non configurato in questo ambiente
                    (modalità Local-First attiva). Configura{' '}
                    <code>VITE_SUPABASE_URL</code> e{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> per abilitare l’accesso.
                  </span>
                </div>
              )}

              {/* 2 pulsanti OAuth affiancati (grid-cols-2 gap-2) SOPRA il form */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!isSupabaseConfigured || oauthLoading !== null}
                  onClick={() => void handleOAuth('google')}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-mono-meta font-semibold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {oauthLoading === 'google' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  disabled={!isSupabaseConfigured || oauthLoading !== null}
                  onClick={() => void handleOAuth('github')}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-mono-meta font-semibold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {oauthLoading === 'github' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GitHubIcon />
                  )}
                  <span>GitHub</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[var(--border-subtle)]" />
                <span className="px-2.5 bg-[var(--bg-surface)] font-mono-meta text-[11px] text-[var(--text-faint)] whitespace-nowrap">
                  oppure con email
                </span>
                <div className="w-full border-t border-[var(--border-subtle)]" />
              </div>

              {/* Form Email / Password compatto */}
              <form onSubmit={handleEmailSubmit} className="space-y-2.5">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-display-name"
                      className="block font-mono-meta text-[11px] text-[var(--text-muted)] mb-1"
                    >
                      Nome visualizzato (opzionale)
                    </label>
                    <input
                      id="auth-display-name"
                      type="text"
                      autoComplete="name"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Es. Simon"
                      className="w-full rounded-xl px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block font-mono-meta text-[11px] text-[var(--text-muted)] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nome@esempio.it"
                    className="w-full rounded-xl px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block font-mono-meta text-[11px] text-[var(--text-muted)] mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Almeno 6 caratteri"
                      className="w-full rounded-xl pl-3 pr-11 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? 'Nascondi password' : 'Mostra password'
                      }
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {feedback && (
                  <div
                    role="alert"
                    className={`px-3 py-2 rounded-xl text-xs font-mono-meta flex items-center gap-2 ${
                      feedback.type === 'ok'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-500/15 text-red-700 dark:text-red-300'
                    }`}
                  >
                    {feedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!isSupabaseConfigured || submitting}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] disabled:opacity-50 disabled:cursor-not-allowed font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {mode === 'login'
                      ? 'Accedi con Email'
                      : 'Registrati con Email'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

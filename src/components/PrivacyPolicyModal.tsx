import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Globe,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearAllLocalData: () => void | Promise<void>;
}

const PUBLIC_APIS = [
  {
    name: 'Wikipedia (REST & MediaWiki API)',
    host: 'it.wikipedia.org',
    purpose:
      'Recupera riassunti biografici, ritratti, sezioni di studio, nuovi autori e risposte per la sezione Inchieste.',
    trigger: 'Al caricamento dei contenuti o su ricerca.',
  },
  {
    name: 'Wikiquote (MediaWiki API)',
    host: 'it.wikiquote.org',
    purpose: 'Estrae citazioni storiche, filosofiche e letterarie.',
    trigger: 'Al caricamento delle voci del giorno o dei dossier.',
  },
  {
    name: 'AlQuran Cloud API',
    host: 'api.alquran.cloud',
    purpose:
      'Fornisce versetti del Corano in arabo classico Uthmani, traslitterazione e traduzioni (IT/EN/FR/DE).',
    trigger: 'Al caricamento del versetto del giorno o nella scoperta.',
  },
  {
    name: 'Bible-API',
    host: 'bible-api.com',
    purpose:
      'Fornisce passi biblici nella Vulgata Clementina (latino) e nella versione World English Bible.',
    trigger: 'Al caricamento del passo biblico del giorno o nella scoperta.',
  },
  {
    name: 'OpenLibrary API',
    host: 'openlibrary.org',
    purpose: 'Recupera l’elenco delle opere principali nei dossier degli autori.',
    trigger: 'All’apertura della scheda di un autore.',
  },
  {
    name: 'MyMemory Translation API',
    host: 'api.mymemory.translated.net',
    purpose:
      'Traduce su richiesta il testo della citazione selezionata (Latino, Inglese, Francese, Tedesco).',
    trigger:
      'Esclusivamente su click esplicito dell’utente nei pulsanti di traduzione (mai in background).',
  },
  {
    name: 'Supabase Auth & Cloud Sync (UE · eu-central-1, Francoforte)',
    host: '*.supabase.co (eu-central-1)',
    purpose:
      'Autenticazione opzionale (Email, Google OAuth, GitHub OAuth) e sincronizzazione multi-dispositivo di preferiti, note, citazioni e autori nella tabella mq_user_state.',
    trigger:
      'Esclusivamente se l’utente sceglie di creare un account o accedere; da ospite nessun dato lascia il browser.',
  },
];

const LOCAL_STORAGE_ITEMS = [
  {
    key: 'IndexedDB (memorable_quotes_cache_db · LRU max 100 / TTL 7gg)',
    description:
      'Cache tecnica locale delle risposte API con scadenza automatica dopo 7 giorni e tetto massimo di 100 chiavi per non saturare la memoria del browser.',
  },
  {
    key: 'mq_live_discovered_quotes_* / mq_live_records_* / mq_live_recent_searches_*',
    description:
      'Raccolta (ultime 150 voci automatiche), preferiti, citazioni aggiunte a mano, note personali e ricerche recenti in localStorage.',
  },
  {
    key: 'mq_live_studied_authors_* / mq_live_extra_authors_*',
    description:
      'Stato degli autori segnati come studiati ed eventuali autori aggiunti tramite ricerca Wikipedia.',
  },
  {
    key: 'memorable_quotes_theme / mq_tour_dismissed_*',
    description:
      'Preferenze tecniche per il tema visivo e per la disattivazione dei tour guidati.',
  },
];

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  onClearAllLocalData,
}) => {
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCleared(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClear = async () => {
    await onClearAllLocalData();
    setCleared(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs sm:p-4"
    >
      <div
        style={{
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
        }}
        className="w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl flex flex-col"
      >
        {/* Sticky Header */}
        <div
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
          }}
          className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]"
        >
          <div className="min-w-0">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              GDPR & ePrivacy · Default Pulito
            </span>
            <h2
              id="privacy-modal-title"
              className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-tight"
            >
              Privacy, Cookie Policy & Dati Locali
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi informativa Privacy e Cookie"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-6 text-sm text-[var(--text-main)]">
          {/* Livello 1 - Default Pulito */}
          <section className="bento-subbox p-4 space-y-2 border-l-4 border-[var(--accent-gold)]">
            <h3 className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold m-0">
              Nessun cookie di profilazione o tracciamento
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
              <strong>Memorable Quotes</strong> opera secondo un’architettura{' '}
              <strong>Local-First (Livello 1 — Default Pulito)</strong>: non
              utilizza cookie di profilazione, analytics di terze parti né
              tracker pubblicitari. Tutti i font (<em>Instrument Serif</em>,{' '}
              <em>Plus Jakarta Sans</em>, <em>JetBrains Mono</em>) sono{' '}
              <strong>100% self-hosted</strong> all’interno del pacchetto del
              sito, quindi il tuo indirizzo IP non viene mai inviato a Google
              Fonts CDN.
            </p>
          </section>

          {/* API Pubbliche */}
          <section className="space-y-3">
            <h3 className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5 m-0">
              <Globe className="w-4 h-4 shrink-0" />
              API Pubbliche interrogate dal browser
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
              Per mostrare citazioni, ritratti, testi sacri e traduzioni senza
              un server proprietario, il tuo browser effettua chiamate dirette
              verso i seguenti servizi pubblici (che possono trattare l’IP di
              connessione secondo le rispettive informative):
            </p>

            <div className="space-y-2.5">
              {PUBLIC_APIS.map((api) => (
                <div
                  key={api.name}
                  className="bento-subbox p-3.5 space-y-1 bg-[var(--bg-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text-main)]">
                      {api.name}
                    </span>
                    <span className="font-mono-meta text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                      {api.host}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                    {api.purpose}
                  </p>
                  <p className="font-mono-meta text-[11px] text-[var(--accent-gold)] m-0">
                    Attivazione: {api.trigger}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Dati tecnici in localStorage */}
          <section className="space-y-3">
            <h3 className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold flex items-center gap-1.5 m-0">
              <Database className="w-4 h-4 shrink-0" />
              Dati tecnici salvati sul tuo dispositivo (localStorage)
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
              Tutti i dati personali (preferiti, note, citazioni aggiunte e
              preferenza tema) restano esclusivamente nella memoria locale del
              tuo browser e non vengono mai inviati o salvati su server esterni:
            </p>
            <div className="space-y-2">
              {LOCAL_STORAGE_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="bento-subbox p-3 space-y-1 bg-[var(--bg-subtle)]"
                >
                  <div className="font-mono-meta text-xs font-semibold text-[var(--text-main)] break-all">
                    {item.key}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Titolare & Contatti */}
          <section className="bento-subbox p-4 space-y-2">
            <h3 className="font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold flex items-center gap-1.5 m-0">
              <UserCheck className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
              Titolare del sito & Diritti GDPR
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
              Progetto culturale non commerciale realizzato da{' '}
              <strong className="text-[var(--text-main)]">Simon Kola</strong>.
              Ai sensi del Regolamento (UE) 2016/679 (GDPR), puoi gestire o
              cancellare in autonomia tutti i dati salvati sul dispositivo in
              qualsiasi momento tramite il pulsante qui sotto, oppure contattare
              il titolare tramite il profilo ufficiale GitHub:
            </p>
            <a
              href="https://github.com/simonkolaaa"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono-meta text-xs text-[var(--accent-gold)] hover:underline"
            >
              github.com/simonkolaaa
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </section>

          {/* Controllo Dati: Cancella tutti i dati locali e la cache */}
          <section className="p-4 rounded-xl border border-red-500/35 bg-red-500/5 space-y-3">
            <div className="space-y-1">
              <h3 className="font-mono-meta text-xs uppercase tracking-wider text-red-600 dark:text-red-400 font-semibold m-0">
                Controllo completo sui tuoi dati locali
              </h3>
              <p className="text-xs text-[var(--text-muted)] m-0 leading-relaxed">
                Puoi rimuovere immediatamente dal browser tutta la cache API,
                i preferiti, le note personali, la raccolta salvata, gli autori
                aggiunti e la preferenza del tema.
              </p>
            </div>

            {cleared ? (
              <div
                role="status"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-mono-meta text-xs font-semibold"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Tutti i dati locali e la cache sono stati cancellati.
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleClear}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                Cancella tutti i dati locali e la cache
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

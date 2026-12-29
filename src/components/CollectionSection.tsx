import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  Feather,
  History,
  Lock,
  NotebookPen,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { EPOCHS } from '../data/seeds';
import { filterQuotes, getChronologicalTimeline } from '../core/quoteEngine';
import { evaluateCollectionAccess } from '../core/collectionGate';
import {
  EpochId,
  HistoricalInquiry,
  Quote,
  QuoteCategory,
  SacredTradition,
  UserQuoteRecord,
} from '../core/types';
import { AuthorPortrait } from './AuthorPortrait';
import { QuoteBentoSheet } from './QuoteBentoSheet';

type CollectionSubTab = 'favorites' | 'history' | 'custom' | 'inquiries';

interface CollectionSectionProps {
  isAuthenticated: boolean;
  onRequestAuth: () => void;
  discoveredQuotes: Quote[];
  savedInquiries: HistoricalInquiry[];
  records: Record<string, UserQuoteRecord>;
  onToggleFavorite: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onDeleteCustom: (id: string) => void;
  onOpenAuthor: (authorId: string) => void;
  onOpenSavedInquiry: (inquiry: HistoricalInquiry) => void;
  onRemoveSavedInquiry: (id: string) => void;
  onOpenCustomModal: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => {
    ok: boolean;
    importedCount: number;
    error?: string;
  };
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  isAuthenticated,
  onRequestAuth,
  discoveredQuotes,
  savedInquiries,
  records,
  onToggleFavorite,
  onSaveNote,
  onDeleteCustom,
  onOpenAuthor,
  onOpenSavedInquiry,
  onRemoveSavedInquiry,
  onOpenCustomModal,
  onExportJson,
  onImportJson,
}) => {
  const [subTab, setSubTab] = useState<CollectionSubTab>('favorites');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<QuoteCategory | 'all'>(
    'all'
  );
  const [filterSacredTradition, setFilterSacredTradition] = useState<
    SacredTradition | 'all'
  >('all');
  const [filterEpoch, setFilterEpoch] = useState<EpochId | 'all'>('all');
  const [chronologicalOrder, setChronologicalOrder] = useState(true);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'ok' | 'err';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const access = evaluateCollectionAccess(isAuthenticated);

  const favoritesAndNotesQuotes = useMemo(() => {
    return discoveredQuotes.filter((q) => {
      const rec = records[q.id];
      return Boolean(rec?.favorite || (rec?.note && rec.note.trim().length > 0));
    });
  }, [discoveredQuotes, records]);

  const customQuotes = useMemo(
    () => discoveredQuotes.filter((q) => Boolean(q.isCustom)),
    [discoveredQuotes]
  );

  const activePool = useMemo(() => {
    if (subTab === 'favorites') return favoritesAndNotesQuotes;
    if (subTab === 'custom') return customQuotes;
    return discoveredQuotes;
  }, [subTab, favoritesAndNotesQuotes, customQuotes, discoveredQuotes]);

  const filteredList = useMemo(() => {
    const list = filterQuotes(
      activePool,
      {
        query: searchQuery,
        category: filterCategory,
        sacredTradition: filterSacredTradition,
        epochId: filterEpoch,
      },
      records
    );
    return chronologicalOrder ? getChronologicalTimeline(list) : list;
  }, [
    activePool,
    searchQuery,
    filterCategory,
    filterSacredTradition,
    filterEpoch,
    chronologicalOrder,
    records,
  ]);

  const handleExport = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `memorable-quotes-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupFeedback({
      type: 'ok',
      message: 'Backup JSON esportato correttamente.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportJson(text);
      if (res.ok) {
        setBackupFeedback({
          type: 'ok',
          message: `Backup importato (${res.importedCount} voci elaborate).`,
        });
      } else {
        setBackupFeedback({
          type: 'err',
          message: res.error || 'Errore durante l’importazione.',
        });
      }
    } catch {
      setBackupFeedback({
        type: 'err',
        message: 'Impossibile leggere il file selezionato.',
      });
    } finally {
      e.target.value = '';
    }
  };

  if (!access.allowed) {
    return (
      <section
        data-testid="collection-locked-view"
        data-tour="collection-locked"
        aria-label="Raccolta Bloccata"
        className="pt-2 sm:pt-3 max-w-4xl mx-auto space-y-6 min-w-0"
      >
        <div className="bento-card p-6 sm:p-10 border-2 border-[var(--accent-gold)]/70 space-y-6 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--accent-gold)]/60 flex items-center justify-center text-[var(--accent-gold)] shadow-xs">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-2xl mx-auto">
            <span className="badge-gold font-mono-meta text-xs uppercase tracking-widest px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Area Personale · Account Richiesto
            </span>
            <h1 className="hero-title m-0">Raccolta Bloccata</h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed m-0">
              Tutta la consultazione di <strong>Memorable Quotes</strong> resta
              libera da ospite. Accedi o registrati gratis per sbloccare la tua
              biblioteca personale con preferiti, note, citazioni, ricerche
              storiche e inchieste sincronizzate.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            <div className="bento-subbox p-4 space-y-1">
              <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 shrink-0" />
                Salva le citazioni preferite
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                Raccogli le voci di Storia, Filosofia, Bibbia, Corano e Simposio
                in un archivio sempre pronto.
              </p>
            </div>

            <div className="bento-subbox p-4 space-y-1">
              <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
                <NotebookPen className="w-4 h-4 shrink-0" />
                Scrivi note personali
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                Annota riflessioni, collegamenti di studio e commenti su ogni
                singola citazione o autore.
              </p>
            </div>

            <div className="bento-subbox p-4 space-y-1">
              <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold flex items-center gap-1.5">
                <Feather className="w-4 h-4 shrink-0" />
                Citazioni, ricerche & inchieste
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                Salva inchieste storiche, aggiungi voci all’Atlante ed
                esporta/importa il tuo backup JSON.
              </p>
            </div>

            <div className="bento-subbox p-4 space-y-1">
              <span className="font-mono-meta text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                <Cloud className="w-4 h-4 shrink-0" />
                Cloud Sync
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                Ritrova la tua Raccolta su desktop e smartphone con accesso
                Google, GitHub o Email e controllo GDPR completo.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col items-center gap-2.5">
            <button
              type="button"
              data-testid="unlock-collection-cta"
              onClick={onRequestAuth}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity shadow-md"
            >
              <Sparkles className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
              <span>Accedi o Registrati per sbloccare la Raccolta</span>
            </button>
            <span className="font-mono-meta text-[11px] text-[var(--text-faint)]">
              Accesso rapido con Google, GitHub o Email · Cancellazione account
              sempre disponibile
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 min-w-0">
      {/* Header + Export/Import JSON */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="space-y-2">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-hist)]">
            Area Personale · Custodita Solo Sul Tuo Dispositivo
          </span>
          <h1 className="hero-title m-0">La Tua Raccolta</h1>
          <p className="text-sm text-[var(--text-muted)] m-0 max-w-2xl">
            Gestisci in un unico posto i tuoi{' '}
            <strong>Preferiti & Note</strong>, la{' '}
            <strong>Cronologia Scoperte</strong> (ultime 150 voci automatiche) e
            le citazioni <strong>Aggiunte da Me</strong>, con backup JSON.
          </p>
        </div>

        <div
          data-tour="collection-backup"
          className="flex flex-wrap items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            <span>Esporta JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
            <span>Importa JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Importa backup JSON della raccolta"
          />

          <button
            type="button"
            onClick={onOpenCustomModal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Aggiungi Voce</span>
          </button>
        </div>
      </div>

      {backupFeedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl border font-mono-meta text-xs flex items-center gap-2 ${
            backupFeedback.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
              : 'bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{backupFeedback.message}</span>
        </div>
      )}

      {/* 3 Sottotab chiare: Preferiti & Note | Cronologia Scoperte | Aggiunte da Me */}
      <div
        role="tablist"
        data-tour="collection-tabs"
        aria-label="Sezioni della tua raccolta personale"
        className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'favorites'}
          onClick={() => setSubTab('favorites')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
            subTab === 'favorites'
              ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold shadow-xs'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Preferiti & Note ({favoritesAndNotesQuotes.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'history'}
          onClick={() => setSubTab('history')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
            subTab === 'history'
              ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold shadow-xs'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Cronologia Scoperte ({discoveredQuotes.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'custom'}
          onClick={() => setSubTab('custom')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
            subTab === 'custom'
              ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold shadow-xs'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Feather className="w-3.5 h-3.5" />
          <span>Aggiunte da Me ({customQuotes.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          data-testid="collection-inquiries-tab"
          aria-selected={subTab === 'inquiries'}
          onClick={() => setSubTab('inquiries')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-mono-meta text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shrink-0 whitespace-nowrap ${
            subTab === 'inquiries'
              ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold shadow-xs'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Inchieste Salvate ({savedInquiries.length})</span>
        </button>
      </div>

      {/* Contenuto dedicato per Inchieste Salvate */}
      {subTab === 'inquiries' ? (
        <div
          data-testid="collection-saved-inquiries-list"
          className="space-y-4 min-w-0"
        >
          {savedInquiries.length === 0 ? (
            <div className="bento-card p-10 text-center space-y-2">
              <p className="font-serif-editorial text-2xl m-0">
                Non hai ancora salvato nessuna inchiesta storica o ricerca.
              </p>
              <p className="text-sm text-[var(--text-muted)] m-0">
                Apri la sezione <strong>Inchieste</strong> e clicca{' '}
                <strong>+ Salva nella Raccolta</strong> su qualsiasi dossier o
                fatto cercato.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {savedInquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="bento-card p-5 space-y-3.5 flex flex-col justify-between min-w-0"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <AuthorPortrait
                        name={inq.protagonistName}
                        portraitUrl={inq.portraitUrl}
                        wikiTitle={inq.protagonistWikiTitle}
                        size="md"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="badge-hist font-mono-meta text-[10px] px-2 py-0.5 rounded-full font-semibold">
                            {inq.category}
                          </span>
                          <span className="font-mono-meta text-[10px] text-[var(--accent-gold)]">
                            {inq.periodLabel}
                          </span>
                        </div>
                        <h3 className="font-serif-editorial text-xl sm:text-2xl text-[var(--text-main)] m-0 leading-snug">
                          {inq.question}
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--text-muted)] leading-relaxed m-0 line-clamp-3">
                      {inq.overview || inq.whyItHappened}
                    </p>

                    <div className="bento-subbox p-3 border-l-2 border-[var(--accent-gold)]">
                      <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block mb-0.5">
                        La Morale della Storia
                      </span>
                      <p className="text-xs text-[var(--text-main)] m-0 leading-relaxed line-clamp-2">
                        {inq.philosophicalTakeaway}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSavedInquiry(inq)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs font-semibold cursor-pointer hover:opacity-90"
                      >
                        Riapri in Inchieste →
                      </button>

                      {inq.sourceUrl && (
                        <a
                          href={inq.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Apri fonte Wikipedia di ${inq.question}`}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-mono-meta text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveSavedInquiry(inq.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-700 dark:text-red-300 font-mono-meta text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Rimuovi</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Filtri della Raccolta */}
      <div data-tour="collection-filters" className="bento-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca nelle voci della raccolta..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <select
            aria-label="Filtra per categoria"
            value={filterCategory}
            onChange={(e) =>
              setFilterCategory(e.target.value as QuoteCategory | 'all')
            }
            className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
          >
            <option value="all">Tutte le categorie</option>
            <option value="historical">Storiche, Filosofiche & Letterarie</option>
            <option value="biblical">Sacre Scritture (Bibbia & Corano)</option>
          </select>

          <select
            aria-label="Filtra per tradizione sacra"
            value={filterSacredTradition}
            onChange={(e) =>
              setFilterSacredTradition(
                e.target.value as SacredTradition | 'all'
              )
            }
            className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
          >
            <option value="all">Bibbia + Corano + Storia</option>
            <option value="Bibbia">Solo Passi della Bibbia</option>
            <option value="Corano">Solo Versi del Corano</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)] text-xs font-mono-meta">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setFilterEpoch('all')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg cursor-pointer shrink-0 ${
                filterEpoch === 'all'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              Tutte le epoche
            </button>
            {EPOCHS.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() =>
                  setFilterEpoch(filterEpoch === ep.id ? 'all' : ep.id)
                }
                className={`min-h-[38px] px-3 py-1.5 rounded-lg cursor-pointer shrink-0 ${
                  filterEpoch === ep.id
                    ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {ep.shortName}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer shrink-0 min-h-[36px]">
            <input
              type="checkbox"
              checked={chronologicalOrder}
              onChange={(e) => setChronologicalOrder(e.target.checked)}
              className="w-4 h-4"
            />
            <History className="w-3.5 h-3.5" />
            Ordine Cronologico
          </label>
        </div>
      </div>

      {/* Contenuto della sottotab */}
      {filteredList.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3">
          <p className="font-serif-editorial text-2xl m-0">
            {subTab === 'favorites'
              ? 'Nessuna citazione salvata nei Preferiti o con Note per ora.'
              : subTab === 'custom'
              ? 'Non hai ancora aggiunto citazioni personali.'
              : 'Nessuna citazione trovata con questi filtri.'}
          </p>
          {subTab === 'custom' && (
            <button
              type="button"
              onClick={onOpenCustomModal}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Aggiungi la tua prima voce
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredList.map((quote) => (
            <QuoteBentoSheet
              key={quote.id}
              quote={quote}
              record={records[quote.id]}
              compactByDefault={true}
              onToggleFavorite={onToggleFavorite}
              onSaveNote={onSaveNote}
              onDeleteCustom={onDeleteCustom}
              onSelectAuthor={onOpenAuthor}
            />
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
};

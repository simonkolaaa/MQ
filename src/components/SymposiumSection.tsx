import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  MessageSquareQuote,
  Search,
  Sparkles,
  UserRoundSearch,
} from 'lucide-react';
import {
  filterSymposiumEntries,
  SYMPOSIUM_ENTRIES,
  SYMPOSIUM_THEMES,
  SYMPOSIUM_TRADITIONS,
  SymposiumEntry,
  SymposiumThemeId,
  SymposiumTradition,
} from '../data/symposiumData';
import { Quote, UserQuoteRecord } from '../core/types';

interface SymposiumSectionProps {
  records: Record<string, UserQuoteRecord>;
  onToggleFavorite: (quoteId: string) => void;
  onRegisterDiscoveredQuote: (quote: Quote) => void;
  onOpenAuthor: (authorId: string) => void;
  onRecordSearch?: (term: string) => void;
}

function symposiumEntryToQuote(entry: SymposiumEntry): Quote {
  const isSacred =
    entry.tradition === 'Cristianesimo' || entry.tradition === 'Islam (Corano)';
  return {
    id: entry.id,
    authorId: entry.authorId || entry.id,
    category: isSacred ? 'biblical' : 'historical',
    sacredTradition:
      entry.tradition === 'Islam (Corano)'
        ? 'Corano'
        : entry.tradition === 'Cristianesimo'
        ? 'Bibbia'
        : undefined,
    epochId: isSacred ? 'biblico' : 'antichita',
    italianText: entry.quote,
    author: entry.authorName,
    authorRole: entry.tradition,
    work: entry.work,
    dateLabel: entry.yearLabel,
    sortYear: 0,
    whoWas: `${entry.authorName} · ${entry.tradition}`,
    meaning: entry.keyInsight,
    tags: [entry.tradition, entry.themeId],
    translations: { latin: '', english: '', french: '', german: '' },
    historicalEvent: {
      title: `Simposio Tematico · ${entry.tradition}`,
      yearLabel: entry.yearLabel,
      description: entry.keyInsight,
    },
    keyTerm: {
      word: entry.tradition,
      language: 'Simposio',
      etymology: entry.work,
      definition: entry.keyInsight,
    },
  };
}

export const SymposiumSection: React.FC<SymposiumSectionProps> = ({
  records,
  onToggleFavorite,
  onRegisterDiscoveredQuote,
  onOpenAuthor,
  onRecordSearch,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<SymposiumThemeId | 'all'>(
    'liberta'
  );
  const [selectedTradition, setSelectedTradition] = useState<
    SymposiumTradition | 'all'
  >('all');
  const [query, setQuery] = useState('');

  const activeThemeMeta =
    selectedTheme === 'all'
      ? null
      : SYMPOSIUM_THEMES.find((t) => t.id === selectedTheme) || null;

  const filteredEntries = useMemo(
    () =>
      filterSymposiumEntries(SYMPOSIUM_ENTRIES, {
        themeId: selectedTheme,
        tradition: selectedTradition,
        query,
      }),
    [selectedTheme, selectedTradition, query]
  );

  const handleSaveSymposiumQuote = (entry: SymposiumEntry) => {
    onRegisterDiscoveredQuote(symposiumEntryToQuote(entry));
    onToggleFavorite(entry.id);
  };

  return (
    <div className="space-y-7 min-w-0">
      {/* Header */}
      <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-gold)] flex items-center gap-1.5">
          <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" />
          Dialogo tra Tradizioni Filosofiche e Spirituali
        </span>
        <h1 className="hero-title m-0">Simposio Tematico</h1>
        <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl">
          Confronta fianco a fianco come <strong>Stoicismo, Filosofia Greca,
          Cristianesimo, Islam, Buddhismo & Taoismo, Illuminismo,
          Esistenzialismo, Coscienza Civile, Letteratura Universale e Scienza &
          Metodo</strong> rispondono alle stesse grandi domande umane.
        </p>
      </div>

      {/* Controlli Tema + Tradizione + Ricerca */}
      <div className="bento-card p-4 sm:p-5 space-y-4">
        {/* Selezione Tema */}
        <div data-tour="symposium-themes" className="space-y-2">
          <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
            1. Scegli il Grande Tema:
          </span>
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setSelectedTheme('all')}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                selectedTheme === 'all'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              Tutti i Temi ({SYMPOSIUM_ENTRIES.length})
            </button>
            {SYMPOSIUM_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                  selectedTheme === theme.id
                    ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro Tradizione + Ricerca */}
        <div
          data-tour="symposium-traditions"
          className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[var(--border-subtle)]"
        >
          <div className="md:col-span-5">
            <label
              htmlFor="symposium-tradition-select"
              className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1"
            >
              Tradizione filosofica o spirituale
            </label>
            <select
              id="symposium-tradition-select"
              value={selectedTradition}
              onChange={(e) =>
                setSelectedTradition(
                  e.target.value as SymposiumTradition | 'all'
                )
              }
              className="w-full min-h-[44px] rounded-xl px-3.5 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
            >
              <option value="all">
                Tutte le tradizioni ({SYMPOSIUM_TRADITIONS.length} filoni)
              </option>
              {SYMPOSIUM_TRADITIONS.map((tr) => (
                <option key={tr} value={tr}>
                  {tr}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-7">
            <label
              htmlFor="symposium-search"
              className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1"
            >
              Cerca parola, autore o opera
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="symposium-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => {
                  if (query.trim().length >= 2) onRecordSearch?.(query.trim());
                }}
                placeholder="Es. Kant, Corano, Epitteto, acqua, verità..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Box sintesi comparativa del tema selezionato */}
      {activeThemeMeta && (
        <section className="bento-card p-5 border-l-4 border-[var(--accent-gold)] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Sintesi del Simposio · {activeThemeMeta.label}
            </span>
            <span className="font-mono-meta text-xs text-[var(--text-muted)]">
              {filteredEntries.length} voci a confronto
            </span>
          </div>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0">
            {activeThemeMeta.question}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed m-0">
            {activeThemeMeta.synthesis}
          </p>
        </section>
      )}

      {/* Griglia comparativa affiancata */}
      {filteredEntries.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-2">
          <p className="font-serif-editorial text-2xl m-0">
            Nessuna voce trovata con questi filtri nel Simposio.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTheme('all');
              setSelectedTradition('all');
              setQuery('');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider cursor-pointer"
          >
            Mostra tutte le voci
          </button>
        </div>
      ) : (
        <div
          data-tour="symposium-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
        >
          {filteredEntries.map((entry) => {
            const isFav = Boolean(records[entry.id]?.favorite);
            const themeMeta = SYMPOSIUM_THEMES.find(
              (t) => t.id === entry.themeId
            );

            return (
              <article
                key={entry.id}
                className="bento-card p-5 flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="badge-hist font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full font-semibold">
                      {entry.tradition}
                    </span>
                    {themeMeta && (
                      <span className="badge-gold font-mono-meta text-[10px] px-2 py-0.5 rounded-full">
                        {themeMeta.label}
                      </span>
                    )}
                  </div>

                  <blockquote className="font-serif-editorial text-xl sm:text-2xl leading-snug text-[var(--text-main)] m-0 break-words">
                    «{entry.quote}»
                  </blockquote>

                  <div className="text-xs font-mono-meta text-[var(--text-muted)]">
                    <strong className="text-[var(--text-main)]">
                      {entry.authorName}
                    </strong>{' '}
                    · {entry.work} ({entry.yearLabel})
                  </div>

                  <p className="bento-subbox p-3 text-xs leading-relaxed text-[var(--text-main)] m-0">
                    {entry.keyInsight}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  {entry.authorId ? (
                    <button
                      type="button"
                      onClick={() => onOpenAuthor(entry.authorId!)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserRoundSearch className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                      <span>Scheda</span>
                    </button>
                  ) : (
                    <span className="font-mono-meta text-[10px] text-[var(--text-faint)]">
                      Testo canonico
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSaveSymposiumQuote(entry)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-mono-meta flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isFav
                        ? 'badge-gold font-semibold'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`}
                    />
                    <span>{isFav ? 'Salvata' : 'Salva'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

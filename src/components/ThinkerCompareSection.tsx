import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftRight,
  Award,
  ChevronDown,
  Flame,
  GitBranch,
  Scale,
  Search,
  Sparkles,
  UserRoundSearch,
} from 'lucide-react';
import { AuthorSeed, EPOCHS } from '../data/seeds';
import { EpochId } from '../core/types';
import { compareThinkers } from '../core/thinkerCompare';
import { AuthorPortrait } from './AuthorPortrait';

interface ThinkerCompareSectionProps {
  authorSeeds: AuthorSeed[];
  onOpenAuthor: (authorId: string) => void;
}

export const FAMOUS_MATCHUPS: {
  label: string;
  leftId: string;
  rightId: string;
}[] = [
  { label: 'Platone vs Aristotele', leftId: 'platone', rightId: 'aristotele' },
  {
    label: 'Giulio Cesare vs Sun Tzu',
    leftId: 'giulio-cesare',
    rightId: 'sun-tzu',
  },
  {
    label: 'Newton vs Einstein',
    leftId: 'isaac-newton',
    rightId: 'einstein',
  },
  {
    label: 'Marco Aurelio vs Machiavelli',
    leftId: 'marco-aurelio',
    rightId: 'machiavelli',
  },
  {
    label: 'Kant vs Schopenhauer',
    leftId: 'kant',
    rightId: 'schopenhauer',
  },
  { label: 'Voltaire vs Rousseau', leftId: 'voltaire', rightId: 'rousseau' },
  { label: 'Socrate vs Nietzsche', leftId: 'socrate', rightId: 'nietzsche' },
  { label: 'Seneca vs Epicuro', leftId: 'seneca', rightId: 'epicuro' },
  { label: 'Adam Smith vs Karl Marx', leftId: 'adam-smith', rightId: 'marx' },
  { label: 'Omero vs Virgilio', leftId: 'omero', rightId: 'virgilio' },
  {
    label: 'Dante vs Shakespeare',
    leftId: 'dante-alighieri',
    rightId: 'shakespeare',
  },
  { label: 'Hobbes vs Rousseau', leftId: 'hobbes', rightId: 'rousseau' },
  {
    label: 'Dostoevskij vs Nietzsche',
    leftId: 'dostoevskij',
    rightId: 'nietzsche',
  },
  {
    label: 'Orwell vs Machiavelli',
    leftId: 'orwell',
    rightId: 'machiavelli',
  },
  { label: 'Galileo vs Newton', leftId: 'galileo', rightId: 'isaac-newton' },
];

interface ThinkerPickerProps {
  label: string;
  selectedId: string;
  otherSelectedId: string;
  authorSeeds: AuthorSeed[];
  onSelect: (id: string) => void;
}

/**
 * Selettore pulito e ordinato per Epoca con ricerca rapida e menu renderizzato in Portal (z-[100])
 * così supera sempre ogni stacking context delle card sottostanti.
 */
const ThinkerPicker: React.FC<ThinkerPickerProps> = ({
  label,
  selectedId,
  otherSelectedId,
  authorSeeds,
  onSelect,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [epochFilter, setEpochFilter] = useState<EpochId | 'all'>('all');
  const [menuStyle, setMenuStyle] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = triggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const maxWidth = Math.min(rect.width, window.innerWidth - 24);
      const left = Math.max(
        12,
        Math.min(rect.left, window.innerWidth - maxWidth - 12)
      );
      setMenuStyle({
        top: rect.bottom + 8,
        left,
        width: maxWidth,
      });
    };

    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const selected =
    authorSeeds.find((s) => s.id === selectedId) || authorSeeds[0];

  const groupedByEpoch = useMemo(() => {
    const q = search.trim().toLowerCase();
    const chronologicalEpochs = EPOCHS.filter((e) => e.id !== 'biblico');

    return chronologicalEpochs
      .filter((ep) => epochFilter === 'all' || ep.id === epochFilter)
      .map((ep) => {
        const items = authorSeeds
          .filter((seed) => {
            if (seed.epochId !== ep.id) return false;
            if (!q) return true;
            return `${seed.name} ${seed.nationality} ${seed.profession} ${seed.yearBadge}`
              .toLowerCase()
              .includes(q);
          })
          .sort((a, b) => a.sortYear - b.sortYear);
        return { epoch: ep, items };
      })
      .filter((g) => g.items.length > 0);
  }, [authorSeeds, epochFilter, search]);

  return (
    <div className="relative min-w-0">
      <span className="block font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
        {label}
      </span>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Seleziona ${label}: ${selected.name}`}
        className="w-full min-h-[56px] p-3 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] flex items-center justify-between gap-3 cursor-pointer text-left transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <AuthorPortrait
            name={selected.name}
            portraitUrl={selected.portraitUrl}
            wikiTitle={selected.wikiTitle}
            size="sm"
          />
          <div className="min-w-0">
            <div className="font-serif-editorial text-xl text-[var(--text-main)] truncate leading-tight">
              {selected.name}
            </div>
            <div className="font-mono-meta text-[11px] text-[var(--text-muted)] truncate">
              {selected.yearBadge} · {selected.profession}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[var(--accent-gold)] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={`Elenco ${label}`}
            style={{
              position: 'fixed',
              top: `${menuStyle.top}px`,
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
            }}
            className="z-[100] rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] shadow-2xl p-3 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cerca pensatore..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none"
                />
              </div>

              <select
                aria-label="Filtra elenco pensatori per epoca"
                value={epochFilter}
                onChange={(e) =>
                  setEpochFilter(e.target.value as EpochId | 'all')
                }
                className="w-full rounded-xl px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
              >
                <option value="all">Tutte le epoche</option>
                {EPOCHS.filter((e) => e.id !== 'biblico').map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
              {groupedByEpoch.length === 0 ? (
                <p className="text-xs font-mono-meta text-[var(--text-muted)] text-center py-4 m-0">
                  Nessun pensatore trovato.
                </p>
              ) : (
                groupedByEpoch.map(({ epoch, items }) => (
                  <div key={epoch.id} className="space-y-1">
                    <div className="sticky top-0 bg-[var(--bg-surface)] py-1 font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold border-b border-[var(--border-subtle)]">
                      {epoch.shortName} · {epoch.period}
                    </div>
                    <div className="space-y-1">
                      {items.map((seed) => {
                        const isCurrent = seed.id === selectedId;
                        const isOther = seed.id === otherSelectedId;
                        return (
                          <button
                            key={seed.id}
                            type="button"
                            role="option"
                            aria-selected={isCurrent}
                            disabled={isOther}
                            onClick={() => {
                              onSelect(seed.id);
                              setOpen(false);
                              setSearch('');
                            }}
                            className={`w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                              isCurrent
                                ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                                : isOther
                                ? 'opacity-40 cursor-not-allowed bg-[var(--bg-subtle)]'
                                : 'hover:bg-[var(--bg-subtle)] text-[var(--text-main)] cursor-pointer'
                            }`}
                          >
                            <span className="truncate font-medium">
                              {seed.name}
                            </span>
                            <span className="font-mono-meta text-[10px] opacity-80 shrink-0">
                              {seed.yearBadge}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export const ThinkerCompareSection: React.FC<ThinkerCompareSectionProps> = ({
  authorSeeds,
  onOpenAuthor,
}) => {
  const [leftId, setLeftId] = useState<string>('platone');
  const [rightId, setRightId] = useState<string>('aristotele');

  const leftSeed =
    authorSeeds.find((s) => s.id === leftId) || authorSeeds[0];
  const rightSeed =
    authorSeeds.find((s) => s.id === rightId) ||
    authorSeeds[1] ||
    authorSeeds[0];

  const comparison = useMemo(
    () => compareThinkers(leftSeed, rightSeed, authorSeeds),
    [leftSeed, rightSeed, authorSeeds]
  );

  const handleSwap = () => {
    setLeftId(rightSeed.id);
    setRightId(leftSeed.id);
  };

  return (
    <div className="pt-3 sm:pt-4 space-y-7 min-w-0">
      {/* Header con margine sicuro sotto la navbar */}
      <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-hist)] flex items-center gap-1.5">
          <Scale className="w-3.5 h-3.5 shrink-0" />
          VS Filosofico · Confronto Diretto tra Pensatori
        </span>
        <h1 className="hero-title m-0">Confronto tra Pensatori</h1>
        <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl">
          Metti faccia a faccia due voci del catalogo per analizzarne epoca,
          corrente, punti di rottura (potere, etica, felicità/dolore), stile e
          citazioni emblematiche.
        </p>
      </div>

      {/* Confronti rapidi ad alto interesse */}
      <div data-tour="compare-presets" className="space-y-2">
        <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
          {FAMOUS_MATCHUPS.length} Confronti rapidi consigliati:
        </span>
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {FAMOUS_MATCHUPS.map((match) => {
            const active =
              leftSeed.id === match.leftId && rightSeed.id === match.rightId;
            return (
              <button
                key={match.label}
                type="button"
                onClick={() => {
                  setLeftId(match.leftId);
                  setRightId(match.rightId);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
                }`}
              >
                {match.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selettori ordinati A vs B (menu aperto in Portal z-[100]) */}
      <div
        data-tour="compare-pickers"
        className="bento-card p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-11 gap-3 items-end"
      >
        <div className="lg:col-span-5">
          <ThinkerPicker
            label="Pensatore A"
            selectedId={leftSeed.id}
            otherSelectedId={rightSeed.id}
            authorSeeds={authorSeeds}
            onSelect={setLeftId}
          />
        </div>

        <div className="lg:col-span-1 flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Inverti i due pensatori"
            title="Inverti i due pensatori"
            className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] text-[var(--accent-gold)] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-5">
          <ThinkerPicker
            label="Pensatore B"
            selectedId={rightSeed.id}
            otherSelectedId={leftSeed.id}
            authorSeeds={authorSeeds}
            onSelect={setRightId}
          />
        </div>
      </div>

      {/* Ponte Storico, Punti di Rottura & Schede */}
      <section data-tour="compare-board" className="space-y-5 min-w-0">
        <div className="bento-card p-5 border-l-4 border-[var(--accent-gold)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" />
              {comparison.chronologicalOrderLabel}
            </span>
            <span className="badge-hist font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full">
              {comparison.relationshipKind === 'direct'
                ? 'Dialogo Diretto'
                : comparison.relationshipKind === 'same_constellation'
                ? 'Stessa Corrente'
                : comparison.relationshipKind === 'same_epoch'
                ? 'Stessa Epoca'
                : 'Dialogo tra Epoche'}
            </span>
          </div>
          <p className="text-sm text-[var(--text-main)] leading-relaxed m-0">
            {comparison.relationshipSummary}
          </p>
        </div>

        {/* Box Punti di Rottura (Potere, Etica, Felicità/Dolore) */}
        <div className="bento-card p-5 space-y-3.5 border border-[var(--accent-hist)]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-editorial text-2xl m-0 flex items-center gap-2">
              <Flame className="w-5 h-5 text-[var(--accent-hist)] shrink-0" />
              <span>Punti di Rottura Diretti</span>
            </h3>
            <span className="font-mono-meta text-[11px] text-[var(--text-muted)]">
              {leftSeed.name} vs {rightSeed.name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {comparison.breakingPoints.map((bp) => (
              <div
                key={bp.axis}
                className="bento-subbox p-4 space-y-3 flex flex-col justify-between"
              >
                <span className="badge-gold font-mono-meta text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full self-start font-semibold">
                  {bp.axis}
                </span>
                <div className="space-y-2.5 text-xs leading-relaxed">
                  <div>
                    <span className="font-mono-meta text-[10px] uppercase text-[var(--accent-hist)] font-semibold block">
                      {leftSeed.name}
                    </span>
                    <p className="text-[var(--text-main)] m-0">
                      {bp.leftStance}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-subtle)]">
                    <span className="font-mono-meta text-[10px] uppercase text-[var(--accent-bibl)] font-semibold block">
                      {rightSeed.name}
                    </span>
                    <p className="text-[var(--text-main)] m-0">
                      {bp.rightStance}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Schede A & B fianco a fianco */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[comparison.left, comparison.right].map((side, idx) => (
            <article
              key={side.seed.id}
              className="bento-card p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              <div className="space-y-4 min-w-0">
                <div className="flex items-center gap-3.5">
                  <AuthorPortrait
                    name={side.seed.name}
                    portraitUrl={side.seed.portraitUrl}
                    wikiTitle={side.seed.wikiTitle}
                    size="md"
                  />
                  <div className="min-w-0">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                      {idx === 0 ? 'Voce A' : 'Voce B'} · {side.seed.yearBadge}
                    </span>
                    <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-tight truncate">
                      {side.seed.name}
                    </h2>
                    <span className="font-mono-meta text-xs text-[var(--text-muted)] block truncate">
                      {side.constellationName.split(':')[0]}
                    </span>
                  </div>
                </div>

                {/* Opera Simbolo in evidenza */}
                <div className="bento-subbox p-3.5 border-l-4 border-[var(--accent-gold)] space-y-1 bg-[var(--bg-surface)]">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      Opera Simbolo
                    </span>
                    <span className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                      {side.signatureWork.period}
                    </span>
                  </div>
                  <div className="font-serif-editorial text-lg text-[var(--text-main)] font-medium leading-snug">
                    {side.signatureWork.title}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                    {side.signatureWork.whyItMatters}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {side.keyThemes.map((t) => (
                    <span
                      key={t}
                      className="badge-bibl font-mono-meta text-[11px] px-2.5 py-0.5 rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="bento-subbox p-4 space-y-1.5">
                  <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Citazione / Nucleo Emblematico
                  </span>
                  <blockquote className="font-serif-editorial text-xl text-[var(--text-main)] m-0 leading-snug">
                    «{side.emblematicQuote}»
                  </blockquote>
                  <div className="font-mono-meta text-[11px] text-[var(--text-muted)]">
                    {side.emblematicWork}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed m-0">
                  {side.seed.connectionNote}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuthor(side.seed.id)}
                className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs font-mono-meta uppercase tracking-wider text-[var(--text-main)] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserRoundSearch className="w-4 h-4 text-[var(--accent-hist)]" />
                <span>Apri Dossier di {side.seed.name}</span>
              </button>
            </article>
          ))}
        </div>

        {/* Matrice comparativa strutturata */}
        <div className="bento-card p-5 space-y-3">
          <h3 className="font-serif-editorial text-2xl m-0">
            Tabella Comparativa
          </h3>
          <div className="space-y-2.5">
            {comparison.contrastHighlights.map((row) => (
              <div
                key={row.dimension}
                className="bento-subbox p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
              >
                <div className="md:col-span-3 font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                  {row.dimension}
                </div>
                <div className="md:col-span-4 text-xs sm:text-sm text-[var(--text-main)]">
                  <span className="md:hidden font-mono-meta text-[10px] text-[var(--text-muted)] block">
                    {leftSeed.name}:
                  </span>
                  {row.leftValue}
                </div>
                <div className="md:col-span-5 text-xs sm:text-sm text-[var(--text-main)] md:border-l md:border-[var(--border-subtle)] md:pl-4">
                  <span className="md:hidden font-mono-meta text-[10px] text-[var(--text-muted)] block">
                    {rightSeed.name}:
                  </span>
                  {row.rightValue}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOX DEDICATO: LA DIFFERENZA CHIAVE (Motore Logico a 2 Livelli) */}
        <section
          data-testid="compare-key-difference"
          aria-label="La Differenza Chiave"
          className="bento-card p-5 sm:p-7 space-y-4 border-2 border-[var(--accent-gold)] bg-[var(--bg-inset)] shadow-md min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="badge-gold font-mono-meta text-xs uppercase tracking-widest px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              LA DIFFERENZA CHIAVE
            </span>
            <span className="font-mono-meta text-[11px] text-[var(--text-muted)]">
              {comparison.keyDifference.isCurated
                ? 'Analisi editoriale curata'
                : 'Sintesi logica comparativa'}
            </span>
          </div>

          <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-snug">
            {comparison.keyDifference.headline}
          </h3>

          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-main)] m-0">
            {comparison.keyDifference.explanation}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-[var(--border-subtle)]">
            <div className="bento-subbox p-4 space-y-1 bg-[var(--bg-surface)] border-l-4 border-[var(--accent-hist)]">
              <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold block">
                Tesi & Approccio · {leftSeed.name}
              </span>
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed m-0">
                {comparison.keyDifference.leftCore}
              </p>
            </div>
            <div className="bento-subbox p-4 space-y-1 bg-[var(--bg-surface)] border-l-4 border-[var(--accent-bibl)]">
              <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-bibl)] font-semibold block">
                Tesi & Approccio · {rightSeed.name}
              </span>
              <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed m-0">
                {comparison.keyDifference.rightCore}
              </p>
            </div>
          </div>
        </section>
      </section>
    </div>
  );
};

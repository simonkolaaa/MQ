import React, { useMemo, useState } from 'react';
import {
  Compass,
  Droplets,
  Flame,
  Landmark,
  Mountain,
  ScrollText,
  Sparkles,
  Stars,
  Wind,
} from 'lucide-react';
import {
  ZODIAC_ELEMENTS,
  ZODIAC_SIGNS,
  ZodiacElement,
  ZodiacSignItem,
} from '../data/zodiacData';

const ELEMENT_META: Record<
  ZodiacElement,
  {
    badgeClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Fuoco: {
    badgeClass: 'bg-orange-500/15 text-[var(--accent-hist)] border-orange-500/30',
    Icon: Flame,
  },
  Terra: {
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    Icon: Mountain,
  },
  Aria: {
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    Icon: Wind,
  },
  Acqua: {
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    Icon: Droplets,
  },
};

export const ZodiacOriginsSection: React.FC = () => {
  const [selectedElement, setSelectedElement] = useState<ZodiacElement | 'all'>(
    'all'
  );
  const [selectedId, setSelectedId] = useState<string>(ZODIAC_SIGNS[0].id);

  const filteredSigns = useMemo(
    () =>
      ZODIAC_SIGNS.filter(
        (s) => selectedElement === 'all' || s.element === selectedElement
      ),
    [selectedElement]
  );

  const activeSign: ZodiacSignItem =
    filteredSigns.find((s) => s.id === selectedId) ||
    filteredSigns[0] ||
    ZODIAC_SIGNS[0];

  const activeElMeta = ELEMENT_META[activeSign.element];
  const ActiveElIcon = activeElMeta.Icon;

  return (
    <section
      data-tour="atlas-zodiac-section"
      aria-label="Zodiaco e Origini astronomiche e mitologiche"
      className="space-y-6 pt-1 min-w-0"
    >
      {/* Header editoriale + Filtro rapido Elemento */}
      <div className="bento-card p-5 sm:p-6 border border-[var(--border-strong)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
              <Stars className="w-3.5 h-3.5 shrink-0" />
              Astronomia Babilonese · Mitologia Greca · Tavole Celesti 1825
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl text-[var(--text-main)] m-0 leading-tight">
              Zodiaco & Origini
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl leading-relaxed">
              Non un oroscopo quotidiano, ma la storia culturale delle 12
              costellazioni lungo l’eclittica: come i Babilonesi mapparono le
              stagioni nel cielo e i Greci vi proiettarono archetipi e miti
              immortali.
            </p>
          </div>

          {/* Filtro rapido per Elemento */}
          <div
            role="group"
            aria-label="Filtra segni per elemento"
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setSelectedElement('all')}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                selectedElement === 'all'
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
              }`}
            >
              Tutti ({ZODIAC_SIGNS.length})
            </button>
            {ZODIAC_ELEMENTS.map((el) => {
              const Icon = ELEMENT_META[el].Icon;
              const active = selectedElement === el;
              return (
                <button
                  key={el}
                  type="button"
                  onClick={() => setSelectedElement(el)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl font-mono-meta text-xs cursor-pointer transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                    active
                      ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{el}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Griglia selettore dei 12 segni con tavole celesti storiche */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {filteredSigns.map((sign) => {
          const isSelected = sign.id === activeSign.id;
          const elMeta = ELEMENT_META[sign.element];
          const ElIcon = elMeta.Icon;

          return (
            <button
              key={sign.id}
              type="button"
              onClick={() => setSelectedId(sign.id)}
              aria-pressed={isSelected}
              className={`rounded-2xl overflow-hidden text-left transition-all cursor-pointer border flex flex-col justify-between min-w-0 ${
                isSelected
                  ? 'bg-[var(--bg-inset)] border-2 border-[var(--accent-gold)] shadow-md'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="relative w-full aspect-[16/10] bg-[var(--bg-subtle)] overflow-hidden">
                <img
                  src={sign.imageUrl}
                  alt={`Tavola celeste storica di ${sign.name} (${sign.latinName})`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/75 border border-white/25 text-amber-300 flex items-center justify-center text-base leading-none">
                  {sign.symbol}
                </span>
                <span
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono-meta font-semibold border backdrop-blur-xs bg-black/65 text-white border-white/20 flex items-center gap-1`}
                >
                  <ElIcon className="w-3 h-3 shrink-0" />
                  <span>{sign.element}</span>
                </span>
              </div>

              <div className="p-3 space-y-1 min-w-0">
                <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                  <span className="font-serif-editorial text-xl text-[var(--text-main)] truncate leading-tight">
                    {sign.name}
                  </span>
                  <span className="font-mono-meta text-[10px] text-[var(--accent-gold)] shrink-0">
                    {sign.latinName}
                  </span>
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--text-muted)] truncate">
                  {sign.dates}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Scheda Dettaglio Completa del Segno Selezionato */}
      <article
        data-testid="zodiac-detail-card"
        className="bento-card p-5 sm:p-8 space-y-6 border-2 border-[var(--border-strong)] min-w-0"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-b border-[var(--border-subtle)] pb-6">
          <div className="lg:col-span-5 space-y-2">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-subtle)] shadow-sm">
              <img
                src={activeSign.imageUrl}
                alt={`Carta celeste storica: ${activeSign.name} (${activeSign.latinName})`}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="block font-mono-meta text-[10px] text-[var(--text-faint)]">
              Tavola storica: {activeSign.imageCredit}
            </span>
          </div>

          <div className="lg:col-span-7 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-10 h-10 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] flex items-center justify-center text-2xl shrink-0">
                {activeSign.symbol}
              </span>
              <span
                className={`font-mono-meta text-xs px-3 py-1 rounded-full border font-semibold inline-flex items-center gap-1.5 ${activeElMeta.badgeClass}`}
              >
                <ActiveElIcon className="w-3.5 h-3.5" />
                {activeSign.element} · {activeSign.modality}
              </span>
              <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full">
                {activeSign.dates}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[var(--text-main)] m-0 leading-tight">
                {activeSign.name}{' '}
                <span className="italic text-[var(--text-muted)] text-2xl sm:text-3xl">
                  ({activeSign.latinName})
                </span>
              </h3>
              <div className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
                {activeSign.archetypeTitle}
              </div>
            </div>

            {/* Coordinate Astronomiche e Tradizione Classica */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bento-subbox p-3.5 space-y-0.5">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                  Costellazione & Stelle Chiave
                </span>
                <span className="text-sm font-medium text-[var(--text-main)]">
                  {activeSign.constellation}
                </span>
              </div>
              <div className="bento-subbox p-3.5 space-y-0.5">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                  Pianeta nella Tradizione Classica
                </span>
                <span className="text-sm font-medium text-[var(--text-main)]">
                  {activeSign.classicalPlanet}
                </span>
              </div>
            </div>

            {/* Archetipo e Significato Simbolico */}
            <div className="bento-subbox p-4 border-l-4 border-[var(--accent-gold)] space-y-2">
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Archetipo & Significato Simbolico
              </span>
              <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                {activeSign.symbolicMeaning}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeSign.culturalTraits.map((trait) => (
                  <span
                    key={trait}
                    className="badge-bibl font-mono-meta text-[11px] px-2.5 py-1 rounded-lg"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Origini Storiche Babilonesi + Mito Greco-Romano + Perché è rimasto nell'immaginario */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bento-subbox p-5 space-y-2 border-l-4 border-[var(--accent-bibl)]">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold flex items-center gap-1.5">
              <Landmark className="w-4 h-4 shrink-0" />
              Origini Babilonesi & Mesopotamiche
            </span>
            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
              {activeSign.babylonianRoots}
            </p>
          </div>

          <div className="bento-subbox p-5 space-y-2 border-l-4 border-[var(--accent-hist)]">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
              <ScrollText className="w-4 h-4 shrink-0" />
              Il Mito Greco-Romano
            </span>
            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
              {activeSign.grecoRomanMyth}
            </p>
          </div>
        </div>

        <div className="bento-subbox p-4 sm:p-5 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center gap-3">
          <Compass className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />
          <div className="space-y-0.5 min-w-0">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
              Perché è rimasto nell’immaginario culturale e scientifico
            </span>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed m-0">
              {activeSign.whyItEndured}
            </p>
          </div>
        </div>
      </article>
    </section>
  );
};

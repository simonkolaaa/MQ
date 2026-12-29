import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Dna,
  Flame,
  Globe2,
  History,
  Sparkles,
  Zap,
} from 'lucide-react';
import { EARTH_LIFE_ERAS } from '../data/earthEras';

interface LifeOriginsTimelineProps {
  onJumpToThinkers: (authorId?: string) => void;
}

/**
 * Percorso interattivo "Origini & Ere della Vita":
 * 6 tappe cronologiche dal Big Bang fino a Homo sapiens e alla nascita della scrittura,
 * con barra di scala temporale (4,54 mld di anni della Terra vs storia umana) e ponte verso Pensatori.
 */
export const LifeOriginsTimeline: React.FC<LifeOriginsTimelineProps> = ({
  onJumpToThinkers,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const activeEra = EARTH_LIFE_ERAS[activeIndex] || EARTH_LIFE_ERAS[0];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === EARTH_LIFE_ERAS.length - 1;

  // Scala reale dei 4,54 miliardi di anni della Terra (in % della storia terrestre)
  const earthScaleSegments = [
    {
      label: 'Adeano & Archeano (~45%)',
      pct: 45,
      eraIdx: 1,
      color: '#e07652',
    },
    {
      label: 'Proterozoico (~43%)',
      pct: 43,
      eraIdx: 2,
      color: '#10b981',
    },
    {
      label: 'Paleozoico (~6,4%)',
      pct: 6.4,
      eraIdx: 3,
      color: '#38bdf8',
    },
    {
      label: 'Mesozoico (~4,1%)',
      pct: 4.1,
      eraIdx: 4,
      color: '#a855f7',
    },
    {
      label: 'Cenozoico (~1,5% · Uomo: 0,006%)',
      pct: 1.5,
      eraIdx: 5,
      color: '#d4a959',
    },
  ];

  return (
    <section
      data-tour="atlas-life-eras"
      aria-label="Percorso interattivo Origini ed Ere della Vita"
      className="space-y-6 pt-1 min-w-0"
    >
      {/* Intestazione editoriale + Controlli ← / → */}
      <div className="bento-card p-5 sm:p-6 border border-[var(--border-strong)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5">
              <Dna className="w-3.5 h-3.5 shrink-0" />
              13,8 Miliardi di Anni · Cosmologia, Geologia & Evoluzione
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl text-[var(--text-main)] m-0 leading-tight">
              Origini & Ere della Vita
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl leading-relaxed">
              Dal primo istante del Big Bang fino alla comparsa di{' '}
              <em>Homo sapiens</em> e alla nascita della scrittura: sei grandi
              atti che spiegano come la polvere di stelle è diventata coscienza.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              <span>Era precedente</span>
            </button>

            <button
              type="button"
              disabled={isLast}
              onClick={() =>
                setActiveIndex((i) =>
                  Math.min(EARTH_LIFE_ERAS.length - 1, i + 1)
                )
              }
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Era successiva</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Barra cronologica interattiva delle 6 tappe */}
        <div
          role="tablist"
          aria-label="Le 6 Ere della Vita"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-[var(--border-subtle)]"
        >
          {EARTH_LIFE_ERAS.map((era, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[60px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 min-w-0 ${
                  active
                    ? 'bg-[var(--bg-inset)] border-2 border-[var(--accent-gold)] shadow-xs'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    style={{ backgroundColor: era.accentColor }}
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                  />
                  <span className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                    Atto {era.order}/6
                  </span>
                </div>
                <span className="font-serif-editorial text-base leading-tight text-[var(--text-main)] truncate">
                  {era.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Barra di scala visiva reale dei 4,54 miliardi di anni della Terra */}
        <div className="space-y-1.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-meta text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--text-main)]">
              <History className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Scala reale della Terra (4,54 miliardi di anni):
            </span>
            <span className="text-[var(--accent-gold)]">
              Se la Terra fosse 24 ore, <em>Homo sapiens</em> arriverebbe alle
              23:59:54
            </span>
          </div>

          <div className="w-full h-3.5 rounded-full overflow-hidden flex border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
            {earthScaleSegments.map((seg) => (
              <button
                key={seg.label}
                type="button"
                title={seg.label}
                aria-label={`Vai a ${seg.label}`}
                onClick={() => setActiveIndex(seg.eraIdx)}
                style={{
                  width: `${seg.pct}%`,
                  backgroundColor: seg.color,
                  opacity: activeIndex === seg.eraIdx ? 1 : 0.6,
                }}
                className="h-full cursor-pointer transition-opacity hover:opacity-100 border-r border-black/25 last:border-r-0"
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono-meta text-[var(--text-faint)]">
            {earthScaleSegments.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1">
                <span
                  style={{ backgroundColor: seg.color }}
                  className="w-2 h-2 rounded-full inline-block"
                />
                {seg.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Scheda Dettaglio dell'Era Selezionata */}
      <article
        data-testid="life-era-detail-card"
        className="bento-card p-5 sm:p-8 space-y-6 border-2 border-[var(--border-strong)] min-w-0"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-b border-[var(--border-subtle)] pb-6">
          <div className="lg:col-span-5 space-y-2">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-subtle)] shadow-sm">
              <img
                src={activeEra.imageUrl}
                alt={activeEra.title}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="block font-mono-meta text-[10px] text-[var(--text-faint)]">
              Archivio: {activeEra.imageCredit}
            </span>
          </div>

          <div className="lg:col-span-7 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-gold font-mono-meta text-xs px-3 py-1 rounded-full font-semibold">
                Tappa {activeEra.order} di {EARTH_LIFE_ERAS.length} ·{' '}
                {activeEra.timeframe}
              </span>
              <span className="badge-bibl font-mono-meta text-xs px-3 py-1 rounded-full">
                {activeEra.geologicalLabel}
              </span>
            </div>

            <h3 className="quote-display text-[var(--text-main)] m-0">
              {activeEra.title}
            </h3>

            <p className="font-mono-meta text-xs text-[var(--accent-gold)] m-0">
              {activeEra.durationNote}
            </p>

            {/* Condizioni della Terra / Cosmo */}
            <div className="bento-subbox p-4 space-y-1.5 border-l-4 border-[var(--accent-bibl)]">
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-bibl)] font-semibold flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 shrink-0" />
                Atmosfera, Continenti & Clima
              </span>
              <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
                {activeEra.earthConditions}
              </p>
            </div>

            {/* Protagonisti evolutivi */}
            <div className="space-y-2">
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Protagonisti & Svolte Esecutive
              </span>
              <ul className="space-y-1.5 m-0 pl-5 text-sm text-[var(--text-main)] leading-relaxed">
                {activeEra.lifeHighlights.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Badge dei Sottoperiodi Geologici */}
        <div className="space-y-2.5">
          <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold block">
            Sottoperiodi & Fasi Chiave ({activeEra.subPeriods.length}):
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeEra.subPeriods.map((sp) => (
              <div
                key={sp.name}
                className="bento-subbox p-3.5 space-y-1 bg-[var(--bg-surface)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-serif-editorial text-lg text-[var(--text-main)] font-medium leading-tight">
                    {sp.name}
                  </span>
                  <span className="badge-hist font-mono-meta text-[10px] px-2 py-0.5 rounded-full">
                    {sp.span}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed m-0">
                  {sp.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Box La Svolta / Estinzione + Box Perché ci riguarda oggi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bento-subbox p-5 space-y-2 border-l-4 border-[var(--accent-hist)]">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
              <Flame className="w-4 h-4 shrink-0" />
              La Svolta / Grande Estinzione
            </span>
            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
              {activeEra.turningPoint}
            </p>
          </div>

          <div className="bento-subbox p-5 space-y-2 border-l-4 border-[var(--accent-gold)]">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
              <Zap className="w-4 h-4 shrink-0" />
              Perché ci riguarda oggi
            </span>
            <p className="text-sm leading-relaxed text-[var(--text-main)] m-0">
              {activeEra.whyItMattersToday}
            </p>
          </div>
        </div>

        {/* Ponte finale sull'ultima tappa verso Pensatori (Omero / Grecia Antica) */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isLast ? (
            <>
              <div className="space-y-0.5">
                <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                  Dalla Biologia alla Storia del Pensiero
                </span>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] m-0">
                  Con la scrittura inizia la memoria umana: prosegui nell’Atlante
                  dei Pensatori partendo da Omero e dall’Alba della Grecia Antica.
                </p>
              </div>
              <button
                type="button"
                data-testid="life-eras-bridge-thinkers"
                onClick={() => onJumpToThinkers('omero')}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0 hover:opacity-90 transition-opacity"
              >
                <Compass className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                <span>Vai ai Pensatori · Omero & Grecia Antica →</span>
              </button>
            </>
          ) : (
            <>
              <span className="font-mono-meta text-xs text-[var(--text-muted)]">
                Prossima tappa:{' '}
                <strong className="text-[var(--text-main)]">
                  {EARTH_LIFE_ERAS[activeIndex + 1].title}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => i + 1)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-strong)] font-mono-meta text-xs uppercase tracking-wider text-[var(--text-main)] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Avanza a {EARTH_LIFE_ERAS[activeIndex + 1].shortTitle}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              </button>
            </>
          )}
        </div>
      </article>
    </section>
  );
};

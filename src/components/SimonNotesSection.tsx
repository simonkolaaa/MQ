import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  NotebookPen,
  Search,
  Sparkles,
  UserRoundSearch,
} from 'lucide-react';
import { SIMON_STUDY_NOTES, SimonNoteTrack } from '../data/simonNotes';
import { AUTHOR_SEEDS } from '../data/seeds';
import { AuthorPortrait } from './AuthorPortrait';

interface SimonNotesSectionProps {
  onOpenAuthor: (authorId: string) => void;
}

const TRACKS: (SimonNoteTrack | 'all')[] = [
  'all',
  'Letteratura: Realismo, Naturalismo & Verismo',
  'Letteratura del ’900: Decadentismo, Crisi dell’Io & Ermetismo',
  'Storia & Filosofia: Da Marx e Bismarck alle Guerre Mondiali',
  'Argomentazione & Attualità',
];

export const SimonNotesSection: React.FC<SimonNotesSectionProps> = ({
  onOpenAuthor,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<SimonNoteTrack | 'all'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNoteIds, setExpandedNoteIds] = useState<
    Record<string, boolean>
  >(() => ({
    [SIMON_STUDY_NOTES[0].id]: true,
    [SIMON_STUDY_NOTES[3].id]: true,
  }));

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SIMON_STUDY_NOTES.filter((note) => {
      if (selectedTrack !== 'all' && note.track !== selectedTrack) {
        return false;
      }
      if (q.length > 0) {
        const hay = [
          note.title,
          note.track,
          note.periodLabel,
          note.simonSays,
          ...note.keyPoints.map((kp) => `${kp.heading} ${kp.detail}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedTrack, searchQuery]);

  const toggleNoteExpand = (id: string) => {
    setExpandedNoteIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="space-y-8 min-w-0">
      {/* Header interamente dedicato al Quaderno di Simon */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-gold)] flex items-center gap-1.5">
            <NotebookPen className="w-3.5 h-3.5" />
            Rubrica «Simon dice...» · Appunti Scolastici
          </span>
          <h1 className="hero-title m-0">Il Quaderno di Simon</h1>
          <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl">
            Gli appunti presi durante gli anni di studio su{' '}
            <strong>
              Letteratura dell’Ottocento e del Novecento, Storia contemporanea e
              Argomentazione
            </strong>
            , collegati direttamente alle schede degli autori nell’Atlante. I
            tuoi Preferiti e le tue Note personali sono invece nella tab{' '}
            <strong>Raccolta</strong>.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bento-card p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca negli appunti di Simon (Verga, Pascoli, Svevo, Marx...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)] focus:outline-none focus:border-[var(--border-strong)]"
          />
        </div>

        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 pt-2 border-t border-[var(--border-subtle)]">
          {TRACKS.map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => setSelectedTrack(tr)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg font-mono-meta text-xs cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                selectedTrack === tr
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {tr === 'all' ? 'Tutti i Percorsi' : tr}
            </button>
          ))}
        </div>
      </div>

      {/* Lista Ordinata degli Appunti di Simon */}
      <div className="space-y-5">
        {filteredNotes.map((note) => {
          const isExpanded = !!expandedNoteIds[note.id];
          const cleanSimonComment = note.simonSays.replace(
            /^Simon dice:\s*/i,
            ''
          );

          return (
            <article
              key={note.id}
              className="bento-card p-5 sm:p-7 space-y-5 border border-[var(--border-strong)] min-w-0"
            >
              <div
                onClick={() => toggleNoteExpand(note.id)}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-hist font-mono-meta text-xs px-3 py-1 rounded-full font-semibold">
                      {note.track}
                    </span>
                    <span className="badge-bibl font-mono-meta text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {note.periodLabel}
                    </span>
                  </div>

                  <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--text-main)] m-0 leading-snug">
                    {note.title}
                  </h2>
                </div>

                <button
                  type="button"
                  className="self-start md:self-center min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {isExpanded ? (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      Chiudi Dettagli
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-4 h-4" />
                      Apri Appunti Completi
                    </>
                  )}
                </button>
              </div>

              {/* Box "Simon dice..." senza prefisso duplicato */}
              <div className="bento-subbox p-4 sm:p-5 border-l-4 border-[var(--accent-gold)] space-y-1.5">
                <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Il Punto Chiave · Simon dice...
                </span>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--text-main)] m-0">
                  {cleanSimonComment}
                </p>
              </div>

              {isExpanded && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  {note.keyPoints.map((kp) => (
                    <div
                      key={kp.heading}
                      className="bento-subbox p-4 space-y-2 bg-[var(--bg-surface)]"
                    >
                      <div className="flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        {kp.heading}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-main)] m-0">
                        {kp.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {note.linkedAuthorIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Autori studiati in questo appunto:
                  </span>
                  {note.linkedAuthorIds.map((aId) => {
                    const auth = AUTHOR_SEEDS.find((a) => a.id === aId);
                    if (!auth) return null;
                    return (
                      <button
                        key={auth.id}
                        type="button"
                        onClick={() => onOpenAuthor(auth.id)}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <AuthorPortrait
                          name={auth.name}
                          wikiTitle={auth.wikiTitle}
                          size="sm"
                        />
                        <div className="text-left">
                          <div className="text-xs font-semibold text-[var(--text-main)] flex items-center gap-1">
                            {auth.name}
                            <UserRoundSearch className="w-3 h-3 text-[var(--accent-hist)]" />
                          </div>
                          <div className="font-mono-meta text-[10px] text-[var(--text-muted)]">
                            {auth.yearBadge} · Vai all’autore
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

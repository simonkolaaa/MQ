import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Feather,
  Flame,
  Globe,
  ImageDown,
  Info,
  Landmark,
  Languages,
  Loader2,
  NotebookPen,
  ScrollText,
  Sparkles,
  Trash2,
  UserRoundSearch,
  X,
} from 'lucide-react';
import { AUTHOR_SEEDS, EPOCHS } from '../data/seeds';
import { translateQuoteLiveDetailed } from '../services/liveWikiApi';
import { exportQuoteCardPng } from '../services/quoteCardExport';
import {
  Quote,
  TranslationLangKey,
  UserQuoteRecord,
} from '../core/types';
import { AuthorPortrait } from './AuthorPortrait';

interface QuoteBentoSheetProps {
  quote: Quote;
  record?: UserQuoteRecord;
  badgeLabel?: string;
  onToggleFavorite: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onDeleteCustom?: (id: string) => void;
  onSelectAuthor?: (authorId: string) => void;
  compactByDefault?: boolean;
}

const LANG_OPTIONS: {
  key: TranslationLangKey;
  label: string;
}[] = [
  { key: 'it', label: 'Italiano' },
  { key: 'la', label: 'Latino' },
  { key: 'en', label: 'English' },
  { key: 'fr', label: 'Français' },
  { key: 'de', label: 'Deutsch' },
];

function isRtlLanguage(language?: string): boolean {
  if (!language) return false;
  return /arabo|ebraico/i.test(language);
}

export const QuoteBentoSheet: React.FC<QuoteBentoSheetProps> = ({
  quote,
  record,
  badgeLabel,
  onToggleFavorite,
  onSaveNote,
  onDeleteCustom,
  onSelectAuthor,
  compactByDefault = false,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeLang, setActiveLang] = useState<TranslationLangKey>('it');
  const [liveTranslatedText, setLiveTranslatedText] = useState<string>(
    quote.italianText
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationWarning, setTranslationWarning] = useState<string>('');

  const [noteDraft, setNoteDraft] = useState(record?.note ?? '');
  const [copied, setCopied] = useState(false);
  const [exportedPng, setExportedPng] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);

  useEffect(() => {
    setNoteDraft(record?.note ?? '');
  }, [record?.note, quote.id]);

  useEffect(() => {
    setActiveLang('it');
    setLiveTranslatedText(quote.italianText);
    setIsTranslating(false);
    setTranslationWarning('');
  }, [quote.id, quote.italianText]);

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sheetOpen]);

  // Traduzione rigorosamente on-demand solo su click esplicito dell'utente
  const handleSelectLanguage = async (langKey: TranslationLangKey) => {
    setActiveLang(langKey);
    setTranslationWarning('');

    if (langKey === 'it') {
      setLiveTranslatedText(quote.italianText);
      setIsTranslating(false);
      return;
    }

    if (langKey === 'original') {
      setLiveTranslatedText(quote.original?.text || quote.italianText);
      setIsTranslating(false);
      return;
    }

    const preloaded =
      langKey === 'la'
        ? quote.translations.latin
        : langKey === 'en'
        ? quote.translations.english
        : langKey === 'fr'
        ? quote.translations.french
        : quote.translations.german;

    if (preloaded && preloaded.trim().length > 0) {
      setLiveTranslatedText(preloaded);
      setIsTranslating(false);
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateQuoteLiveDetailed(
        quote.italianText,
        langKey
      );
      setLiveTranslatedText(result.text);
      if (!result.ok && result.errorMessage) {
        setTranslationWarning(result.errorMessage);
      }
    } catch {
      setLiveTranslatedText(quote.italianText);
      setTranslationWarning(
        'Traduzione non disponibile al momento: mostrato il testo originale.'
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const epoch = EPOCHS.find((e) => e.id === quote.epochId);
  const linkedSeed = AUTHOR_SEEDS.find(
    (a) =>
      a.id === quote.authorId ||
      a.name.toLowerCase() === quote.author.toLowerCase()
  );
  const isHistorical = quote.category === 'historical';
  const isFavorite = record?.favorite ?? false;
  const originalIsRtl = isRtlLanguage(quote.original?.language);
  const viewingRtlOriginal = activeLang === 'original' && originalIsRtl;

  const handleCopyWithSource = () => {
    const formatted = `«${liveTranslatedText}»\n— ${quote.author}, ${quote.work} (${quote.dateLabel})\nMemorable Quotes · by Simon Kola`;
    navigator.clipboard?.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleExportPng = () => {
    const isDark = document.documentElement.classList.contains('dark');
    exportQuoteCardPng({
      quote,
      displayText: liveTranslatedText,
      isDark,
      isRtl: viewingRtlOriginal,
    });
    setExportedPng(true);
    setTimeout(() => setExportedPng(false), 1800);
  };

  const handleNoteSave = () => {
    onSaveNote(quote.id, noteDraft);
    setSavedIndicator(true);
    setTimeout(() => setSavedIndicator(false), 1800);
  };

  const renderTranslatorBar = () => (
    <div className="space-y-2 pb-3 border-b border-[var(--border-subtle)] min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
          Traduzione su richiesta:
        </span>

        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelectLanguage(opt.key)}
              className={`min-h-[36px] px-2.5 py-1 rounded-md font-mono-meta text-xs transition-all cursor-pointer shrink-0 ${
                activeLang === opt.key
                  ? 'bg-[var(--text-main)] text-[var(--bg-surface)] font-semibold'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {opt.label}
            </button>
          ))}

          {quote.original && (
            <button
              type="button"
              onClick={() => handleSelectLanguage('original')}
              className={`min-h-[36px] px-2.5 py-1 rounded-md font-mono-meta text-xs flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                activeLang === 'original'
                  ? 'bg-[var(--accent-gold)] text-white font-semibold'
                  : 'badge-gold hover:opacity-90'
              }`}
            >
              <Languages className="w-3 h-3 shrink-0" />
              Originale ({quote.original.language.split(' ')[0]})
            </button>
          )}
        </div>
      </div>

      <p className="text-[11px] text-[var(--text-faint)] flex items-start gap-1.5 m-0 leading-snug">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent-gold)]" />
        <span>
          Le traduzioni non precaricate vengono richieste solo al tuo click e
          inviano il testo della citazione a <strong>MyMemory</strong>.
        </span>
      </p>

      {translationWarning && (
        <div
          role="alert"
          className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/40 text-xs font-mono-meta text-amber-700 dark:text-amber-300 flex items-center gap-2"
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{translationWarning}</span>
        </div>
      )}
    </div>
  );

  const renderShareToolbar = () => (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopyWithSource}
        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        {copied ? (
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <Copy className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
        )}
        <span>{copied ? 'Copiata con fonte' : 'Copia con fonte'}</span>
      </button>

      <button
        type="button"
        onClick={handleExportPng}
        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--accent-gold)]/55 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        {exportedPng ? (
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <ImageDown className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
        )}
        <span>
          {exportedPng ? 'Card PNG scaricata' : 'Esporta Card PNG (1080×1350)'}
        </span>
      </button>
    </div>
  );

  const renderOriginalBox = () =>
    quote.original && activeLang === 'it' ? (
      <div className="bento-subbox p-4 space-y-2 min-w-0 overflow-hidden">
        <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 shrink-0" />
          Testo Originale · {quote.original.language}
        </span>
        <p
          dir={originalIsRtl ? 'rtl' : undefined}
          lang={originalIsRtl ? 'ar' : undefined}
          className={`font-serif-editorial text-xl md:text-2xl text-[var(--text-main)] leading-relaxed m-0 break-words ${
            originalIsRtl ? 'rtl-safe text-right not-italic' : 'italic'
          }`}
        >
          {quote.original.text}
        </p>
        {quote.original.transliteration && (
          <p className="font-mono-meta text-xs text-[var(--text-muted)] m-0 break-words">
            Traslitterazione: {quote.original.transliteration}
          </p>
        )}
      </div>
    ) : null;

  const renderDeepBreakdown = () => (
    <div className="space-y-5 min-w-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bento-subbox p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-hist)] font-semibold">
            <Feather className="w-4 h-4 shrink-0" />
            Chi era · {quote.author}
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 break-words">
            {quote.whoWas}
          </p>
        </div>

        <div className="bento-subbox p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-bibl)] font-semibold">
              <Flame className="w-4 h-4 shrink-0" />
              Contesto Storico
            </span>
            <span className="font-mono-meta text-[11px] px-2 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--text-muted)]">
              {quote.historicalEvent.yearLabel}
            </span>
          </div>
          <h4 className="font-serif-editorial text-lg font-normal text-[var(--text-main)] m-0 break-words">
            {quote.historicalEvent.title}
          </h4>
          <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 break-words">
            {quote.historicalEvent.description}
          </p>
        </div>

        <div className="bento-subbox p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
            <Sparkles className="w-4 h-4 shrink-0" />
            Significato & Riflessione
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 break-words">
            {quote.meaning}
          </p>
        </div>

        <div className="bento-subbox p-4 sm:p-5 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              <BookOpen className="w-4 h-4 shrink-0" />
              Riferimento & Lessico
            </span>
            <span className="font-mono-meta text-[11px] text-[var(--text-faint)]">
              {quote.keyTerm.language}
            </span>
          </div>
          <div className="font-serif-editorial text-xl text-[var(--text-main)] break-words">
            {quote.keyTerm.word}
          </div>
          <p className="font-mono-meta text-xs text-[var(--text-muted)] m-0 break-words">
            Fonte: {quote.keyTerm.etymology}
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-main)] m-0 break-words">
            {quote.keyTerm.definition}
          </p>
        </div>
      </div>

      {/* Personal Note / Journal Box */}
      <div className="bento-subbox p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`note-${quote.id}-${sheetOpen ? 'modal' : 'inline'}`}
            className="font-mono-meta text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold flex items-center gap-1.5"
          >
            <NotebookPen className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
            Nota personale (salvata solo in locale)
          </label>
          {savedIndicator && (
            <span className="font-mono-meta text-xs text-emerald-600 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Salvata
            </span>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <textarea
            id={`note-${quote.id}-${sheetOpen ? 'modal' : 'inline'}`}
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Scrivi un collegamento storico o una riflessione..."
            className="flex-1 rounded-lg px-3.5 py-2.5 text-base bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus:outline-none focus:border-[var(--border-strong)] text-[var(--text-main)] resize-y min-w-0"
          />
          <button
            type="button"
            onClick={handleNoteSave}
            className="min-h-[44px] self-stretch sm:self-end px-4 py-2 rounded-lg text-xs font-mono-meta uppercase tracking-wider bg-[var(--text-main)] text-[var(--bg-surface)] hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          >
            Salva Nota
          </button>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {quote.tags.map((tag) => (
          <span
            key={tag}
            className="font-mono-meta text-[11px] px-2.5 py-0.5 rounded-md bg-[var(--bg-inset)] text-[var(--text-muted)]"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <article className="bento-card p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0 h-full">
        <div className="space-y-4 min-w-0">
          {/* Top Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span
                className={`font-mono-meta text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full font-medium flex items-center gap-1.5 max-w-full ${
                  isHistorical ? 'badge-hist' : 'badge-bibl'
                }`}
              >
                {isHistorical ? (
                  <Landmark className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ScrollText className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {badgeLabel ??
                    (isHistorical
                      ? 'Storia & Filosofia'
                      : quote.sacredTradition === 'Corano'
                      ? 'Il Corano'
                      : 'La Bibbia')}
                </span>
              </span>

              {epoch && !compactByDefault && (
                <span className="font-mono-meta text-[11px] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)]">
                  {epoch.shortName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyWithSource}
                aria-label="Copia citazione con fonte"
                title="Copia citazione con fonte"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleExportPng}
                aria-label="Esporta card PNG 1080x1350"
                title="Esporta card PNG (1080×1350)"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
              >
                {exportedPng ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ImageDown className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(quote.id)}
                title={
                  isFavorite ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'
                }
                className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-mono-meta flex items-center gap-1.5 transition-all cursor-pointer ${
                  isFavorite
                    ? 'badge-gold font-semibold'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-muted)]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
                />
                <span>{isFavorite ? 'Salvata' : 'Salva'}</span>
              </button>

              {quote.isCustom && onDeleteCustom && (
                <button
                  type="button"
                  onClick={() => onDeleteCustom(quote.id)}
                  aria-label="Elimina citazione personale"
                  title="Elimina citazione personale"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {!compactByDefault && renderTranslatorBar()}

          {/* Quote text */}
          <div className="space-y-3 min-w-0">
            {isTranslating ? (
              <div className="flex items-center gap-2 py-3 font-mono-meta text-xs text-[var(--accent-gold)]">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                Traduzione tramite MyMemory in corso...
              </div>
            ) : (
              <blockquote
                dir={viewingRtlOriginal ? 'rtl' : undefined}
                lang={viewingRtlOriginal ? 'ar' : undefined}
                className={`quote-display text-[var(--text-main)] m-0 transition-all break-words ${
                  viewingRtlOriginal ? 'rtl-safe text-right' : ''
                }`}
              >
                «{liveTranslatedText}»
              </blockquote>
            )}

            {activeLang !== 'it' && !isTranslating && (
              <p className="text-xs font-mono-meta text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3 py-2 rounded-lg border border-[var(--border-subtle)] m-0 break-words">
                Italiano: «{quote.italianText}»
              </p>
            )}
          </div>

          {/* Author Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)] min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <AuthorPortrait
                name={quote.author}
                wikiTitle={
                  linkedSeed?.wikiTitle ||
                  encodeURIComponent(quote.author.replace(/\s+/g, '_'))
                }
                size="sm"
              />
              <div className="min-w-0">
                <div className="font-semibold text-sm sm:text-base text-[var(--text-main)] truncate">
                  {quote.author}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {quote.work} · {quote.dateLabel}
                </div>
              </div>
            </div>

            {linkedSeed && onSelectAuthor && !compactByDefault && (
              <button
                type="button"
                onClick={() => onSelectAuthor(linkedSeed.id)}
                className="min-h-[40px] font-mono-meta text-xs px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <UserRoundSearch className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                Studia Autore
              </button>
            )}
          </div>

          {!compactByDefault && renderShareToolbar()}
          {renderOriginalBox()}
        </div>

        {compactByDefault ? (
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
            {linkedSeed && onSelectAuthor ? (
              <button
                type="button"
                onClick={() => onSelectAuthor(linkedSeed.id)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] text-xs font-mono-meta text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <UserRoundSearch className="w-3.5 h-3.5 text-[var(--accent-hist)]" />
                Autore
              </button>
            ) : (
              <span className="font-mono-meta text-[11px] text-[var(--text-faint)] truncate">
                {quote.dateLabel}
              </span>
            )}

            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] text-xs font-mono-meta uppercase tracking-wider font-semibold flex items-center gap-1.5 hover:opacity-90 cursor-pointer transition-opacity shrink-0"
            >
              <span>Approfondisci</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          renderDeepBreakdown()
        )}
      </article>

      {/* Full-Screen Mobile / Editorial Desktop Sheet Modal */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Approfondimento citazione di ${quote.author}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70 backdrop-blur-xs md:p-6"
        >
          <div
            style={{
              paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
            }}
            className="w-full h-[100dvh] md:h-auto md:max-h-[90dvh] md:max-w-3xl overflow-y-auto md:rounded-2xl bg-[var(--bg-surface)] border-t md:border border-[var(--border-strong)] shadow-2xl flex flex-col"
          >
            {/* Sticky Sheet Header */}
            <div
              style={{
                paddingTop: 'max(0.875rem, env(safe-area-inset-top))',
              }}
              className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]"
            >
              <div className="min-w-0">
                <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block truncate">
                  {badgeLabel ?? quote.author}
                </span>
                <span className="font-serif-editorial text-xl text-[var(--text-main)] block truncate">
                  {quote.author} · {quote.dateLabel}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(quote.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono-meta flex items-center gap-1.5 cursor-pointer ${
                    isFavorite
                      ? 'badge-gold font-semibold'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`}
                  />
                  <span className="hidden sm:inline">
                    {isFavorite ? 'Salvata' : 'Salva'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Chiudi approfondimento"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-main)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Sheet Body */}
            <div className="p-5 sm:p-7 space-y-6 min-w-0">
              {renderTranslatorBar()}

              <div className="space-y-4 min-w-0">
                {isTranslating ? (
                  <div className="flex items-center gap-2 py-4 font-mono-meta text-xs text-[var(--accent-gold)]">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    Traduzione tramite MyMemory in corso...
                  </div>
                ) : (
                  <blockquote
                    dir={viewingRtlOriginal ? 'rtl' : undefined}
                    lang={viewingRtlOriginal ? 'ar' : undefined}
                    className={`quote-display text-[var(--text-main)] m-0 break-words ${
                      viewingRtlOriginal ? 'rtl-safe text-right' : ''
                    }`}
                  >
                    «{liveTranslatedText}»
                  </blockquote>
                )}

                {activeLang !== 'it' && !isTranslating && (
                  <p className="text-xs font-mono-meta text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] m-0 break-words">
                    Testo italiano: «{quote.italianText}»
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <AuthorPortrait
                      name={quote.author}
                      wikiTitle={
                        linkedSeed?.wikiTitle ||
                        encodeURIComponent(quote.author.replace(/\s+/g, '_'))
                      }
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-base text-[var(--text-main)]">
                        {quote.author}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {quote.authorRole} · {quote.work}
                      </div>
                    </div>
                  </div>

                  {linkedSeed && onSelectAuthor && (
                    <button
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        onSelectAuthor(linkedSeed.id);
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] font-mono-meta text-xs text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserRoundSearch className="w-4 h-4 text-[var(--accent-hist)]" />
                      Apri & Studia Autore
                    </button>
                  )}
                </div>

                {/* Condivisione: Copia con fonte + Esporta Card PNG 1080×1350 */}
                {renderShareToolbar()}
              </div>

              {renderOriginalBox()}
              {renderDeepBreakdown()}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

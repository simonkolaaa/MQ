import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Crosshair,
  Focus,
  GitBranch,
  Minus,
  Network,
  Plus,
  RotateCcw,
  UserRoundSearch,
} from 'lucide-react';
import { AuthorSeed, EPOCHS, SUBFOLDER_MOVEMENTS } from '../data/seeds';
import { EpochId } from '../core/types';
import {
  buildInfluenceGraph,
  getNodeInfluences,
} from '../core/influenceGraph';
import { AuthorPortrait } from './AuthorPortrait';

interface InfluenceMapSectionProps {
  authorSeeds: AuthorSeed[];
  onOpenAuthor: (authorId: string) => void;
}

type InfluenceViewMode = 'focus' | 'full';

const DEFAULT_FULL_MAP_ZOOM = 1.5;

function clampPanToViewport(
  x: number,
  y: number,
  zoom: number,
  viewportW: number,
  viewportH: number,
  graphW: number,
  graphH: number
): { x: number; y: number } {
  const scaledW = graphW * zoom;
  const scaledH = graphH * zoom;
  const keepVisible = Math.min(160, viewportW * 0.35, viewportH * 0.35);
  const minX = keepVisible - scaledW;
  const maxX = viewportW - keepVisible;
  const minY = keepVisible - scaledH;
  const maxY = viewportH - keepVisible;
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

export const InfluenceMapSection: React.FC<InfluenceMapSectionProps> = ({
  authorSeeds,
  onOpenAuthor,
}) => {
  const [viewMode, setViewMode] = useState<InfluenceViewMode>('focus');
  const [epochFilter, setEpochFilter] = useState<EpochId | 'all'>('all');
  const [constellationFilter, setConstellationFilter] = useState<string>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('kant');

  // Pan & Zoom state per la Mappa Completa (zoom iniziale 150%)
  const [zoom, setZoom] = useState<number>(DEFAULT_FULL_MAP_ZOOM);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 760,
    h: 540,
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const mapViewportRef = useRef<HTMLDivElement | null>(null);

  const chronologicalEpochs = useMemo(
    () => EPOCHS.filter((e) => e.id !== 'biblico'),
    []
  );

  const availableConstellations = useMemo(
    () =>
      SUBFOLDER_MOVEMENTS.filter(
        (sf) => epochFilter === 'all' || sf.epochId === epochFilter
      ),
    [epochFilter]
  );

  const graph = useMemo(
    () => buildInfluenceGraph(authorSeeds, epochFilter, constellationFilter),
    [authorSeeds, epochFilter, constellationFilter]
  );

  const activeNode = useMemo(() => {
    return (
      graph.nodes.find((n) => n.id === selectedNodeId) ||
      graph.nodes[0] ||
      null
    );
  }, [graph.nodes, selectedNodeId]);

  const activeSeed = useMemo(
    () =>
      activeNode
        ? authorSeeds.find((s) => s.id === activeNode.id) || null
        : null,
    [activeNode, authorSeeds]
  );

  const { incoming, outgoing } = useMemo(() => {
    if (!activeNode) return { incoming: [], outgoing: [] };
    return getNodeInfluences(graph, activeNode.id);
  }, [graph, activeNode]);

  const incomingIds = useMemo(
    () => new Set(incoming.map((n) => n.id)),
    [incoming]
  );
  const outgoingIds = useMemo(
    () => new Set(outgoing.map((n) => n.id)),
    [outgoing]
  );

  const nodeById = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes]
  );

  const clampZoom = (next: number) => Math.min(2.8, Math.max(0.55, next));

  const measureViewport = useCallback(() => {
    const el = mapViewportRef.current;
    if (!el) return viewportSize;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { w: rect.width, h: rect.height };
    }
    return viewportSize;
  }, [viewportSize]);

  const centerOnNodeWithZoom = useCallback(
    (node: { x: number; y: number } | null, targetZoom: number) => {
      if (!node) return;
      const { w, h } = measureViewport();
      const rawX = w / 2 - node.x * targetZoom;
      const rawY = h / 2 - node.y * targetZoom;
      setZoom(targetZoom);
      setPan(
        clampPanToViewport(
          rawX,
          rawY,
          targetZoom,
          w,
          h,
          graph.width,
          graph.height
        )
      );
    },
    [graph.height, graph.width, measureViewport]
  );

  // Misura dinamica con ResizeObserver + centratura iniziale a 150% appena si apre Mappa Completa
  useEffect(() => {
    if (viewMode !== 'full') return;
    const el = mapViewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(el);
    }

    // Centra subito il nodo attivo allo zoom iniziale 150%
    const rect = el.getBoundingClientRect();
    const w = rect.width || 760;
    const h = rect.height || 540;
    if (activeNode) {
      const z = DEFAULT_FULL_MAP_ZOOM;
      setZoom(z);
      setPan(
        clampPanToViewport(
          w / 2 - activeNode.x * z,
          h / 2 - activeNode.y * z,
          z,
          w,
          h,
          graph.width,
          graph.height
        )
      );
    }

    return () => {
      ro?.disconnect();
    };
    // Solo quando si entra in Mappa Completa o cambia la dimensione del grafo filtrato
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, graph.width, graph.height]);

  const applyZoomAroundCenter = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = clampZoom(Number(nextZoomRaw.toFixed(2)));
      const { w, h } = measureViewport();
      const centerGraphX = (w / 2 - pan.x) / zoom;
      const centerGraphY = (h / 2 - pan.y) / zoom;
      const nextPan = clampPanToViewport(
        w / 2 - centerGraphX * nextZoom,
        h / 2 - centerGraphY * nextZoom,
        nextZoom,
        w,
        h,
        graph.width,
        graph.height
      );
      setZoom(nextZoom);
      setPan(nextPan);
    },
    [graph.height, graph.width, measureViewport, pan.x, pan.y, zoom]
  );

  const handleZoomIn = () => applyZoomAroundCenter(zoom + 0.25);
  const handleZoomOut = () => applyZoomAroundCenter(zoom - 0.25);

  const handleResetView = useCallback(() => {
    if (activeNode) {
      centerOnNodeWithZoom(activeNode, DEFAULT_FULL_MAP_ZOOM);
    } else {
      setZoom(DEFAULT_FULL_MAP_ZOOM);
      setPan({ x: 0, y: 0 });
    }
  }, [activeNode, centerOnNodeWithZoom]);

  const handleCenterOnNode = useCallback(() => {
    if (!activeNode) return;
    const targetZoom = Math.max(zoom, DEFAULT_FULL_MAP_ZOOM);
    centerOnNodeWithZoom(activeNode, targetZoom);
  }, [activeNode, centerOnNodeWithZoom, zoom]);

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    applyZoomAroundCenter(zoom + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-graph-node="true"]')) return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    const { w, h } = measureViewport();
    setPan(
      clampPanToViewport(
        dragStateRef.current.origX + dx,
        dragStateRef.current.origY + dy,
        zoom,
        w,
        h,
        graph.width,
        graph.height
      )
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
    setIsDragging(false);
  };

  return (
    <div className="pt-2 sm:pt-3 space-y-6 min-w-0">
      {/* Header + Switch Vista Focus (default) / Mappa Completa */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="space-y-2 min-w-0">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-gold)] flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5 shrink-0" />
            Grafo Storico 100% Locale · Zero API Esterne (GDPR-Safe)
          </span>
          <h1 className="hero-title m-0">Mappa Interattiva delle Influenze</h1>
          <p className="text-sm text-[var(--text-muted)] m-0 max-w-3xl">
            Esplora chi ha ispirato ciascun pensatore (<strong>Maestri</strong>)
            e chi ne ha raccolto l’eredità (<strong>Eredi</strong>), in{' '}
            <strong>Vista Focus</strong> o sulla <strong>Mappa Completa</strong>{' '}
            con Pan & Zoom.
          </p>
        </div>

        <div
          role="group"
          aria-label="Modalità Mappa Influenze"
          className="flex items-center gap-1.5 bg-[var(--bg-subtle)] p-1.5 rounded-xl border border-[var(--border-subtle)] self-stretch sm:self-start lg:self-end shrink-0"
        >
          <button
            type="button"
            onClick={() => setViewMode('focus')}
            className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              viewMode === 'focus'
                ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Focus className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
            <span>Vista Focus</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-mono-meta uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              viewMode === 'full'
                ? 'bg-[var(--bg-surface)] text-[var(--text-main)] font-semibold shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-[var(--accent-hist)] shrink-0" />
            <span>Mappa Completa</span>
          </button>
        </div>
      </div>

      {/* Filtri + Selettore rapido del pensatore */}
      <div
        data-tour="influences-filters"
        className="bento-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <div>
          <label
            htmlFor="inf-epoch-filter"
            className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1"
          >
            Filtra per Era
          </label>
          <select
            id="inf-epoch-filter"
            value={epochFilter}
            onChange={(e) => {
              setEpochFilter(e.target.value as EpochId | 'all');
              setConstellationFilter('all');
            }}
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
          >
            <option value="all">Tutte le Ere (Big Bang → 2000)</option>
            {chronologicalEpochs.map((ep) => (
              <option key={ep.id} value={ep.id}>
                {ep.shortName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="inf-constellation-filter"
            className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1"
          >
            Filtra per Costellazione / Corrente
          </label>
          <select
            id="inf-constellation-filter"
            value={constellationFilter}
            onChange={(e) => setConstellationFilter(e.target.value)}
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
          >
            <option value="all">Tutte le Costellazioni</option>
            {availableConstellations.map((sf) => (
              <option key={sf.id} value={sf.id}>
                {sf.name.split(':')[0]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="inf-node-jump"
            className="block font-mono-meta text-[11px] uppercase text-[var(--text-muted)] mb-1"
          >
            Pensatore al Centro
          </label>
          <select
            id="inf-node-jump"
            value={activeNode?.id || ''}
            onChange={(e) => setSelectedNodeId(e.target.value)}
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-base text-[var(--text-main)]"
          >
            {graph.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} ({n.yearBadge})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* =====================================================================
          VISTA A: VISTA FOCUS (EGO-GRAFO — ATTIVA DI DEFAULT)
      ===================================================================== */}
      {viewMode === 'focus' && activeNode && activeSeed && (
        <section
          data-tour="influences-graph"
          aria-label="Vista Focus Ego-Grafo delle Influenze"
          className="bento-card p-5 sm:p-7 space-y-6 border border-[var(--border-strong)] min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-meta text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-3">
            <span>
              Clicca un Maestro a sinistra o un Erede a destra per spostare il
              focus
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Maestri ({incoming.length})
              </span>
              <span className="flex items-center gap-1.5 text-[var(--accent-hist)]">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Eredi ({outgoing.length})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* SINISTRA: MAESTRI (IN INGRESSO) */}
            <div className="lg:col-span-4 space-y-2.5 min-w-0">
              <div className="font-mono-meta text-[11px] uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1.5">
                <ArrowDownLeft className="w-4 h-4 shrink-0" />
                <span>Maestri & Fonti ({incoming.length})</span>
              </div>

              {incoming.length === 0 ? (
                <div className="bento-subbox p-4 text-xs text-[var(--text-faint)]">
                  Nessun predecessore diretto nel filtro attivo.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {incoming.map((node) => {
                    const seed = authorSeeds.find((a) => a.id === node.id);
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        className="w-full p-3.5 rounded-xl bg-sky-500/8 hover:bg-sky-500/15 border border-sky-500/35 hover:border-sky-400 flex items-center justify-between gap-3 text-left cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <AuthorPortrait
                            name={node.name}
                            portraitUrl={seed?.portraitUrl}
                            wikiTitle={seed?.wikiTitle}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-serif-editorial text-xl text-[var(--text-main)] truncate leading-tight">
                              {node.name}
                            </div>
                            <div className="font-mono-meta text-[10px] text-[var(--text-muted)] truncate">
                              {node.yearBadge} · {node.constellationShort}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-meta text-xs text-sky-500 shrink-0">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CENTRO: PENSATORE IN FOCUS (GRANDE E LEGGIBILE) */}
            <div
              data-tour="influences-inspector"
              className="lg:col-span-4 rounded-2xl p-5 sm:p-6 bg-[var(--bg-subtle)] border-2 border-[var(--accent-gold)] shadow-lg flex flex-col items-center text-center space-y-3.5 min-w-0"
            >
              <span className="badge-gold font-mono-meta text-[10px] uppercase tracking-wider px-3 py-1 rounded-full font-semibold">
                Pensatore al Centro · {activeSeed.yearBadge}
              </span>

              <AuthorPortrait
                name={activeSeed.name}
                portraitUrl={activeSeed.portraitUrl}
                wikiTitle={activeSeed.wikiTitle}
                size="lg"
              />

              <div className="space-y-1 min-w-0 w-full">
                <h2 className="font-serif-editorial text-3xl text-[var(--text-main)] m-0 leading-tight">
                  {activeSeed.name}
                </h2>
                <div className="font-mono-meta text-[11px] text-[var(--accent-hist)] font-semibold">
                  {activeNode.constellationShort}
                </div>
                <div className="font-mono-meta text-[10px] text-[var(--accent-gold)]">
                  Opera simbolo: {activeSeed.signatureWork.title}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed m-0">
                {activeSeed.connectionNote}
              </p>

              <button
                type="button"
                onClick={() => onOpenAuthor(activeSeed.id)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
              >
                <UserRoundSearch className="w-4 h-4 shrink-0" />
                <span>Apri Scheda & Citazioni</span>
              </button>
            </div>

            {/* DESTRA: EREDI & SFIDANTI (IN USCITA) */}
            <div className="lg:col-span-4 space-y-2.5 min-w-0">
              <div className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 shrink-0" />
                <span>Eredi & Sfidanti ({outgoing.length})</span>
              </div>

              {outgoing.length === 0 ? (
                <div className="bento-subbox p-4 text-xs text-[var(--text-faint)]">
                  Nessun successore diretto nel filtro attivo.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {outgoing.map((node) => {
                    const seed = authorSeeds.find((a) => a.id === node.id);
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        className="w-full p-3.5 rounded-xl bg-[var(--accent-hist-soft)] hover:opacity-95 border border-[var(--accent-hist)]/35 hover:border-[var(--accent-hist)] flex items-center justify-between gap-3 text-left cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <AuthorPortrait
                            name={node.name}
                            portraitUrl={seed?.portraitUrl}
                            wikiTitle={seed?.wikiTitle}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-serif-editorial text-xl text-[var(--text-main)] truncate leading-tight">
                              {node.name}
                            </div>
                            <div className="font-mono-meta text-[10px] text-[var(--text-muted)] truncate">
                              {node.yearBadge} · {node.constellationShort}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-meta text-xs text-[var(--accent-hist)] shrink-0">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          VISTA B: MAPPA COMPLETA ZOOMABILE & TRASCINABILE (PAN & ZOOM)
      ===================================================================== */}
      {viewMode === 'full' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div
            data-tour="influences-graph"
            className="xl:col-span-8 bento-card p-3 sm:p-4 space-y-3 min-w-0"
          >
            {/* Toolbar Pan & Zoom + Legenda pulita */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Ingrandisci mappa"
                  className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Riduci mappa"
                  className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-main)] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCenterOnNode}
                  className="min-h-[40px] px-3 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs font-mono-meta text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                  <span>Centra sul nodo</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="min-h-[40px] px-3 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs font-mono-meta text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <span className="font-mono-meta text-[11px] text-[var(--text-faint)] px-1.5">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-meta text-[var(--text-muted)]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] inline-block" />
                  Maestri
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#facc15] inline-block" />
                  Selezionato
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#e07652] inline-block" />
                  Eredi
                </span>
              </div>
            </div>

            {/* Viewport SVG con Pan & Zoom rigorosamente confinati dentro il riquadro */}
            <div
              ref={mapViewportRef}
              data-testid="influence-full-viewport"
              onWheel={handleWheelZoom}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ clipPath: 'inset(0 round 1rem)' }}
              className="relative w-full h-[460px] sm:h-[540px] overflow-hidden rounded-2xl bg-[#0b0d14] border border-[var(--border-strong)] touch-none cursor-grab active:cursor-grabbing isolate"
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${graph.width}px`,
                  height: `${graph.height}px`,
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: '0 0',
                  transition: isDragging ? 'none' : 'transform 0.18s ease-out',
                }}
              >
                <svg
                  role="img"
                  aria-label="Mappa completa interattiva delle influenze"
                  width={graph.width}
                  height={graph.height}
                  viewBox={`0 0 ${graph.width} ${graph.height}`}
                  className="block select-none overflow-hidden"
                >
                  <defs>
                    <marker
                      id="arrow-in"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                    </marker>
                    <marker
                      id="arrow-out"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#e07652" />
                    </marker>
                    <marker
                      id="arrow-muted"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 0 1 L 10 5 L 0 9 z"
                        fill="rgba(255,255,255,0.22)"
                      />
                    </marker>
                  </defs>

                  {graph.epochColumns.map((col) => (
                    <g key={col.epochId}>
                      <line
                        x1={col.x}
                        y1={36}
                        x2={col.x}
                        y2={graph.height - 20}
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="4 6"
                      />
                      <text
                        x={col.x}
                        y={24}
                        textAnchor="middle"
                        fill="#d4a959"
                        fontSize="12"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="600"
                      >
                        {col.label}
                      </text>
                    </g>
                  ))}

                  {graph.edges.map((edge) => {
                    const from = nodeById.get(edge.fromId);
                    const to = nodeById.get(edge.toId);
                    if (!from || !to) return null;

                    const isIncomingEdge =
                      activeNode && edge.toId === activeNode.id;
                    const isOutgoingEdge =
                      activeNode && edge.fromId === activeNode.id;
                    const isHighlighted = Boolean(
                      isIncomingEdge || isOutgoingEdge
                    );

                    const midX = (from.x + to.x) / 2;
                    const curveLift =
                      Math.abs(from.x - to.x) < 40
                        ? 48
                        : (from.y - to.y) * 0.14;
                    const cx = midX + (Math.abs(from.x - to.x) < 40 ? 52 : 0);
                    const cy = (from.y + to.y) / 2 - curveLift;

                    const stroke = isIncomingEdge
                      ? '#38bdf8'
                      : isOutgoingEdge
                      ? '#e07652'
                      : 'rgba(244,239,228,0.16)';

                    return (
                      <path
                        key={edge.id}
                        d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={isHighlighted ? 2.8 : 1.1}
                        strokeOpacity={
                          activeNode ? (isHighlighted ? 0.96 : 0.16) : 0.45
                        }
                        markerEnd={
                          isIncomingEdge
                            ? 'url(#arrow-in)'
                            : isOutgoingEdge
                            ? 'url(#arrow-out)'
                            : 'url(#arrow-muted)'
                        }
                      />
                    );
                  })}

                  {graph.nodes.map((node) => {
                    const isSelected = activeNode?.id === node.id;
                    const isIn = incomingIds.has(node.id);
                    const isOut = outgoingIds.has(node.id);
                    const isConnected = isSelected || isIn || isOut;

                    const strokeColor = isSelected
                      ? '#facc15'
                      : isIn
                      ? '#38bdf8'
                      : isOut
                      ? '#e07652'
                      : node.color;

                    return (
                      <g
                        key={node.id}
                        data-graph-node="true"
                        role="button"
                        tabIndex={0}
                        aria-label={`Seleziona ${node.name}`}
                        onClick={() => setSelectedNodeId(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedNodeId(node.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                        style={{
                          opacity: activeNode && !isConnected ? 0.34 : 1,
                          transition: 'opacity 0.2s ease',
                        }}
                      >
                        {isSelected && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={20}
                            fill="rgba(250,204,21,0.22)"
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSelected ? 12 : 8.5}
                          fill="#151824"
                          stroke={strokeColor}
                          strokeWidth={isSelected ? 3 : 2}
                        />
                        <text
                          x={node.x}
                          y={node.y + (isSelected ? 27 : 23)}
                          textAnchor="middle"
                          fill={isSelected ? '#fde68a' : '#f4efe4'}
                          fontSize={isSelected ? '13.5' : '11.5'}
                          fontWeight={isSelected ? '700' : '600'}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {node.name.length > 20
                            ? node.name.split(' ').slice(-1)[0]
                            : node.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Ispettore laterale nella Mappa Completa */}
          <aside
            data-tour="influences-inspector"
            className="xl:col-span-4 bento-card p-5 space-y-4 min-w-0"
          >
            {activeNode && activeSeed ? (
              <>
                <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                  <AuthorPortrait
                    name={activeSeed.name}
                    wikiTitle={activeSeed.wikiTitle}
                    size="md"
                  />
                  <div className="min-w-0">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[var(--accent-gold)] font-semibold block">
                      {activeSeed.yearBadge} · {activeNode.constellationShort}
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[var(--text-main)] m-0 truncate">
                      {activeSeed.name}
                    </h2>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed m-0">
                  {activeSeed.connectionNote}
                </p>

                <div className="space-y-2">
                  <div className="font-mono-meta text-[11px] uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1.5">
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>Maestri ({incoming.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {incoming.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedNodeId(n.id)}
                        className="min-h-[38px] px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs font-mono-meta text-[var(--text-main)] cursor-pointer"
                      >
                        ← {n.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-mono-meta text-[11px] uppercase tracking-wider text-[var(--accent-hist)] font-semibold flex items-center gap-1.5">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Eredi ({outgoing.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {outgoing.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedNodeId(n.id)}
                        className="min-h-[38px] px-2.5 py-1 rounded-lg bg-[var(--accent-hist-soft)] border border-[var(--accent-hist)]/35 text-xs font-mono-meta text-[var(--text-main)] cursor-pointer"
                      >
                        {n.name} →
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAuthor(activeSeed.id)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--text-main)] text-[var(--bg-surface)] font-mono-meta text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserRoundSearch className="w-4 h-4" />
                  <span>Apri Scheda & Citazioni</span>
                </button>
              </>
            ) : (
              <div className="text-center py-6 space-y-2">
                <GitBranch className="w-6 h-6 mx-auto text-[var(--accent-gold)]" />
                <p className="text-sm text-[var(--text-muted)] m-0">
                  Seleziona un nodo nel grafo per esplorare le sue influenze.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

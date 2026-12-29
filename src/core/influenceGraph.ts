import { AuthorSeed, EPOCHS, SUBFOLDER_MOVEMENTS } from '../data/seeds';
import { EpochId } from './types';

export interface InfluenceGraphNode {
  id: string;
  name: string;
  yearBadge: string;
  sortYear: number;
  epochId: EpochId;
  subfolderId: string;
  constellationShort: string;
  x: number;
  y: number;
  color: string;
  incomingCount: number;
  outgoingCount: number;
}

export interface InfluenceGraphEdge {
  id: string;
  fromId: string;
  toId: string;
}

export interface InfluenceGraphData {
  nodes: InfluenceGraphNode[];
  edges: InfluenceGraphEdge[];
  width: number;
  height: number;
  epochColumns: {
    epochId: EpochId;
    label: string;
    x: number;
  }[];
}

const EPOCH_ORDER: EpochId[] = [
  'origini_cosmo',
  'antichita',
  'tardo_antico_medioevo',
  'moderna',
  'illuminismo_ottocento',
  'contemporanea',
];

const EPOCH_COLORS: Record<EpochId, string> = {
  origini_cosmo: '#f59e0b',
  antichita: '#e07652',
  tardo_antico_medioevo: '#10b981',
  moderna: '#38bdf8',
  illuminismo_ottocento: '#d4a959',
  contemporanea: '#a855f7',
  biblico: '#23476e',
};

/**
 * Costruisce un grafo diretto 100% locale delle influenze storiche
 * partendo da AuthorSeed.connectedAuthorIds e dall'ordine cronologico (sortYear).
 * Le frecce vanno dal predecessore (maestro) al successore (erede/sfidante).
 */
export function buildInfluenceGraph(
  authorSeeds: AuthorSeed[],
  epochFilter: EpochId | 'all' = 'all',
  subfolderFilter: string | 'all' = 'all'
): InfluenceGraphData {
  const filtered = authorSeeds
    .filter((seed) => {
      if (epochFilter !== 'all' && seed.epochId !== epochFilter) return false;
      if (subfolderFilter !== 'all' && seed.subfolderId !== subfolderFilter) {
        return false;
      }
      return true;
    })
    .sort((a, b) => a.sortYear - b.sortYear);

  const byId = new Map<string, AuthorSeed>(filtered.map((s) => [s.id, s]));

  // Raggruppa per colonna d'epoca presente nei nodi filtrati
  const activeEpochs = EPOCH_ORDER.filter((epId) =>
    filtered.some((s) => s.epochId === epId)
  );

  const colSpacing = 265;
  const padX = 125;
  const padY = 76;
  const rowSpacing = 54;

  const groupedByEpoch = new Map<EpochId, AuthorSeed[]>();
  for (const epId of activeEpochs) {
    groupedByEpoch.set(
      epId,
      filtered.filter((s) => s.epochId === epId)
    );
  }

  let maxColLen = 1;
  for (const list of groupedByEpoch.values()) {
    if (list.length > maxColLen) maxColLen = list.length;
  }

  const width = Math.max(720, padX * 2 + Math.max(activeEpochs.length - 1, 1) * colSpacing);
  const height = Math.max(440, padY * 2 + Math.max(maxColLen - 1, 1) * rowSpacing);

  const epochColumns = activeEpochs.map((epId, idx) => {
    const epInfo = EPOCHS.find((e) => e.id === epId);
    const x =
      activeEpochs.length === 1
        ? width / 2
        : padX + idx * colSpacing;
    return {
      epochId: epId,
      label: epInfo?.shortName || epId,
      x,
    };
  });

  // Deduplica archi orientandoli sempre cronologicamente (maestro -> erede/sfidante)
  const edgeMap = new Map<string, InfluenceGraphEdge>();
  const incomingCounts = new Map<string, number>();
  const outgoingCounts = new Map<string, number>();

  for (const seed of filtered) {
    for (const targetId of seed.connectedAuthorIds) {
      const other = byId.get(targetId);
      if (!other || other.id === seed.id) continue;

      let from = seed;
      let to = other;
      if (
        seed.sortYear > other.sortYear ||
        (seed.sortYear === other.sortYear && seed.id > other.id)
      ) {
        from = other;
        to = seed;
      }

      const edgeKey = `${from.id}->${to.id}`;
      if (!edgeMap.has(edgeKey)) {
        edgeMap.set(edgeKey, {
          id: edgeKey,
          fromId: from.id,
          toId: to.id,
        });
        outgoingCounts.set(from.id, (outgoingCounts.get(from.id) || 0) + 1);
        incomingCounts.set(to.id, (incomingCounts.get(to.id) || 0) + 1);
      }
    }
  }

  const nodes: InfluenceGraphNode[] = [];
  for (const col of epochColumns) {
    const list = groupedByEpoch.get(col.epochId) || [];
    const usableH = height - padY * 2;
    list.forEach((seed, rowIdx) => {
      const y =
        list.length === 1
          ? height / 2
          : padY + (rowIdx / (list.length - 1)) * usableH;
      // Piccolo offset orizzontale alternato su 3 corsie per rendere leggibili anche 85-95 nodi
      const jitterX =
        list.length > 9
          ? ((rowIdx % 3) - 1) * 42
          : list.length > 4
          ? rowIdx % 2 === 0
            ? -26
            : 26
          : 0;
      const sf = SUBFOLDER_MOVEMENTS.find((s) => s.id === seed.subfolderId);

      nodes.push({
        id: seed.id,
        name: seed.name,
        yearBadge: seed.yearBadge,
        sortYear: seed.sortYear,
        epochId: seed.epochId,
        subfolderId: seed.subfolderId,
        constellationShort: sf ? sf.name.split(':')[0] : 'Archivio',
        x: col.x + jitterX,
        y,
        color: EPOCH_COLORS[seed.epochId] || '#d4a959',
        incomingCount: incomingCounts.get(seed.id) || 0,
        outgoingCount: outgoingCounts.get(seed.id) || 0,
      });
    });
  }

  return {
    nodes,
    edges: Array.from(edgeMap.values()),
    width,
    height,
    epochColumns,
  };
}

/**
 * Restituisce i nodi in ingresso ("Ispirato da") e in uscita ("Ha influenzato")
 * per un dato nodo del grafo.
 */
export function getNodeInfluences(
  graph: InfluenceGraphData,
  nodeId: string
): {
  incoming: InfluenceGraphNode[];
  outgoing: InfluenceGraphNode[];
} {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const incoming: InfluenceGraphNode[] = [];
  const outgoing: InfluenceGraphNode[] = [];

  for (const edge of graph.edges) {
    if (edge.toId === nodeId) {
      const src = byId.get(edge.fromId);
      if (src) incoming.push(src);
    }
    if (edge.fromId === nodeId) {
      const dst = byId.get(edge.toId);
      if (dst) outgoing.push(dst);
    }
  }

  return {
    incoming: incoming.sort((a, b) => a.sortYear - b.sortYear),
    outgoing: outgoing.sort((a, b) => a.sortYear - b.sortYear),
  };
}

import { AstronomicalObject, SystemSettings } from './types';

export interface GraphEdge {
  id: string;
  sourceId: string | number;
  targetId: string | number;
  type: 'gravitational' | 'backbone' | 'proximity' | 'cluster';
  weight: number; // Euclidean distance in standard coordinates
}

/**
 * Computes all active edges in the universe based on the currently enabled settings.
 */
export function computeGraphEdges(
  objects: AstronomicalObject[],
  coords: Record<string | number, { x: number; y: number }>,
  settings: SystemSettings
): GraphEdge[] {
  if (!settings.showEdges) return [];

  const edges: GraphEdge[] = [];
  const edgeSet = new Set<string>();

  // Helper to add unique edges regardless of direction
  const addEdge = (
    u: string | number,
    v: string | number,
    type: 'gravitational' | 'backbone' | 'proximity' | 'cluster'
  ) => {
    const key = [String(u), String(v)].sort().join('-');
    if (edgeSet.has(key)) return;

    const uPos = coords[u] || { x: 0, y: 0 };
    const vPos = coords[v] || { x: 0, y: 0 };
    const dx = vPos.x - uPos.x;
    const dy = vPos.y - uPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    edges.push({
      id: `${type}-${key}`,
      sourceId: u,
      targetId: v,
      type,
      weight: parseFloat(dist.toFixed(1))
    });
    edgeSet.add(key);
  };

  // 1. GRAVITATIONAL CONNECTIONS: Orbit linkages (planetary systems and their hubs)
  if (settings.edgeGravitational) {
    objects.forEach(obj => {
      // Connect planets to their direct orbit center
      if (obj.type === 'Planet' && obj.orbitInfo) {
        addEdge(obj.id, obj.orbitInfo.centerId, 'gravitational');
        
        // Also connect orbit center to its star system hub if separate
        const parent = objects.find(o => o.id === obj.orbitInfo?.centerId);
        if (parent && parent.type === 'StarSystem' && parent.starSystemInfo?.centralStarId) {
          addEdge(parent.id, parent.starSystemInfo.centralStarId, 'gravitational');
        }
      }
    });

    // Also connect primary stars to their parent systems
    // e.g. 'star_sun' to 'sys_solar'
    addEdge('star_sun', 'sys_solar', 'gravitational');
    addEdge('star_trappist1', 'sys_trappist', 'gravitational');
    addEdge('star_kepler186', 'sys_kepler186', 'gravitational');
    addEdge('star_siriusa', 'sys_sirius', 'gravitational');
    addEdge('star_siriusb', 'sys_sirius', 'gravitational');
    addEdge('star_gliese581', 'sys_gliese581', 'gravitational');
  }

  // 2. INTER-SYSTEM BACKBONE HIGHWAY
  if (settings.edgeBackbone) {
    const systems = ['sys_solar', 'sys_sirius', 'sys_trappist', 'sys_gliese581', 'sys_kepler186'];
    for (let i = 0; i < systems.length; i++) {
      const u = systems[i];
      const v = systems[(i + 1) % systems.length];
      addEdge(u, v, 'backbone');
    }
  }

  // 3. PROXIMITY-BASED EDGES (d < proximityThreshold)
  if (settings.edgeProximity) {
    // Only connect stars and outer systems to keep logic clean and avoid planet edge noise
    const coreNodes = objects.filter(o => o.type !== 'Planet');
    for (let i = 0; i < coreNodes.length; i++) {
      for (let j = i + 1; j < coreNodes.length; j++) {
        const u = coreNodes[i];
        const v = coreNodes[j];
        
        const posU = coords[u.id] || { x: u.xCoordinate, y: u.yCoordinate };
        const posV = coords[v.id] || { x: v.xCoordinate, y: v.yCoordinate };
        const dx = posV.x - posU.x;
        const dy = posV.y - posU.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= settings.proximityThreshold) {
          addEdge(u.id, v.id, 'proximity');
        }
      }
    }
  }

  // 4. CONSTELLATION CLUSTER LINKS: Link background stars to their nearest primary star system center
  if (settings.edgeCluster) {
    const bgStars = objects.filter(o => o.id.toString().startsWith('bg_star'));
    const systemCenters = objects.filter(o => o.type === 'StarSystem');

    bgStars.forEach(star => {
      let nearestSys: AstronomicalObject | null = null;
      let minDistance = Infinity;

      const posStar = coords[star.id] || { x: star.xCoordinate, y: star.yCoordinate };

      systemCenters.forEach(sys => {
        const posSys = coords[sys.id] || { x: sys.xCoordinate, y: sys.yCoordinate };
        const dx = posSys.x - posStar.x;
        const dy = posSys.y - posStar.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < minDistance) {
          minDistance = dist;
          nearestSys = sys;
        }
      });

      if (nearestSys) {
        addEdge(star.id, (nearestSys as AstronomicalObject).id, 'cluster');
      }
    });
  }

  return edges;
}

/**
 * Calculates Dijkstra Shortest Path between two nodes given all active edges.
 */
export interface ShortestPathStep {
  fromNode: string;
  toNode: string;
  weight: number;
  cumulativeCost: number;
}

export interface DijkstraResult {
  path: AstronomicalObject[];
  edges: GraphEdge[];
  totalDistance: number;
  visitedCount: number;
  steps: ShortestPathStep[];
}

export function computeShortestPath(
  startId: string | number,
  targetId: string | number,
  objects: AstronomicalObject[],
  edges: GraphEdge[]
): DijkstraResult | null {
  if (startId === targetId) {
    const originNode = objects.find(o => o.id === startId);
    return originNode ? { path: [originNode], edges: [], totalDistance: 0, visitedCount: 1, steps: [] } : null;
  }

  // Create clean adjacency list
  const adj: Record<string | number, { target: string | number; edge: GraphEdge }[]> = {};
  objects.forEach(obj => {
    adj[obj.id] = [];
  });

  edges.forEach(edge => {
    if (adj[edge.sourceId] && adj[edge.targetId]) {
      adj[edge.sourceId].push({ target: edge.targetId, edge });
      adj[edge.targetId].push({ target: edge.sourceId, edge });
    }
  });

  // Dijkstra data structures
  const dist: Record<string | number, number> = {};
  const prev: Record<string | number, { nodeId: string | number; edge: GraphEdge } | null> = {};
  const unvisited = new Set<string | number>();

  objects.forEach(obj => {
    dist[obj.id] = Infinity;
    prev[obj.id] = null;
    unvisited.add(obj.id);
  });

  dist[startId] = 0;
  let visitedCount = 0;
  const steps: ShortestPathStep[] = [];

  while (unvisited.size > 0) {
    // Find vertex with minimum distance
    let currNode: string | number | null = null;
    let minD = Infinity;

    unvisited.forEach(nodeId => {
      if (dist[nodeId] < minD) {
        minD = dist[nodeId];
        currNode = nodeId;
      }
    });

    if (currNode === null || dist[currNode] === Infinity) {
      break; // All remaining nodes are unreachable
    }

    visitedCount++;
    const u: string | number = currNode;
    unvisited.delete(u);

    if (u === targetId) break; // Reached target!

    // Relax neighbors
    const neighbors = adj[u];
    neighbors.forEach(({ target, edge }) => {
      if (unvisited.has(target)) {
        const alt = dist[u] + edge.weight;
        if (alt < dist[target]) {
          dist[target] = alt;
          prev[target] = { nodeId: u, edge };
          
          steps.push({
            fromNode: String(objects.find(o => o.id === u)?.name || u),
            toNode: String(objects.find(o => o.id === target)?.name || target),
            weight: edge.weight,
            cumulativeCost: alt
          });
        }
      }
    });
  }

  // If path doesn't exist
  if (dist[targetId] === Infinity) {
    return null;
  }

  // Backtrack to assemble node lists & edge lists
  const pathNodes: AstronomicalObject[] = [];
  const pathEdges: GraphEdge[] = [];
  let curr: string | number = targetId;

  const targetNode = objects.find(o => o.id === targetId);
  if (targetNode) pathNodes.push(targetNode);

  while (prev[curr] !== null) {
    const parentInfo = prev[curr]!;
    const node = objects.find(o => o.id === parentInfo.nodeId);
    if (node) {
      pathNodes.push(node);
    }
    pathEdges.push(parentInfo.edge);
    curr = parentInfo.nodeId;
  }

  pathNodes.reverse();
  pathEdges.reverse();

  return {
    path: pathNodes,
    edges: pathEdges,
    totalDistance: parseFloat(dist[targetId].toFixed(1)),
    visitedCount,
    steps
  };
}

/**
 * Computes network-wide mathematical metrics for graph G = (V, E)
 */
export interface NetworkMetrics {
  nodeCount: number;
  edgeCount: number;
  density: number; // E / (V*(V-1)/2)
  averageDegree: number; // 2E / V
  componentCount: number; // number of connected subcomponents
  isolatedNodesCount: number;
  nodeDegrees: Record<string | number, number>;
  nodeBetweenness: Record<string | number, number>;
  clusterIDs: Record<string | number, number>; // Maps nodeId to cluster/component index (1, 2, 3...)
  clusterSizes: Record<number, number>; // Maps cluster index to node count
  highestDegreeNode: { id: string | number; name: string; degree: number } | null;
  lowestDegreeNode: { id: string | number; name: string; degree: number } | null;
  highestCentralityNode: { id: string | number; name: string; score: number } | null;
}

export function computeBetweennessCentrality(
  objects: AstronomicalObject[],
  edges: GraphEdge[]
): Record<string | number, number> {
  const BC: Record<string | number, number> = {};
  objects.forEach(o => { BC[o.id] = 0; });

  const adj: Record<string | number, { target: string | number; weight: number }[]> = {};
  objects.forEach(o => { adj[o.id] = []; });
  
  edges.forEach(edge => {
    if (adj[edge.sourceId] && adj[edge.targetId]) {
      adj[edge.sourceId].push({ target: edge.targetId, weight: edge.weight });
      adj[edge.targetId].push({ target: edge.sourceId, weight: edge.weight });
    }
  });

  objects.forEach(sNode => {
    const s = sNode.id;
    const S: (string | number)[] = [];
    const P: Record<string | number, (string | number)[]> = {};
    const sigma: Record<string | number, number> = {};
    const d: Record<string | number, number> = {};
    
    objects.forEach(o => {
      P[o.id] = [];
      sigma[o.id] = 0;
      d[o.id] = -1;
    });

    sigma[s] = 1;
    d[s] = 0;

    const Q: (string | number)[] = [s];

    while (Q.length > 0) {
      Q.sort((a, b) => d[a] - d[b]);
      const v = Q.shift()!;
      S.push(v);

      const neighbors = adj[v] || [];
      neighbors.forEach(({ target: w, weight }) => {
        const distw = d[v] + weight;
        if (d[w] < 0) {
          d[w] = distw;
          sigma[w] = sigma[v];
          P[w].push(v);
          Q.push(w);
        } else if (distw < d[w]) {
          d[w] = distw;
          sigma[w] = sigma[v];
          P[w] = [v];
          if (!Q.includes(w)) Q.push(w);
        } else if (Math.abs(distw - d[w]) < 0.0001) {
          sigma[w] += sigma[v];
          P[w].push(v);
        }
      });
    }

    const delta: Record<string | number, number> = {};
    objects.forEach(o => { delta[o.id] = 0; });

    while (S.length > 0) {
      const w = S.pop()!;
      P[w].forEach(v => {
        delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
      });
      if (w !== s) {
        BC[w] += delta[w];
      }
    }
  });

  // Undertake undirected division by 2
  objects.forEach(o => {
    BC[o.id] = parseFloat((BC[o.id] / 2).toFixed(3));
  });

  return BC;
}

export function computeBFSTraversal(
  startId: string | number,
  objects: AstronomicalObject[],
  edges: GraphEdge[]
): (string | number)[] {
  const visitedOrder: (string | number)[] = [];
  const visited = new Set<string | number>();
  
  const adj: Record<string | number, (string | number)[]> = {};
  objects.forEach(o => { adj[o.id] = []; });
  edges.forEach(e => {
    if (adj[e.sourceId] && adj[e.targetId]) {
      adj[e.sourceId].push(e.targetId);
      adj[e.targetId].push(e.sourceId);
    }
  });

  // Sort deterministically
  objects.forEach(o => {
    adj[o.id].sort((a, b) => String(a).localeCompare(String(b)));
  });

  if (!adj[startId]) return [];

  const Q: (string | number)[] = [startId];
  visited.add(startId);

  while (Q.length > 0) {
    const u = Q.shift()!;
    visitedOrder.push(u);

    (adj[u] || []).forEach(v => {
      if (!visited.has(v)) {
        visited.add(v);
        Q.push(v);
      }
    });
  }

  return visitedOrder;
}

export function computeDFSTraversal(
  startId: string | number,
  objects: AstronomicalObject[],
  edges: GraphEdge[]
): (string | number)[] {
  const visitedOrder: (string | number)[] = [];
  const visited = new Set<string | number>();

  const adj: Record<string | number, (string | number)[]> = {};
  objects.forEach(o => { adj[o.id] = []; });
  edges.forEach(e => {
    if (adj[e.sourceId] && adj[e.targetId]) {
      adj[e.sourceId].push(e.targetId);
      adj[e.targetId].push(e.sourceId);
    }
  });

  // Sort neighbors deterministically
  objects.forEach(o => {
    adj[o.id].sort((a, b) => String(a).localeCompare(String(b)));
  });

  if (!adj[startId]) return [];

  function dfs(u: string | number) {
    visited.add(u);
    visitedOrder.push(u);
    
    (adj[u] || []).forEach(v => {
      if (!visited.has(v)) {
        dfs(v);
      }
    });
  }

  dfs(startId);
  return visitedOrder;
}

export function computeNetworkMetrics(
  objects: AstronomicalObject[],
  edges: GraphEdge[]
): NetworkMetrics {
  const V = objects.length;
  const E = edges.length;
  const maxPossibleEdges = (V * (V - 1)) / 2;
  const density = maxPossibleEdges > 0 ? E / maxPossibleEdges : 0;
  const averageDegree = V > 0 ? (2 * E) / V : 0;

  // Compute node degrees
  const nodeDegrees: Record<string | number, number> = {};
  objects.forEach(o => { nodeDegrees[o.id] = 0; });
  edges.forEach(edge => {
    if (nodeDegrees[edge.sourceId] !== undefined) nodeDegrees[edge.sourceId]++;
    if (nodeDegrees[edge.targetId] !== undefined) nodeDegrees[edge.targetId]++;
  });

  // Compute betweenness centrality
  const nodeBetweenness = computeBetweennessCentrality(objects, edges);

  // Compute components/clusters count & isolates using BFS/DFS
  const visited = new Set<string | number>();
  const adj: Record<string | number, (string | number)[]> = {};
  objects.forEach(o => { adj[o.id] = []; });

  edges.forEach(edge => {
    if (adj[edge.sourceId] && adj[edge.targetId]) {
      adj[edge.sourceId].push(edge.targetId);
      adj[edge.targetId].push(edge.sourceId);
    }
  });

  let componentCount = 0;
  let isolatedNodesCount = 0;
  const clusterIDs: Record<string | number, number> = {};
  const clusterSizes: Record<number, number> = {};

  objects.forEach(obj => {
    if (nodeDegrees[obj.id] === 0) {
      isolatedNodesCount++;
    }

    if (!visited.has(obj.id)) {
      componentCount++;
      clusterSizes[componentCount] = 0;
      
      // Full BFS starting here
      const queue: (string | number)[] = [obj.id];
      visited.add(obj.id);

      while (queue.length > 0) {
        const curr = queue.shift()!;
        clusterIDs[curr] = componentCount;
        clusterSizes[componentCount]++;

        const neighbors = adj[curr] || [];
        neighbors.forEach(neighbor => {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        });
      }
    }
  });

  // Identify highest/lowest degree nodes
  let highestDegreeNode: { id: string | number; name: string; degree: number } | null = null;
  let lowestDegreeNode: { id: string | number; name: string; degree: number } | null = null;
  let highestCentralityNode: { id: string | number; name: string; score: number } | null = null;

  objects.forEach(obj => {
    const deg = nodeDegrees[obj.id];
    const bc = nodeBetweenness[obj.id];

    if (!highestDegreeNode || deg > highestDegreeNode.degree) {
      highestDegreeNode = { id: obj.id, name: obj.name, degree: deg };
    }
    if (!lowestDegreeNode || deg < lowestDegreeNode.degree) {
      lowestDegreeNode = { id: obj.id, name: obj.name, degree: deg };
    }
    if (!highestCentralityNode || bc > highestCentralityNode.score) {
      highestCentralityNode = { id: obj.id, name: obj.name, score: bc };
    }
  });

  return {
    nodeCount: V,
    edgeCount: E,
    density,
    averageDegree,
    componentCount,
    isolatedNodesCount,
    nodeDegrees,
    nodeBetweenness,
    clusterIDs,
    clusterSizes,
    highestDegreeNode,
    lowestDegreeNode,
    highestCentralityNode
  };
}

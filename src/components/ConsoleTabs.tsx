import React, { useState, useMemo } from 'react';
import { Search, Compass, ShieldAlert, Sparkles, Orbit, SlidersHorizontal, BookOpen, Trash2, Milestone, ArrowLeftRight, ArrowUpRight, Share2, Network, Sliders } from 'lucide-react';
import { AstronomicalObject, SystemSettings, ActiveTab } from '../types';
import { GraphEdge, DijkstraResult, NetworkMetrics } from '../graphUtils';

interface ConsoleTabsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  objects: AstronomicalObject[];
  onSelectAndFly: (obj: AstronomicalObject) => void;
  selectedObject: AstronomicalObject | null;
  settings: SystemSettings;
  setSettings: (settings: SystemSettings) => void;
  mathPointA: AstronomicalObject | null;
  mathPointB: AstronomicalObject | null;
  onClearMathPoints: () => void;
  currentCoords: Record<string | number, { x: number; y: number }>;
  edges: GraphEdge[];
  shortestPath: DijkstraResult | null;
  networkMetrics: NetworkMetrics;
  
  // live traversal parameters
  traversalPath: (string | number)[];
  traversalCurrentIndex: number;
  activeTraversalType: 'BFS' | 'DFS' | null;
  onStartTraversal: (startId: string | number, type: 'BFS' | 'DFS') => void;
  onStopTraversal: () => void;
}

export default function ConsoleTabs({
  activeTab,
  setActiveTab,
  objects,
  onSelectAndFly,
  selectedObject,
  settings,
  setSettings,
  mathPointA,
  mathPointB,
  onClearMathPoints,
  currentCoords,
  edges,
  shortestPath,
  networkMetrics,
  traversalPath,
  traversalCurrentIndex,
  activeTraversalType,
  onStartTraversal,
  onStopTraversal
}: ConsoleTabsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [traversalStartId, setTraversalStartId] = useState<string | number>(() => {
    const sunObj = objects.find(o => o.name === 'Sun');
    return sunObj ? sunObj.id : (objects[0]?.id || '');
  });

  // List of objects that have non-empty interesting fun facts
  const objectsWithFacts = useMemo(() => {
    return objects.filter(o => o.funFact);
  }, [objects]);

  const [factIndex, setFactIndex] = useState(() => Math.floor(Math.random() * (objects.filter(o => o.funFact).length || 1)));

  const randomFactObj = useMemo(() => {
    if (objectsWithFacts.length === 0) {
      return { name: 'Cosmos', funFact: 'The universe has no known center and is expanding at an accelerating rate.' };
    }
    return objectsWithFacts[factIndex % objectsWithFacts.length];
  }, [objectsWithFacts, factIndex]);

  const triggerNewRandomFact = () => {
    setFactIndex(prev => {
      let next = Math.floor(Math.random() * objectsWithFacts.length);
      if (next === prev && objectsWithFacts.length > 1) {
        next = (next + 1) % objectsWithFacts.length;
      }
      return next;
    });
  };

  // Search filter
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return objects
      .filter((obj) => {
        const matchesName = obj.name.toLowerCase().includes(query);
        const matchesType = obj.type.toLowerCase().includes(query);
        const matchesDetail = obj.description.toLowerCase().includes(query);
        return matchesName || matchesType || matchesDetail;
      })
      .slice(0, 8); // limit results
  }, [searchQuery, objects]);

  // Grouped objects for navigation lists
  const groupedObjects = useMemo(() => {
    return {
      systems: objects.filter(o => o.type === 'StarSystem'),
      famous: objects.filter(o => o.type === 'Star' && !o.id.toString().startsWith('bg_star')),
      planets: objects.filter(o => o.type === 'Planet')
    };
  }, [objects]);

  // Step-by-step distance calculations
  const distanceSteps = useMemo(() => {
    if (!mathPointA || !mathPointB) return null;
    const ax = currentCoords[mathPointA.id]?.x ?? mathPointA.xCoordinate;
    const ay = currentCoords[mathPointA.id]?.y ?? mathPointA.yCoordinate;
    const bx = currentCoords[mathPointB.id]?.x ?? mathPointB.xCoordinate;
    const by = currentCoords[mathPointB.id]?.y ?? mathPointB.yCoordinate;

    const dx = bx - ax;
    const dy = by - ay;
    const sumSq = dx * dx + dy * dy;
    const d = Math.sqrt(sumSq);

    return {
      ax: ax.toFixed(1),
      ay: ay.toFixed(1),
      bx: bx.toFixed(1),
      by: by.toFixed(1),
      dx: dx.toFixed(1),
      dy: dy.toFixed(1),
      sumSq: sumSq.toFixed(1),
      d: d.toFixed(2)
    };
  }, [mathPointA, mathPointB, currentCoords]);

  return (
    <div id="side-console-tabs" className="w-full lg:w-[360px] bg-slate-900/85 backdrop-blur-md border border-blue-900/40 rounded-sm shadow-2xl overflow-hidden flex flex-col h-full pointer-events-auto select-none">
      
      {/* Navigation Bars */}
      <div className="flex border-b border-blue-900/30 bg-black/40 p-1 gap-1">
        {(['explore', 'search', 'math', 'settings'] as ActiveTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-1.5 rounded-sm text-2xs font-mono uppercase font-bold tracking-widest transition-all cursor-pointer ${
              activeTab === tab
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tabs Content Drawer */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        
        {/* EXPLORE VIEW */}
        {activeTab === 'explore' && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-3 bg-cyan-900/10 border border-cyan-900/30 rounded-none space-y-1">
              <span className="text-[10px] font-mono tracking-[0.15em] text-cyan-400 uppercase font-bold flex items-center gap-1.5">
                <Compass size={12} />
                Galactic Directory
              </span>
              <p className="text-3xs text-slate-300 leading-relaxed">
                Explore stars and planetary layouts. Hover to inspect parameters; click to unlock orbital data.
              </p>
            </div>

            {/* Quick System Links */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 tracking-wider">STAR SYSTEMS ({groupedObjects.systems.length})</span>
              <div className="grid grid-cols-1 gap-1.5">
                {groupedObjects.systems.map((sys) => (
                  <button
                    key={sys.id}
                    onClick={() => onSelectAndFly(sys)}
                    className="p-2.5 rounded-sm bg-blue-950/20 border border-blue-900/30 hover:border-cyan-500/30 flex items-center justify-between text-left transition-all hover:bg-blue-950/40 cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white leading-none">{sys.name}</span>
                      <span className="text-[9px] font-mono text-cyan-400 mt-1">({sys.xCoordinate}, {sys.yCoordinate})</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Select ➔</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Giants System Links */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 tracking-wider">PRIMARY STARS ({groupedObjects.famous.length})</span>
              <div className="max-h-[200px] overflow-y-auto space-y-1 border border-blue-900/25 p-1 bg-[#05070A]/50">
                {groupedObjects.famous.map((star) => (
                  <button
                    key={star.id}
                    onClick={() => onSelectAndFly(star)}
                    className="w-full p-2 rounded bg-slate-900/40 hover:bg-slate-900/90 hover:border-cyan-500/20 border border-transparent flex justify-between items-center text-left text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: star.color?.startsWith('#') ? star.color : '#fff' }} />
                      <span className="font-medium text-slate-200">{star.name}</span>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400">dist: {star.distance}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SEARCH INTERFACE */}
        {activeTab === 'search' && (
          <div className="space-y-4 animate-fade-in">
            <div className="relative">
              <input
                type="text"
                placeholder="SEARCH CELESTIAL BODIES..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2.5 pl-9 rounded-sm border border-slate-700/50 bg-blue-900/10 focus:outline-none focus:border-cyan-500/70 font-sans text-xs text-white tracking-wider placeholder-slate-500"
              />
              <Search className="absolute top-3 left-3 text-slate-500" size={14} />
            </div>

            {searchResults.length > 0 ? (
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase">Search Results</span>
                <div className="space-y-1.5">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => onSelectAndFly(result)}
                      className="w-full p-3 rounded-sm bg-blue-950/20 hover:bg-cyan-950/30 border border-blue-900/25 hover:border-cyan-500/30 flex justify-between items-center text-left text-xs transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="font-bold text-slate-200 flex items-center gap-1.5">
                          {result.name}
                          <span className="text-[9px] px-1 py-0.5 rounded-none bg-blue-950 border border-blue-900/50 text-slate-400 font-mono font-normal uppercase">
                            {result.type}
                          </span>
                        </span>
                        <p className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5">
                          {result.description}
                        </p>
                      </div>
                      <ArrowUpRight size={14} className="text-cyan-400 animate-pulse" />
                    </button>
                  ))}
                </div>
              </div>
            ) : searchQuery.trim() ? (
              <div className="p-4 rounded-none border border-dashed border-blue-900/20 text-center text-slate-500 text-xs">
                No astronomical object matching "{searchQuery}"
              </div>
            ) : (
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Interactive Planets</span>
                <div className="grid grid-cols-2 gap-1.5 max-h-[220px] overflow-y-auto">
                  {groupedObjects.planets.map((planet) => (
                    <button
                      key={planet.id}
                      onClick={() => onSelectAndFly(planet)}
                      className="p-2 text-left bg-blue-950/20 hover:bg-cyan-950/20 rounded-sm border border-blue-900/25 text-xs font-semibold text-slate-300 truncate transition-colors cursor-pointer"
                    >
                      {planet.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MATHEMATICAL CODES & SYSTEM DISTANCE SOLVER */}
        {activeTab === 'math' && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-3 bg-cyan-900/10 border border-cyan-900/30 rounded-none space-y-1">
              <span className="text-[10px] font-mono tracking-wider text-cyan-400 uppercase font-bold flex items-center gap-1.5 animate-pulse">
                <Milestone size={12} />
                Cartesian Distance Vector
              </span>
              <p className="text-3xs text-slate-300 leading-relaxed">
                Calculate orbital separation vectors between celestial targets in mathematical coordinates.
              </p>
            </div>

            {/* Current vectors details */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-sm bg-blue-950/25 border border-blue-900/30 flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-cyan-400 font-bold">POINT A (x₁,y₁)</span>
                  <span className="text-xs font-bold font-sans text-slate-200 truncate">
                    {mathPointA ? mathPointA.name : 'Select or click...'}
                  </span>
                  {mathPointA && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({(currentCoords[mathPointA.id]?.x ?? mathPointA.xCoordinate).toFixed(1)}, {(currentCoords[mathPointA.id]?.y ?? mathPointA.yCoordinate).toFixed(1)})
                    </span>
                  )}
                </div>

                <div className="p-2.5 rounded-sm bg-blue-950/25 border border-blue-900/30 flex flex-col gap-1">
                  <span className="text-[9px] font-mono text-pink-400 font-bold">POINT B (x₂,y₂)</span>
                  <span className="text-xs font-bold font-sans text-slate-200 truncate">
                    {mathPointB ? mathPointB.name : 'Select or click...'}
                  </span>
                  {mathPointB && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({(currentCoords[mathPointB.id]?.x ?? mathPointB.xCoordinate).toFixed(1)}, {(currentCoords[mathPointB.id]?.y ?? mathPointB.yCoordinate).toFixed(1)})
                    </span>
                  )}
                </div>
              </div>

              {distanceSteps ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-none bg-[#05070A]/80 border border-cyan-500/30 space-y-3">
                    <div className="flex justify-between items-center border-b border-blue-900/20 pb-1.5">
                      <span className="text-[9px] font-mono font-bold text-cyan-300 uppercase flex items-center gap-1.5 tracking-wider">
                        <BookOpen size={12} /> Cartesian Distance Solution
                      </span>
                      <button
                        onClick={onClearMathPoints}
                        className="p-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>

                    {/* Formula visual substitution */}
                    <div className="space-y-1.5 font-mono text-[10px] text-slate-300">
                      <p className="text-center font-bold text-cyan-400 text-xs py-1 bg-cyan-950/20 rounded-none border border-cyan-900/30 leading-none">
                        d = √((x₂ − x₁)² + (y₂ − y₁)²)
                      </p>
                      <div className="space-y-0.5 border-l border-blue-900/40 pl-2.5 mt-2 text-[9px]">
                        <p className="text-slate-500">1. Coordinates Substitution:</p>
                        <p className="text-cyan-400 font-bold">
                          d = √(({distanceSteps.bx} − {distanceSteps.ax})² + ({distanceSteps.by} − {distanceSteps.ay})²)
                        </p>
                        <p className="text-slate-500 mt-1">2. Cartesian Deltas:</p>
                        <p className="text-slate-300">
                          d = √(({distanceSteps.dx})² + ({distanceSteps.dy})²)
                        </p>
                        <p className="text-slate-400 font-bold mt-1">
                          d = √({distanceSteps.sumSq})
                        </p>
                      </div>

                      <div className="pt-2 border-t border-blue-900/25 flex justify-between items-baseline gap-2">
                        <span className="text-[9px] font-sans text-slate-400 font-bold uppercase tracking-wider">Euclidean Distance:</span>
                        <span className="text-sm font-bold text-cyan-400 data-font">{distanceSteps.d} units</span>
                      </div>
                    </div>
                  </div>

                  {/* Dijkstra path display */}
                  <div className="p-3.5 rounded-none bg-[#05070A]/80 border border-purple-500/30 space-y-3">
                    <div className="flex justify-between items-center border-b border-purple-900/20 pb-1.5">
                      <span className="text-[9px] font-mono font-bold text-purple-400 uppercase flex items-center gap-1.5 tracking-wider">
                        <Network size={12} /> Dijkstra Network Path solver
                      </span>
                    </div>

                    {shortestPath ? (
                      <div className="space-y-2.5 font-mono text-[10px]">
                        <div className="p-1.5 px-2 border border-purple-900/30 bg-purple-950/15 text-slate-300 flex justify-between items-center">
                          <div>
                            <span className="text-slate-500 mr-1 uppercase text-[8px]">Network Metric:</span>
                            <strong className="text-purple-400 text-xs">{shortestPath.totalDistance}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500 mr-1 uppercase text-[8px]">Hops:</span>
                            <strong className="text-white text-xs">{shortestPath.path.length - 1} edges</strong>
                          </div>
                        </div>

                        {/* Node lists sequence */}
                        <div className="space-y-1">
                          <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold block">Topological Pipeline:</span>
                          <div className="flex flex-wrap items-center gap-1 py-1 text-[9px] bg-slate-900/50 p-1.5 border border-slate-930">
                            {shortestPath.path.map((node, idx) => (
                              <React.Fragment key={`path-node-${node.id}`}>
                                {idx > 0 && <span className="text-purple-500 font-normal select-none">&rarr;</span>}
                                <button
                                  onClick={() => onSelectAndFly(node)}
                                  className="text-slate-200 hover:text-cyan-400 bg-white/5 p-0.5 px-1.5 border border-slate-800 transition-colors cursor-pointer text-2xs truncate max-w-[90px]"
                                >
                                  {node.name}
                                </button>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        {/* steps logs */}
                        <div className="space-y-1">
                          <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold block">Relaxation Nodes Iterations:</span>
                          <div className="space-y-1 max-h-[90px] overflow-y-auto pr-1 border border-slate-950 p-1 bg-slate-950/20">
                            {shortestPath.steps.map((step, idx) => (
                              <div key={`step-idx-${idx}`} className="text-[8px] border-l border-purple-500/30 pl-2 text-slate-400 py-0.5 leading-tight">
                                <span className="text-purple-400">{step.fromNode}</span> &rarr; <span className="text-cyan-400">{step.toNode}</span> (+{step.weight}) &bull; cost: {step.cumulativeCost.toFixed(1)}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-rose-950/20 border border-rose-900/30 text-rose-300 text-[10px] space-y-1">
                        <p className="font-bold uppercase tracking-wider text-rose-400 text-[9px] leading-none">🚨 DISCONNECTED GRAPH ALERT</p>
                        <p className="leading-tight text-slate-300 text-[9px]">
                          No active topological edges exist between {mathPointA.name} and {mathPointB.name} under current criteria.
                        </p>
                        <p className="text-slate-500 text-3xs pt-1">
                          Hint: Open <strong>Settings</strong> and activate <strong>Spatial Proximity Mesh</strong> or increase the threshold boundaries!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-none border border-dashed border-blue-900/30 text-center text-slate-500 text-3xs space-y-1.5">
                  <p>A and B vectors must be defined to evaluate separation calculations.</p>
                  <p className="text-slate-400">
                    Click any object and click <strong className="text-slate-300 uppercase animate-pulse">Set Point A / B</strong> in the information sheet. Try measuring Earth to Mars!
                  </p>
                </div>
              )}
            </div>

            {/* LIVE GRAPH TRAVERSAL ENGINES (BFS / DFS VISUALIZER) */}
            <div className="p-3.5 bg-slate-950/80 border border-emerald-500/25 space-y-3 mt-4">
              <div className="flex justify-between items-center border-b border-emerald-900/20 pb-1.5">
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase flex items-center gap-1.5 tracking-wider">
                  <Network size={12} className="text-emerald-400" /> LIVE GRAPH TRAVERSAL ENGINES
                </span>
                {activeTraversalType && (
                  <span className="text-[8px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/40 px-1 py-0.2 animate-pulse rounded-sm">
                    running: {activeTraversalType}
                  </span>
                )}
              </div>

              <p className="text-3xs text-slate-400 font-sans leading-relaxed">
                Choose any graph node in the dropdown menu below. Animate breadth-first (BFS) or depth-first (DFS) search across community vertices in real-time.
              </p>

              <div className="space-y-3">
                {/* Search / selector dropdown */}
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] font-mono text-slate-500 uppercase font-black">Starting Vertex Node</label>
                  <select
                    value={traversalStartId}
                    disabled={!!activeTraversalType}
                    onChange={(e) => setTraversalStartId(e.target.value)}
                    className="w-full bg-[#05070a] border border-slate-800 text-xs p-1.5 font-mono text-slate-200 outline-none focus:border-emerald-500 rounded disabled:opacity-50 cursor-pointer"
                  >
                    {objects.filter(obj => obj.type !== 'StarSystem').map(obj => (
                      <option key={`trav_opt_${obj.id}`} value={obj.id}>
                        {obj.name} (v_{obj.id.toString().substring(0, 5)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Control Action Buttons */}
                {!activeTraversalType ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onStartTraversal(traversalStartId, 'BFS')}
                      className="py-1.5 bg-emerald-950/40 border border-emerald-500/30 hover:bg-emerald-900/20 text-emerald-400 text-3xs font-mono uppercase font-black rounded tracking-wide transition-colors cursor-pointer"
                    >
                      Animate BFS Search
                    </button>
                    <button
                      onClick={() => onStartTraversal(traversalStartId, 'DFS')}
                      className="py-1.5 bg-teal-950/40 border border-teal-500/30 hover:bg-teal-900/20 text-teal-400 text-3xs font-mono uppercase font-black rounded tracking-wide transition-colors cursor-pointer"
                    >
                      Animate DFS Search
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={onStopTraversal}
                    className="w-full py-1.5 bg-rose-950/40 border border-rose-500/30 hover:bg-rose-900/35 text-rose-300 text-3xs font-mono uppercase font-bold rounded tracking-wide transition-all cursor-pointer flex justify-center items-center gap-1.5"
                  >
                    <Trash2 size={11} /> Cancel & Reset Simulation
                  </button>
                )}

                {/* Real-time walk pipeline logs */}
                {activeTraversalType && traversalPath.length > 0 && (
                  <div className="space-y-1.5 pt-1 font-mono text-[9px]">
                    <div className="flex justify-between items-center text-[8px] uppercase text-slate-500">
                      <span>Pipeline order:</span>
                      <span>
                        step {traversalCurrentIndex + 1} / {traversalPath.length}
                      </span>
                    </div>

                    {/* Nodes line walkthrough */}
                    <div className="flex flex-wrap items-center gap-1 p-1.5 border border-slate-900 bg-slate-900/50 rounded max-h-[70px] overflow-y-auto">
                      {traversalPath.map((nodeId, idx) => {
                        const isNodeVisited = idx <= traversalCurrentIndex;
                        const isNodeActive = idx === traversalCurrentIndex;
                        const originalObj = objects.find(o => o.id === nodeId);
                        return (
                          <React.Fragment key={`trav_step_${nodeId}`}>
                            {idx > 0 && <span className="text-slate-600 font-normal">&rarr;</span>}
                            <span
                              className={`px-1 rounded-sm text-3xs leading-none transition-all ${
                                isNodeActive
                                  ? 'bg-yellow-500 font-black text-[#05070a]'
                                  : isNodeVisited
                                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-500/20'
                                  : 'text-slate-500 bg-transparent'
                              }`}
                            >
                              {originalObj ? originalObj.name : nodeId}
                            </span>
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Current visited vertex metadata */}
                    {objects.find(o => o.id === traversalPath[traversalCurrentIndex]) && (
                      <div className="p-1 px-1.5 bg-slate-900/20 border border-emerald-500/10 text-[8px] text-slate-400 select-text leading-tight flex justify-between">
                        <span>
                          Active Node: <strong className="text-white">{objects.find(o => o.id === traversalPath[traversalCurrentIndex])?.name}</strong>
                        </span>
                        <span>
                          deg: <strong className="text-cyan-400">{networkMetrics.nodeDegrees[traversalPath[traversalCurrentIndex]] || 0}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SYSTEM CONFIGURATION SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-4 animate-fade-in text-xs max-h-[380px] overflow-y-auto pr-1">
            
            {/* 1. Coordinate Planes Overlay */}
            <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-none space-y-3">
              <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-bold flex items-center gap-1.5">
                <SlidersHorizontal size={12} /> Coordinate Board controls
              </span>

              {/* Grid Toggle */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-200">Draw Coordinate Planes</span>
                <button
                  onClick={() => setSettings({ ...settings, showGrid: !settings.showGrid })}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.showGrid ? 'bg-cyan-600' : 'bg-[#05070A]/80'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.showGrid ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Grid Opacity Slider */}
              {settings.showGrid && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Grid Lines Opacity</span>
                    <span className="font-mono text-cyan-400">{(settings.gridOpacity * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={settings.gridOpacity}
                    onChange={(e) => setSettings({ ...settings, gridOpacity: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* 2. Edge Topology Controls */}
            <div className="p-3 bg-purple-950/15 border border-purple-900/30 rounded-none space-y-3">
              <span className="text-[10px] font-mono tracking-wider text-purple-400 uppercase font-bold flex items-center gap-1.5">
                <Network size={12} /> Edge Topology Controls
              </span>

              {/* Master Edges Switch */}
              <div className="flex justify-between items-center py-1 border-b border-purple-900/20 pb-2">
                <span className="text-slate-200 font-semibold text-purple-200">Draw Network Edges</span>
                <button
                  onClick={() => setSettings({ ...settings, showEdges: !settings.showEdges })}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.showEdges ? 'bg-purple-600' : 'bg-[#05070A]/80'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.showEdges ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {settings.showEdges && (
                <div className="space-y-1.5 pt-1">
                  
                  {/* Gravitational orbits */}
                  <div className="flex justify-between items-center py-0.5 text-[11px]">
                    <span className="text-slate-300">Gravitational Orbits link</span>
                    <input
                      type="checkbox"
                      checked={settings.edgeGravitational}
                      onChange={(e) => setSettings({ ...settings, edgeGravitational: e.target.checked })}
                      className="accent-purple-500 cursor-pointer h-3.5 w-3.5"
                    />
                  </div>

                  {/* Interstellar backbones */}
                  <div className="flex justify-between items-center py-0.5 text-[11px]">
                    <span className="text-slate-300">Interstellar System Backbone</span>
                    <input
                      type="checkbox"
                      checked={settings.edgeBackbone}
                      onChange={(e) => setSettings({ ...settings, edgeBackbone: e.target.checked })}
                      className="accent-purple-500 cursor-pointer h-3.5 w-3.5"
                    />
                  </div>

                  {/* Spatial mesh proximity */}
                  <div className="flex justify-between items-center py-0.5 text-[11px]">
                    <span className="text-slate-300 font-semibold text-purple-400">Spatial Proximity Mesh</span>
                    <input
                      type="checkbox"
                      checked={settings.edgeProximity}
                      onChange={(e) => setSettings({ ...settings, edgeProximity: e.target.checked })}
                      className="accent-purple-500 cursor-pointer h-3.5 w-3.5"
                    />
                  </div>

                  {/* Proximity Limit Trigger */}
                  {settings.edgeProximity && (
                    <div className="p-2 bg-[#05070A]/60 border border-purple-900/30 rounded-none space-y-1.5">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Connection Range</span>
                        <span className="text-purple-400 font-bold">{settings.proximityThreshold} units</span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="400"
                        step="5"
                        value={settings.proximityThreshold}
                        onChange={(e) => setSettings({ ...settings, proximityThreshold: parseInt(e.target.value) })}
                        className="w-full accent-purple-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Background clusters */}
                  <div className="flex justify-between items-center py-0.5 text-[11px]">
                    <span className="text-slate-300">Community Star Clusters</span>
                    <input
                      type="checkbox"
                      checked={settings.edgeCluster}
                      onChange={(e) => setSettings({ ...settings, edgeCluster: e.target.checked })}
                      className="accent-purple-500 cursor-pointer h-3.5 w-3.5"
                    />
                  </div>

                </div>
              )}
            </div>

            {/* 3. Realtime Graph Diagnostics board */}
            <div className="p-3 bg-slate-950/60 border border-emerald-900/30 rounded-none space-y-2.5">
              <span className="text-[10px] font-mono tracking-wide text-emerald-400 uppercase font-bold flex items-center gap-1.5">
                <Network size={12} className="text-emerald-400" /> GALACTIC GRAPH METRICS
              </span>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Nodes (V):</span>
                  <span className="text-emerald-400 font-bold">{networkMetrics.nodeCount}</span>
                </div>
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Edges (E):</span>
                  <span className="text-[#38bdf8] font-bold">{networkMetrics.edgeCount}</span>
                </div>
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Avg Degree:</span>
                  <span className="text-yellow-400 font-bold">{networkMetrics.averageDegree.toFixed(2)}</span>
                </div>
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Density:</span>
                  <span className="text-purple-400 font-bold">{(networkMetrics.density * 100).toFixed(1)}%</span>
                </div>
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-900 flex justify-between col-span-2">
                  <span className="text-slate-500">Disconnected Subgraphs:</span>
                  <span className="text-pink-400 font-bold">{networkMetrics.componentCount} cluster(s)</span>
                </div>
                <div className="p-1 px-1.5 bg-[#05070A]/50 border border-slate-950 flex justify-between items-center col-span-2 mt-1 py-1.5 px-2">
                  <span className="text-slate-300 font-sans text-xs">Render Debug Mode</span>
                  <button
                    onClick={() => setSettings({ ...settings, renderDebug: !settings.renderDebug })}
                    className={`px-2 py-1 rounded-sm font-mono text-[9px] uppercase tracking-wide font-bold border transition-colors cursor-pointer ${
                      settings.renderDebug 
                        ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.15)]' 
                        : 'bg-slate-950/40 border-slate-800 text-slate-400'
                    }`}
                  >
                    {settings.renderDebug ? '● diagnostic' : '○ disabled'}
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Orbital Dynamics */}
            <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-none space-y-3">
              <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-bold flex items-center gap-1.5">
                <Orbit size={12} /> Orbital Dynamics Controls
              </span>

              {/* Pause Toggle */}
              <div className="flex justify-between items-center py-1 text-[11px]">
                <span className="text-slate-200">Simulate Active Orbits</span>
                <button
                  onClick={() => setSettings({ ...settings, isPaused: !settings.isPaused })}
                  className={`px-3 py-1.5 rounded-sm font-mono text-2xs uppercase tracking-wider font-bold border transition-colors cursor-pointer ${
                    settings.isPaused 
                      ? 'bg-rose-950/25 border-rose-500/30 text-rose-300' 
                      : 'bg-[#05070A]/80 border-cyan-500/30 text-cyan-400'
                  }`}
                >
                  {settings.isPaused ? '⏸ paused' : '▶ active'}
                </button>
              </div>

              {/* Orbit Speed Multiplier Slider */}
              {!settings.isPaused && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Orbital velocity warp</span>
                    <span className="font-mono text-cyan-400">{settings.orbitSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="5.0"
                    step="0.5"
                    value={settings.orbitSpeed}
                    onChange={(e) => setSettings({ ...settings, orbitSpeed: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-500 h-1 bg-[#05070A] rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 5. Custom Random Fun Fact System ("Did you know?") */}
      <div className="p-3 bg-cyan-950/25 border-t border-cyan-500/10 flex flex-col gap-1.5 shrink-0 select-text">
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono tracking-widest text-[#f59e0b] uppercase font-black flex items-center gap-1">
            <Sparkles size={11} className="text-[#f59e0b] animate-pulse" />
            Did You Know? Astro Trivia
          </span>
          <button
            onClick={triggerNewRandomFact}
            title="Cycle dynamic trivia facts"
            className="p-1 rounded bg-white/5 border border-white/10 hover:bg-white/10 hover:text-yellow-400 text-slate-400 transition-colors cursor-pointer"
            id="trivia-cycle-btn"
          >
            <ArrowLeftRight size={10} />
          </button>
        </div>
        <div className="bg-[#05070a]/65 border border-yellow-500/10 p-2.5 rounded-sm text-slate-300 font-sans text-2xs leading-relaxed">
          <button
            onClick={() => onSelectAndFly(randomFactObj as any)}
            className="text-left font-bold text-white hover:text-cyan-400 cursor-pointer block border-b border-white/5 pb-1 mb-1 leading-none w-full"
          >
            {randomFactObj.name} ➔
          </button>
          "{randomFactObj.funFact}"
        </div>
      </div>
    </div>
  );
}

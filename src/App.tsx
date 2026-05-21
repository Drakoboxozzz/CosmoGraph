import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Home, Compass, Search, Milestone, Sliders, Play, Move, MapPin, Sparkles, Orbit, GraduationCap, ArrowRight } from 'lucide-react';
import { AstronomicalObject, SystemSettings, ActiveTab } from './types';
import { ALL_ASTRO_OBJECTS, findObjectCurrentCoords } from './data';
import SpaceView from './components/SpaceView';
import MiniGraph from './components/MiniGraph';
import InfoPanel from './components/InfoPanel';
import ConsoleTabs from './components/ConsoleTabs';
import { computeGraphEdges, computeShortestPath, computeNetworkMetrics, computeBFSTraversal, computeDFSTraversal } from './graphUtils';

export default function App() {
  // Navigation & Core camera state
  const [activeTab, setActiveTab] = useState<ActiveTab>('math');
  const [cameraX, setCameraX] = useState<number>(0);
  const [cameraY, setCameraY] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(0.85);
  
  // Track actual screen size matching SVG layout
  const [viewportWidth, setViewportWidth] = useState<number>(1000);
  const [viewportHeight, setViewportHeight] = useState<number>(650);

  // Selections
  const [selectedObject, setSelectedObject] = useState<AstronomicalObject | null>(null);
  const [mathPointA, setMathPointA] = useState<AstronomicalObject | null>(null);
  const [mathPointB, setMathPointB] = useState<AstronomicalObject | null>(null);

  // Active live graph traversal visualization state
  const [traversalPath, setTraversalPath] = useState<(string | number)[]>([]);
  const [traversalCurrentIndex, setTraversalCurrentIndex] = useState<number>(-1);
  const [activeTraversalType, setActiveTraversalType] = useState<'BFS' | 'DFS' | null>(null);

  const traversalTimerRef = useRef<NodeJS.Timeout | number | null>(null);

  // Configuration settings (Paused by default for static graph priority representation)
  const [settings, setSettings] = useState<SystemSettings>({
    showGrid: true,
    gridOpacity: 0.35,
    orbitSpeed: 1.0,
    isPaused: true,
    showEdges: true,
    edgeGravitational: true,
    edgeBackbone: true,
    edgeProximity: false,
    edgeCluster: false,
    proximityThreshold: 180,
    renderDebug: false
  });

  // Dynamic Orbits Timer (Runs continuosly when active)
  const [timeSec, setTimeSec] = useState<number>(12.0); // start with offset in seconds

  useEffect(() => {
    if (settings.isPaused) return;

    let lastTime = performance.now();
    let animId: number;

    const update = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      setTimeSec(prev => prev + delta * settings.orbitSpeed);
      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [settings.isPaused, settings.orbitSpeed]);

  // Derived current coordinates relative to active orbital timeline
  const currentCoords = useMemo(() => {
    const coords: Record<string | number, { x: number; y: number }> = {};
    ALL_ASTRO_OBJECTS.forEach(obj => {
      coords[obj.id] = findObjectCurrentCoords(obj, timeSec, zoom, settings.orbitSpeed);
    });
    return coords;
  }, [timeSec, zoom, settings.orbitSpeed]);

  // Generate active graph edges dynamically
  const edges = useMemo(() => {
    return computeGraphEdges(ALL_ASTRO_OBJECTS, currentCoords, settings);
  }, [currentCoords, settings]);

  // Network topology analysis metrics
  const networkMetrics = useMemo(() => {
    return computeNetworkMetrics(ALL_ASTRO_OBJECTS, edges);
  }, [edges]);

  // Dijkstra shortest path analysis
  const shortestPath = useMemo(() => {
    if (!mathPointA || !mathPointB) return null;
    return computeShortestPath(mathPointA.id, mathPointB.id, ALL_ASTRO_OBJECTS, edges);
  }, [mathPointA, mathPointB, edges]);

  // Handle targeting & camera glide transitions
  const triggerCameraGlide = (tx: number, ty: number, tZoom: number) => {
    const duration = 24; // frames
    let frame = 0;

    const startX = cameraX;
    const startY = cameraY;
    const startZoom = zoom;

    const animate = () => {
      frame++;
      const progress = frame / duration;
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease out

      setCameraX(startX + (tx - startX) * ease);
      setCameraY(startY + (ty - startY) * ease);
      setZoom(startZoom + (tZoom - startZoom) * ease);

      if (frame < duration) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  };

  const handleSelectObject = (obj: AstronomicalObject) => {
    setSelectedObject(obj);
  };

  const handleSelectAndFly = (obj: AstronomicalObject) => {
    setSelectedObject(obj);
    const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
    
    let targetZoom = 1.0;
    if (obj.type === 'StarSystem') targetZoom = 1.2;
    else if (obj.type === 'Planet') targetZoom = 3.8;
    else {
      targetZoom = obj.id.toString().startsWith('bg_star') ? 2.5 : 1.8;
    }

    triggerCameraGlide(coords.x, coords.y, targetZoom);
  };

  const handleSetMathPoint = (obj: AstronomicalObject, type: 'A' | 'B') => {
    if (type === 'A') {
      setMathPointA(obj);
    } else {
      setMathPointB(obj);
    }
    // Automatically switch to math solver tab for direct explanation!
    setActiveTab('math');
  };

  const handleClearMathPoints = () => {
    setMathPointA(null);
    setMathPointB(null);
  };

  // Traversal animation triggers (BFS, DFS)
  const handleStartTraversal = (startId: string | number, type: 'BFS' | 'DFS') => {
    if (traversalTimerRef.current) {
      clearInterval(traversalTimerRef.current as any);
      traversalTimerRef.current = null;
    }

    const path = type === 'BFS'
      ? computeBFSTraversal(startId, ALL_ASTRO_OBJECTS, edges)
      : computeDFSTraversal(startId, ALL_ASTRO_OBJECTS, edges);

    setTraversalPath(path);
    setTraversalCurrentIndex(0);
    setActiveTraversalType(type);

    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx >= path.length) {
        clearInterval(interval);
        traversalTimerRef.current = null;
      } else {
        setTraversalCurrentIndex(idx);
      }
    }, 600);

    traversalTimerRef.current = interval;
  };

  const handleStopTraversal = () => {
    if (traversalTimerRef.current) {
      clearInterval(traversalTimerRef.current as any);
      traversalTimerRef.current = null;
    }
    setTraversalPath([]);
    setTraversalCurrentIndex(-1);
    setActiveTraversalType(null);
  };

  useEffect(() => {
    return () => {
      if (traversalTimerRef.current) {
        clearInterval(traversalTimerRef.current as any);
      }
    };
  }, []);

  // Quick preset voyages
  const flyToHome = () => {
    triggerCameraGlide(0, 0, 0.85);
    setSelectedObject(null);
  };

  return (
    <div className="relative w-screen h-screen bg-[#05070A] flex flex-col font-sans select-none overflow-hidden">
      
      {/* --- PLATFORM HEADER CONSOLEBAR --- */}
      <header className="h-[56px] border-b border-blue-900/35 bg-slate-950/90 backdrop-blur-md flex items-center justify-between px-6 z-30 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-sm bg-cyan-950 border border-cyan-500/30 flex items-center justify-center shadow">
            <Orbit className="text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} size={15} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-wider text-white leading-none">CosmoGraph</h1>
            <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-wider leading-none mt-1">
              CARTESIAN SPACE SIMULATOR
            </span>
          </div>
        </div>

        {/* Unified Responsive Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button
            id="nav-home-btn"
            onClick={() => {
              setActiveTab('home');
              setSelectedObject(null);
            }}
            className={`px-3-5 py-1.5 rounded-sm text-[11px] font-mono uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'home'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Home size={12} />
            Home
          </button>

          <button
            id="nav-explore-btn"
            onClick={() => {
              setActiveTab('explore');
              flyToHome();
            }}
            className={`px-3.5 py-1.5 rounded-sm text-[11px] font-mono uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'explore'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Compass size={12} />
            Explore
          </button>

          <button
            id="nav-search-btn"
            onClick={() => setActiveTab('search')}
            className={`px-3.5 py-1.5 rounded-sm text-[11px] font-mono uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'search'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Search size={12} />
            Search
          </button>

          <button
            id="nav-math-btn"
            onClick={() => {
              setActiveTab('math');
              // Auto pre-select points A and B if none selected to showcase functionality instantly!
              if (!mathPointA && !mathPointB) {
                const earth = ALL_ASTRO_OBJECTS.find(o => o.id === 'planet_earth');
                const mars = ALL_ASTRO_OBJECTS.find(o => o.id === 'planet_mars');
                if (earth) setMathPointA(earth);
                if (mars) setMathPointB(mars);
              }
            }}
            className={`px-3.5 py-1.5 rounded-sm text-[11px] font-mono uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'math'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Milestone size={12} />
            Math View
          </button>

          <button
            id="nav-settings-btn"
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-1.5 rounded-sm text-[11px] font-mono uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Sliders size={12} />
            Settings
          </button>
        </nav>

        {/* Coordinates System Quick Readout */}
        <div className="font-mono text-[10px] bg-blue-950/25 border border-blue-900/30 py-1.5 px-3 rounded-none text-slate-400">
          <span className="text-slate-500 mr-1 uppercase">Sector:</span>
          <span className="text-cyan-400 font-bold">G-{Math.floor(cameraX / 100).toString().padStart(2, '0')}</span>
          <span className="mx-1.5 text-blue-900/40">|</span>
          <span className="text-slate-500 mr-1 uppercase">TIME:</span>
          <span className="text-cyan-300 font-bold data-font">{timeSec.toFixed(1)}s</span>
        </div>
      </header>

      {/* --- MAIN PAGE CONTENT BODY CONTAINER --- */}
      <div className="flex-1 w-full relative h-[calc(100vh-56px)] flex">
        
        {/* VIEW 1: Main Space Canvas Viewport (Occupies background/full dimensions) */}
        <div className="absolute inset-0 z-10">
          <SpaceView
            objects={ALL_ASTRO_OBJECTS}
            selectedObject={selectedObject}
            onSelectObject={handleSelectObject}
            cameraX={cameraX}
            cameraY={cameraY}
            zoom={zoom}
            setCameraX={setCameraX}
            setCameraY={setCameraY}
            setZoom={setZoom}
            setViewportWidth={setViewportWidth}
            setViewportHeight={setViewportHeight}
            currentCoords={currentCoords}
            settings={settings}
            mathModeEnabled={activeTab === 'math'}
            mathPointA={mathPointA}
            mathPointB={mathPointB}
            onSetMathPoint={handleSetMathPoint}
            edges={edges}
            shortestPath={shortestPath}
            networkMetrics={networkMetrics}
            traversalPath={traversalPath}
            traversalCurrentIndex={traversalCurrentIndex}
          />
        </div>

        {/* --- FRONT FLOATING OVERLAY LAYER CONTAINER --- */}
        <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 lg:p-6">
          
          {/* Top Row Elements: Mini Graph in top-right corner */}
          <div className="self-end">
            <MiniGraph
              objects={ALL_ASTRO_OBJECTS}
              selectedObject={selectedObject}
              onSelectObject={handleSelectAndFly}
              cameraX={cameraX}
              cameraY={cameraY}
              zoom={zoom}
              viewportWidth={viewportWidth}
              viewportHeight={viewportHeight}
              currentCoords={currentCoords}
              edges={edges}
              shortestPath={shortestPath}
            />
          </div>

          {/* Bottom/Middle Row Mobile layout control */}
          <div className="flex flex-col lg:flex-row items-end gap-4 justify-between w-full mt-auto">
            
            {/* Left/Bottom Side Panels: Control dashboards */}
            {activeTab !== 'home' && (
              <ConsoleTabs
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                objects={ALL_ASTRO_OBJECTS}
                onSelectAndFly={handleSelectAndFly}
                selectedObject={selectedObject}
                settings={settings}
                setSettings={setSettings}
                mathPointA={mathPointA}
                mathPointB={mathPointB}
                onClearMathPoints={handleClearMathPoints}
                currentCoords={currentCoords}
                edges={edges}
                shortestPath={shortestPath}
                networkMetrics={networkMetrics}
                traversalPath={traversalPath}
                traversalCurrentIndex={traversalCurrentIndex}
                activeTraversalType={activeTraversalType}
                onStartTraversal={handleStartTraversal}
                onStopTraversal={handleStopTraversal}
              />
            )}

            {/* Empty state space reserved for sliding Info Panel */}
            <div className="lg:w-[400px]" />
          </div>
        </div>

        {/* Interactive slide-in Details sheet (Right Side overlay) */}
        <InfoPanel
          object={selectedObject}
          currentCoords={selectedObject ? (currentCoords[selectedObject.id] || null) : null}
          onClose={() => setSelectedObject(null)}
          onZoomTo={handleSelectAndFly}
          onSetMathPoint={handleSetMathPoint}
          mathPointA={mathPointA}
          mathPointB={mathPointB}
          edges={edges}
        />

        {/* --- HOME TAB IMERSIVE ONBOARDING MODAL OVERLAY --- */}
        {activeTab === 'home' && (
          <div className="absolute inset-0 bg-[#05070A]/95 backdrop-blur-md z-[50] flex items-center justify-center p-4">
            <div className="relative max-w-2xl bg-slate-900 border border-blue-900/40 p-6 md:p-8 rounded-none shadow-2xl flex flex-col gap-6 text-slate-200 select-text overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col gap-2 relative">
                <span className="text-[10px] font-mono tracking-[0.2em] font-bold text-cyan-400 uppercase flex items-center gap-1.5 leading-none">
                  <GraduationCap size={14} className="animate-bounce" />
                  Eighth Grade Mathematics integration
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  Welcome to CosmoGraph
                </h2>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed mt-1">
                  Embark on a voyage combining astronomy, orbit physics, and coordinate mathematics. Every celestial target in this simplified space simulator resides on a real Cartesian graph page. Learn how coordinate points translate into interactive stellar distances!
                </p>
              </div>

              {/* Layout grid highlighting capabilities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                
                <div className="p-4 rounded-none bg-blue-950/10 border border-blue-900/25 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-none bg-cyan-950 text-cyan-400 border border-cyan-900/30">
                      <Move size={14} />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Cartesian Navigation</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Drag the viewport page to pan across quadrants; scroll to expand scales dynamically. Monitor viewport bounding vectors directly with the mini graph.
                  </p>
                </div>

                <div className="p-4 rounded-none bg-blue-950/10 border border-blue-900/25 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-none bg-indigo-950 text-cyan-400 border border-indigo-900/30">
                      <Milestone size={14} />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Distance Solver</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Choose point A and point B anywhere. Watch live orbits and coordinates dynamically update the step-by-step <strong>Distance Formula</strong> equation solve!
                  </p>
                </div>

                <div className="p-4 rounded-none bg-blue-950/10 border border-blue-900/25 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-none bg-pink-950 text-pink-400 border border-pink-900/30">
                      <Orbit size={14} />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Simulate Stellar Orbits</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Watch planets spin around system hubs in compliance with dynamic coordinates. Change warp velocity configurations inside settings.
                  </p>
                </div>

                <div className="p-4 rounded-none bg-blue-950/10 border border-blue-900/25 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-none bg-yellow-950 text-yellow-400 border border-yellow-900/30">
                      <Search size={14} />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Instant Tracking Finder</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Type planet or system titles. Watch your spacecraft camera seamlessly focus, glide, and highlight physical properties on an interactive telemetry sheet.
                  </p>
                </div>

              </div>

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between border-t border-blue-900/20 pt-5 gap-4 mt-2 select-none">
                <div className="flex items-center gap-2 text-2xs font-mono text-slate-500 tracking-wider font-bold">
                  <span>V1.0.0 RUNTIME</span>
                  <span>•</span>
                  <span>5 SYSTEMS</span>
                  <span>•</span>
                  <span>80+ STARS</span>
                </div>
                
                <button
                  id="initialize-voyage-btn"
                  onClick={() => {
                    setActiveTab('explore');
                    flyToHome();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-none bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  INITIALIZE COSMIC VOYAGE
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

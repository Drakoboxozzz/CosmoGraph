import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Thermometer, Compass, Sparkles, Orbit, Info, Lightbulb, Scale, SquareEqual } from 'lucide-react';
import { AstronomicalObject } from '../types';
import { GraphEdge } from '../graphUtils';
import { ALL_ASTRO_OBJECTS } from '../data';

interface InfoPanelProps {
  object: AstronomicalObject | null;
  currentCoords: { x: number; y: number } | null;
  onClose: () => void;
  onZoomTo: (obj: AstronomicalObject) => void;
  onSetMathPoint: (obj: AstronomicalObject, type: 'A' | 'B') => void;
  mathPointA: AstronomicalObject | null;
  mathPointB: AstronomicalObject | null;
  edges: GraphEdge[];
}

export default function InfoPanel({
  object,
  currentCoords,
  onClose,
  onZoomTo,
  onSetMathPoint,
  mathPointA,
  mathPointB,
  edges
}: InfoPanelProps) {
  if (!object) return null;

  const nodeEdges = useMemo(() => {
    return edges.filter(e => e.sourceId === object.id || e.targetId === object.id);
  }, [object, edges]);

  const nodeDegree = nodeEdges.length;

  const connectedNeighbors = useMemo(() => {
    return nodeEdges.map(edge => {
      const neighborId = edge.sourceId === object.id ? edge.targetId : edge.sourceId;
      return {
        id: neighborId,
        weight: edge.weight,
        type: edge.type
      };
    });
  }, [object, nodeEdges]);

  const tempColor = (temp: number) => {
    if (temp > 15000) return 'text-sky-300';
    if (temp > 9000) return 'text-blue-200';
    if (temp > 5500) return 'text-yellow-200';
    if (temp > 3500) return 'text-orange-300';
    return 'text-red-400';
  };

  const formattedCoords = currentCoords 
    ? `(${currentCoords.x.toFixed(1)}, ${currentCoords.y.toFixed(1)})` 
    : `(${object.xCoordinate.toFixed(1)}, ${object.yCoordinate.toFixed(1)})`;

  const isSelectedForMathA = mathPointA?.id === object.id;
  const isSelectedForMathB = mathPointB?.id === object.id;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100, y: 0 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: 100 }}
        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
        id="astro-info-panel"
        className="fixed bottom-0 right-0 lg:top-[70px] lg:bottom-4 lg:right-4 w-full lg:w-[400px] h-[50vh] lg:h-auto z-[40] pointer-events-auto"
      >
        <div className="h-full bg-slate-900/90 backdrop-blur-xl border-t lg:border border-blue-900/40 shadow-2xl flex flex-col overflow-hidden text-[#E0E6ED]">
          
          {/* Header */}
          <div className="relative p-5 border-b border-blue-900/30 flex flex-col gap-1 pr-14 select-none">
            <button
              id="close-info-panel-btn"
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
            
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest font-bold border ${
                object.type === 'StarSystem' 
                  ? 'bg-blue-950/50 border-cyan-500/50 text-cyan-300'
                  : object.type === 'Planet'
                  ? 'bg-pink-950/50 border-pink-500/50 text-pink-300'
                  : 'bg-yellow-950/50 border-yellow-500/50 text-yellow-300'
              }`}>
                {object.type === 'Planet' ? `${object.planetType || 'Planet'}` : object.type === 'Star' ? `${object.starType || 'Star'}` : 'Star System'}
              </span>
              <span className="text-[10px] font-mono text-cyan-500 font-semibold tracking-tight uppercase">ID: {object.id}</span>
            </div>
            
            <h2 className="text-2xl font-bold tracking-tight text-white mt-1 select-text">
              {object.name}
            </h2>
            <p className="text-cyan-400 text-2xs data-font uppercase mt-0.5 tracking-wider">
              Type: {object.type === 'Planet' ? 'Orbital Planetary Body' : object.type === 'Star' ? 'Main Sequence Star' : 'Gravitational System Hub'}
            </p>
          </div>

          {/* Stats & Description Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 select-text">
            
            {/* Main Stats Grid - Geometric Balance themed boxes with border-l-2 and data-font */}
            <div className="grid grid-cols-2 gap-3.5">
              
              <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 flex flex-col justify-between">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider">Coordinates</span>
                <span className="text-sm font-semibold text-white data-font mt-1">
                  {formattedCoords}
                </span>
                {object.type === 'Planet' && (
                  <span className="text-[8px] text-cyan-400 font-mono mt-0.5">
                    DYNAMIC ORBIT
                  </span>
                )}
              </div>

              <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 flex flex-col justify-between">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider">Distance</span>
                <span className="text-sm font-semibold text-white data-font mt-1">
                  {object.distance}
                </span>
              </div>

              <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 flex flex-col justify-between">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider">Temperature</span>
                <span className={`text-sm font-semibold data-font mt-1 ${tempColor(object.temperature)}`}>
                  {object.temperature !== undefined && object.temperature !== null ? `${object.temperature.toLocaleString()} K` : 'N/A'}
                </span>
              </div>

              <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 flex flex-col justify-between">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider">Radius</span>
                <span className="text-sm font-semibold text-white data-font mt-1">
                  {object.type === 'Star' 
                    ? `${object.radius} R☉` 
                    : object.type === 'Planet'
                    ? `${object.radius * 1000} km`
                    : 'Variable'}
                </span>
              </div>

              <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 col-span-2 flex flex-col gap-0.5">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider">Estimated Mass</span>
                <span className="text-xs font-semibold text-slate-200 data-font mt-1">
                  {object.mass}
                </span>
              </div>

              {object.brightness !== undefined && object.brightness !== null && (
                <div className="bg-blue-950/30 p-2.5 border-l-2 border-cyan-500 col-span-2 flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider">Luminosity (vs. Sun)</span>
                  <span className="text-xs font-semibold text-yellow-100 data-font mt-1">
                    {object.brightness >= 0.01 ? `${object.brightness.toLocaleString()} L☉` : `${object.brightness} L☉`}
                  </span>
                </div>
              )}
            </div>

            {/* --- ORBITAL TRAJECTORY METRICS (IF PLANET) --- */}
            {object.type === 'Planet' && object.orbitInfo && (
              <div className="p-4 bg-slate-950/50 border border-cyan-900/40 rounded-none space-y-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-cyan-400 font-mono uppercase">
                  <Orbit size={13} />
                  <span>ORBITAL TRAJECTORY</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-cyan-950/20 p-2 border-l border-cyan-500 flex flex-col justify-between">
                    <span className="text-[8px] text-slate-400 uppercase tracking-wider font-mono">Orbit Radius</span>
                    <span className="text-xs font-bold text-white font-mono mt-0.5">
                      {object.orbitInfo.semiMajorAxis} units
                    </span>
                    <span className="text-[7px] text-cyan-400 mt-1 uppercase font-mono leading-none truncate">
                      {object.distance}
                    </span>
                  </div>

                  <div className="bg-cyan-950/20 p-2 border-l border-cyan-500 flex flex-col justify-between">
                    <span className="text-[8px] text-slate-400 uppercase tracking-wider font-mono">Orbit Period</span>
                    <span className="text-xs font-bold text-white font-mono mt-0.5">
                      {object.orbitInfo.period}s
                    </span>
                    <span className="text-[7px] text-cyan-400 mt-1 uppercase font-mono leading-none">
                      Interactive Period
                    </span>
                  </div>

                  <div className="bg-cyan-950/20 p-2 border-l border-cyan-500 flex flex-col justify-between col-span-2">
                    <span className="text-[8px] text-slate-400 uppercase tracking-wider font-mono">Orbital Velocity</span>
                    <span className="text-xs font-bold text-white font-mono mt-0.5">
                      {((2 * Math.PI * object.orbitInfo.semiMajorAxis) / object.orbitInfo.period).toFixed(2)} units/sec
                    </span>
                    <span className="text-[7px] text-slate-500 font-mono mt-1">
                      Linear orbital speed formula: v = 2πr / T
                    </span>
                  </div>
                </div>

                <div className="p-2 border border-cyan-950 bg-[#05070a]/40 text-[9px] font-mono leading-tight text-slate-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Central Body ID:</span>
                    <span className="text-cyan-300">{object.orbitInfo.centerId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Initial Radians:</span>
                    <span className="text-slate-300">{object.orbitInfo.initialAngle} rad</span>
                  </div>
                </div>
              </div>
            )}

            {/* --- GRAPH THEORY METRICS SECTION --- */}
            <div className="p-4 bg-slate-950/50 border border-purple-900/40 rounded-none space-y-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-purple-400 font-mono uppercase">
                <SquareEqual size={13} />
                <span>GRAPH NODE METRICS</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-purple-950/10 p-2 border-l border-purple-500 flex flex-col justify-between">
                  <span className="text-[8px] text-slate-400 uppercase tracking-wider font-mono">Node Degree</span>
                  <span className="text-xs font-bold text-white font-mono mt-0.5">
                    {nodeDegree} vertices
                  </span>
                </div>

                <div className="bg-pink-950/10 p-2 border-l border-pink-500 flex flex-col justify-between">
                  <span className="text-[8px] text-slate-400 uppercase tracking-wider font-mono">Cluster Role</span>
                  <span className="text-xs font-bold text-pink-300 font-mono mt-0.5 truncate">
                    {object.type === 'StarSystem' ? 'System Hub' : object.type === 'Planet' ? 'Leaf Orbit' : 'Star Vertex'}
                  </span>
                </div>
              </div>

              {connectedNeighbors.length > 0 ? (
                <div className="space-y-1 mt-1">
                  <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider">Adjacent Connected Vertices ({connectedNeighbors.length})</span>
                  <div className="flex gap-2.5 overflow-x-auto pb-1 max-w-full">
                    {connectedNeighbors.map(neighbor => {
                      const fullNeighborObj = ALL_ASTRO_OBJECTS.find(o => o.id === neighbor.id);
                      if (!fullNeighborObj) return null;
                      return (
                        <button
                          key={`neighbor-${neighbor.id}`}
                          onClick={() => onZoomTo(fullNeighborObj)}
                          className="flex-shrink-0 p-1.5 bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 rounded-none text-left transition-colors cursor-pointer w-[105px]"
                        >
                          <div className="text-[9px] font-bold text-slate-200 truncate">{fullNeighborObj.name}</div>
                          <div className="text-[8px] font-mono text-cyan-400 mt-0.5">d ≈ {neighbor.weight}</div>
                          <span className="text-[7px] font-mono uppercase px-1 py-0.5 mt-1 block text-center bg-white/5 rounded-none text-slate-500 truncate leading-none">
                            {neighbor.type}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-[9px] font-mono text-slate-600">This vertex is isolated from other cluster networks.</p>
              )}
            </div>

            {/* Description Card */}
            <div className="p-4 bg-cyan-900/10 border border-cyan-900/30 rounded-none space-y-1.5">
              <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-cyan-400 uppercase">
                <Info size={12} />
                <span>FIELD MEMORANDUM</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {object.description}
              </p>
            </div>

            {/* Fun Fact Card */}
            <div className="p-4 bg-cyan-900/5 border border-blue-900/20 rounded-none space-y-1.5">
              <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-cyan-400 uppercase">
                <Lightbulb size={12} />
                <span>FUN FACT</span>
              </div>
              <p className="text-cyan-100 text-[11px] italic leading-relaxed">
                "{object.funFact}"
              </p>
            </div>

          </div>

          {/* Action Footer */}
          <div className="p-4 bg-black border-t border-blue-900/30 flex flex-col gap-2 p-4 select-none">
            <button
              id="zoom-to-object-btn"
              onClick={() => onZoomTo(object)}
              className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black text-xs font-bold uppercase tracking-[0.2em] rounded transition-all cursor-pointer shadow-lg shadow-cyan-950/50"
            >
              Initiate Travel Mode
            </button>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                id="set-point-a-btn"
                onClick={() => onSetMathPoint(object, 'A')}
                className={`py-2 px-1 rounded-sm text-[10px] uppercase font-mono border transition-all text-center cursor-pointer ${
                  isSelectedForMathA 
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-200 font-bold' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                }`}
              >
                {isSelectedForMathA ? '✓ Selected A' : 'Set Math Point A'}
              </button>
              <button
                id="set-point-b-btn"
                onClick={() => onSetMathPoint(object, 'B')}
                className={`py-2 px-1 rounded-sm text-[10px] uppercase font-mono border transition-all text-center cursor-pointer ${
                  isSelectedForMathB 
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-200 font-bold' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                }`}
              >
                {isSelectedForMathB ? '✓ Selected B' : 'Set Math Point B'}
              </button>
            </div>
          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}

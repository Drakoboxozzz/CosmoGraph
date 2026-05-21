import React, { useMemo } from 'react';
import { AstronomicalObject } from '../types';
import { GraphEdge, DijkstraResult } from '../graphUtils';

interface MiniGraphProps {
  objects: AstronomicalObject[];
  selectedObject: AstronomicalObject | null;
  onSelectObject: (obj: AstronomicalObject) => void;
  cameraX: number;
  cameraY: number;
  zoom: number;
  viewportWidth: number;
  viewportHeight: number;
  currentCoords: Record<string | number, { x: number; y: number }>;
  edges: GraphEdge[];
  shortestPath: DijkstraResult | null;
}

export default function MiniGraph({
  objects,
  selectedObject,
  onSelectObject,
  cameraX,
  cameraY,
  zoom,
  viewportWidth,
  viewportHeight,
  currentCoords,
  edges,
  shortestPath
}: MiniGraphProps) {
  const size = 160; // 160px size
  const padding = 10;
  
  // Coordinate range represented by the graph
  const range = 650; // Coordinates from -650 to 650 fit on the mini-graph

  // Translate galactic coordinates to mini-graph SVG pixels (0 to size)
  const toMiniX = (gx: number) => {
    const ratio = (gx + range) / (range * 2);
    return padding + ratio * (size - padding * 2);
  };

  const toMiniY = (gy: number) => {
    // Invert Y direction since SVG increases downward but math graphs increase upward
    const ratio = (gy + range) / (range * 2);
    return padding + (1 - ratio) * (size - padding * 2);
  };

  // Determine current zoom level category descriptor (Levels 1-5)
  const zoomMetrics = useMemo(() => {
    if (zoom <= 0.25) return { level: 1, label: 'Lvl 1: Galaxy Overview' };
    if (zoom <= 0.65) return { level: 2, label: 'Lvl 2: Star Cluster' };
    if (zoom <= 1.5)  return { level: 3, label: 'Lvl 3: Star System' };
    if (zoom <= 3.5)  return { level: 4, label: 'Lvl 4: Planetary View' };
    return { level: 5, label: 'Lvl 5: Inspection Mode' };
  }, [zoom]);

  // Compute camera visible bounds to draw a bounding rectangle in the mini-graph
  const cameraBounds = useMemo(() => {
    const rx = viewportWidth / (2 * zoom);
    const ry = viewportHeight / (2 * zoom);

    const xMin = cameraX - rx;
    const xMax = cameraX + rx;
    const yMin = cameraY - ry;
    const yMax = cameraY + ry;

    return {
      x1: toMiniX(xMin),
      y1: toMiniY(yMax), // Top is max Y in math
      x2: toMiniX(xMax),
      y2: toMiniY(yMin)  // Bottom is min Y in math
    };
  }, [cameraX, cameraY, zoom, viewportWidth, viewportHeight]);

  // Filter objects for showing in the mini-graph (major actors)
  const filteredObjects = useMemo(() => {
    return objects.filter(o => {
      // Show all star systems and famous stars, omit minor background stars to avoid clutter
      return o.type === 'StarSystem' || o.id.toString().startsWith('star_');
    });
  }, [objects]);

  return (
    <div id="persistent-minigraph" className="relative p-3 border border-slate-700/50 bg-slate-900/70 backdrop-blur-md shadow-2xl flex flex-col gap-2 pointer-events-auto select-none overflow-hidden max-w-[190px]">
      <div className="flex justify-between items-center border-b border-blue-900/30 pb-1.5 gap-2">
        <span className="text-[9px] font-bold text-slate-400 tracking-wider">SYSTEM SCOPE</span>
        <span className="text-[9px] font-mono text-cyan-400 font-semibold uppercase">
          Z-LVL: 0{zoomMetrics.level}
        </span>
      </div>

      <div className="relative mx-auto border border-slate-700/50 bg-[#05070A]/80 overflow-hidden" style={{ width: size, height: size }}>
        {/* Micro coordinate grid background pattern */}
        <div className="absolute inset-0 grid-sub opacity-20 pointer-events-none" />
        
        <svg width={size} height={size} className="overflow-visible relative z-10">
          {/* Main Coordinate Grid Lines */}
          <line
            x1={toMiniX(-range)}
            y1={toMiniY(0)}
            x2={toMiniX(range)}
            y2={toMiniY(0)}
            stroke="rgba(34, 211, 238, 0.25)"
            strokeWidth={1}
            strokeDasharray="2,2"
          />
          <line
            x1={toMiniX(0)}
            y1={toMiniY(-range)}
            x2={toMiniX(0)}
            y2={toMiniY(range)}
            stroke="rgba(34, 211, 238, 0.25)"
            strokeWidth={1}
            strokeDasharray="2,2"
          />

          {/* Grid Axes labels */}
          <text x={size - 14} y={size / 2 - 3} className="text-[8px] font-mono fill-white/40 leading-none">+X</text>
          <text x={4} y={size / 2 - 3} className="text-[8px] font-mono fill-white/40 leading-none">-X</text>
          <text x={size / 2 + 4} y={10} className="text-[8px] font-mono fill-white/40 leading-none">+Y</text>
          <text x={size / 2 + 4} y={size - 4} className="text-[8px] font-mono fill-white/40 leading-none">-Y</text>

          {/* Faint Graph Edges G=(V,E) on Mini Graph */}
          {edges.map(edge => {
            const src = currentCoords[edge.sourceId] || { x: 0, y: 0 };
            const tgt = currentCoords[edge.targetId] || { x: 0, y: 0 };

            const isSrcMajor = objects.find(o => o.id === edge.sourceId)?.type === 'StarSystem' || edge.sourceId.toString().startsWith('star_');
            const isTgtMajor = objects.find(o => o.id === edge.targetId)?.type === 'StarSystem' || edge.targetId.toString().startsWith('star_');
            const isPath = shortestPath?.edges.some(e => e.id === edge.id);

            if (!isPath && (!isSrcMajor || !isTgtMajor)) return null;

            return (
              <line
                key={`mini_edge_${edge.id}`}
                x1={toMiniX(src.x)}
                y1={toMiniY(src.y)}
                x2={toMiniX(tgt.x)}
                y2={toMiniY(tgt.y)}
                stroke={isPath ? '#ec4899' : 'rgba(255, 255, 255, 0.12)'}
                strokeWidth={isPath ? 1.5 : 0.5}
                strokeDasharray={edge.type === 'proximity' ? '1,1' : undefined}
                opacity={isPath ? 1.0 : 0.5}
              />
            );
          })}

          {/* Subtly plot stellar systems and famous stars */}
          {filteredObjects.map(obj => {
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const cx = toMiniX(coords.x);
            const cy = toMiniY(coords.y);
            
            const isSelected = selectedObject?.id === obj.id;
            const sizeRadius = obj.type === 'StarSystem' ? 3 : 2;

            return (
              <g key={obj.id}>
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={sizeRadius + 4}
                    className="stroke-cyan-400 fill-cyan-400/20 animate-pulse"
                    strokeWidth={1}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={sizeRadius}
                  fill={isSelected ? '#22d3ee' : obj.type === 'StarSystem' ? '#3b82f6' : '#cbd5e1'}
                  opacity={isSelected ? 100 : 0.65}
                  className="cursor-pointer transition-colors duration-150 hover:fill-cyan-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectObject(obj);
                  }}
                />
              </g>
            );
          })}

          {/* Current Camera Viewport Boundaries (Viewport Finder Box) */}
          <rect
            x={Math.max(0, Math.min(cameraBounds.x1, cameraBounds.x2))}
            y={Math.max(0, Math.min(cameraBounds.y1, cameraBounds.y2))}
            width={Math.min(size, Math.abs(cameraBounds.x2 - cameraBounds.x1))}
            height={Math.min(size, Math.abs(cameraBounds.y2 - cameraBounds.y1))}
            className="fill-cyan-500/5 stroke-cyan-400/50"
            strokeWidth={1}
          />
        </svg>

        {/* Center tracker marker */}
        <div className="absolute top-1/2 left-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_4px_#22d3ee] pointer-events-none" />
      </div>

      <div className="flex flex-col gap-0.5 leading-tight">
        <span className="text-[10px] font-mono font-bold text-slate-300 tracking-tight">{zoomMetrics.label}</span>
        <span className="text-[8px] font-mono text-slate-500 select-none">
          SEC: [X: {cameraX.toFixed(1)} // Y: {cameraY.toFixed(1)}]
        </span>
      </div>
    </div>
  );
}

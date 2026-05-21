import React, { useRef, useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Star, Compass, Info, ArrowUpRight } from 'lucide-react';
import { AstronomicalObject, SystemSettings } from '../types';
import { GraphEdge, DijkstraResult, NetworkMetrics } from '../graphUtils';

// Star color based on temperature:
// Below 3500K: Red
// 3500–5000K: Orange
// 5000–6000K: Yellow
// 6000–7500K: White-yellow
// 7500–10000K: White-blue
// Above 10000K: Blue
// Fallback rule: Display White star if temp missing
const getStarColorHex = (temp?: number | null) => {
  if (temp == null || isNaN(temp)) return '#ffffff'; // Fallback white
  if (temp < 3500) return '#ef4444'; // Red
  if (temp <= 5000) return '#f97316'; // Orange
  if (temp <= 6000) return '#fbbf24'; // Yellow
  if (temp <= 7500) return '#fef9c3'; // White-yellow
  if (temp <= 10000) return '#bae6fd'; // White-blue
  return '#3b82f6'; // Blue
};

// Planet color helper based on type
const getPlanetColorHex = (obj: AstronomicalObject) => {
  const type = (obj.planetType || '').toLowerCase();
  const name = (obj.name || '').toLowerCase();

  // Rocky planets: Brown, Gray, Red
  if (type.includes('terrestrial') || type.includes('rocky') || type.includes('dwarf')) {
    if (name.includes('mars') || name.includes('red')) return '#b91c1c'; // Red
    if (name.includes('mercury') || name.includes('gray')) return '#6b7280'; // Gray
    return '#854d0e'; // Fallback Brown
  }

  // Gas giants: Orange, Blue, Yellow
  if (type.includes('gas giant') || type.includes('gas')) {
    if (name.includes('saturn') || name.includes('yellow')) return '#ca8a04'; // Yellow-Orange
    if (name.includes('neptune') || name.includes('blue')) return '#1d4ed8'; // Blue
    return '#ea580c'; // Fallback Orange
  }

  // Ice planets: White-blue
  if (type.includes('ice') || type.includes('ice giant')) {
    return '#38bdf8'; // Soft light blue / white-blue
  }

  return obj.color?.startsWith('#') ? obj.color : '#475569';
};

// Clamped Star size:
// Small stars: Radius = 8–12 px
// Medium stars: Radius = 14–18 px
// Large stars: Radius = 20–28 px
const getStarVisualRadius = (baseRadius: number, zoom: number): number => {
  if (baseRadius < 10) {
    return Math.max(8, Math.min(12, 10 * zoom));
  } else if (baseRadius >= 20) {
    return Math.max(20, Math.min(28, 24 * zoom));
  } else {
    return Math.max(14, Math.min(18, 16 * zoom));
  }
};

// Clamped Planet size:
// Small: 6–8 px
// Medium: 10–14 px
// Large: 16–20 px
const getPlanetVisualRadius = (baseRadius: number, zoom: number): number => {
  if (baseRadius < 3) {
    return Math.max(6, Math.min(8, 7 * zoom));
  } else if (baseRadius > 6) {
    return Math.max(16, Math.min(20, 18 * zoom));
  } else {
    return Math.max(10, Math.min(14, 12 * zoom));
  }
};

interface SpaceViewProps {
  objects: AstronomicalObject[];
  selectedObject: AstronomicalObject | null;
  onSelectObject: (obj: AstronomicalObject) => void;
  cameraX: number;
  cameraY: number;
  zoom: number;
  setCameraX: (x: number) => void;
  setCameraY: (y: number) => void;
  setZoom: (z: number) => void;
  setViewportWidth: (w: number) => void;
  setViewportHeight: (h: number) => void;
  currentCoords: Record<string | number, { x: number; y: number }>;
  settings: SystemSettings;
  mathModeEnabled: boolean;
  mathPointA: AstronomicalObject | null;
  mathPointB: AstronomicalObject | null;
  onSetMathPoint: (obj: AstronomicalObject, type: 'A' | 'B') => void;
  edges: GraphEdge[];
  shortestPath: DijkstraResult | null;
  networkMetrics: NetworkMetrics;
  traversalPath: (string | number)[];
  traversalCurrentIndex: number;
}

export default function SpaceView({
  objects,
  selectedObject,
  onSelectObject,
  cameraX,
  cameraY,
  zoom,
  setCameraX,
  setCameraY,
  setZoom,
  setViewportWidth,
  setViewportHeight,
  currentCoords,
  settings,
  mathModeEnabled,
  mathPointA,
  mathPointB,
  edges,
  shortestPath,
  networkMetrics,
  traversalPath,
  traversalCurrentIndex
}: SpaceViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Local coordinate bounds
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cameraStart, setCameraStart] = useState({ x: 0, y: 0 });
  const [hoveredObject, setHoveredObject] = useState<AstronomicalObject | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Handle Resize Observer
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
        setViewportWidth(width);
        setViewportHeight(height);
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [setViewportWidth, setViewportHeight]);

  const { width, height } = dimensions;

  // Screen to Math coordinates
  const toMathX = (screenX: number) => {
    return cameraX + (screenX - width / 2) / zoom;
  };

  const toMathY = (screenY: number) => {
    return cameraY - (screenY - height / 2) / zoom;
  };

  // Math to Screen coordinates
  const toScreenX = (mathX: number) => {
    return width / 2 + (mathX - cameraX) * zoom;
  };

  const toScreenY = (mathY: number) => {
    return height / 2 - (mathY - cameraY) * zoom;
  };

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const mathXBefore = toMathX(mouseX);
    const mathYBefore = toMathY(mouseY);

    const zoomStep = 1.15;
    let newZoom = e.deltaY < 0 ? zoom * zoomStep : zoom / zoomStep;
    newZoom = Math.max(0.08, Math.min(15, newZoom));

    const newCamX = mathXBefore - (mouseX - width / 2) / newZoom;
    const newCamY = mathYBefore + (mouseY - height / 2) / newZoom;

    setZoom(newZoom);
    setCameraX(newCamX);
    setCameraY(newCamY);
  };

  // Click & drag pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setCameraStart({ x: cameraX, y: cameraY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setCameraX(cameraStart.x - dx / zoom);
      setCameraY(cameraStart.y + dy / zoom);
    }

    if (hoveredObject) {
      setTooltipPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Double click and target
  const handleDoubleClick = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const mathX = toMathX(clickX);
    const mathY = toMathY(clickY);

    let found: AstronomicalObject | null = null;
    let minDistance = 20 / zoom;

    validatedObjects.forEach(obj => {
      const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
      const dist = Math.sqrt(Math.pow(coords.x - mathX, 2) + Math.pow(coords.y - mathY, 2));
      if (dist < minDistance) {
        found = obj;
        minDistance = dist;
      }
    });

    if (found) {
      zoomToTarget(found);
    } else {
      setCameraX(mathX);
      setCameraY(mathY);
      setZoom(Math.min(10, zoom * 2));
    }
  };

  const zoomToTarget = (obj: AstronomicalObject) => {
    onSelectObject(obj);

    let targetZoom = 1.0;
    if (obj.type === 'StarSystem') targetZoom = 1.1;
    else if (obj.type === 'Planet') targetZoom = 3.8;
    else {
      targetZoom = obj.id.toString().startsWith('bg_star') ? 2.5 : 1.8;
    }

    const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
    triggerCameraGlide(coords.x, coords.y, targetZoom);
  };

  const animationRef = useRef<number | null>(null);
  const triggerCameraGlide = (tx: number, ty: number, tZoom: number) => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const duration = 24;
    let frame = 0;

    const startX = cameraX;
    const startY = cameraY;
    const startZoom = zoom;

    const animate = () => {
      frame++;
      const progress = frame / duration;
      const ease = 1 - Math.pow(1 - progress, 3);

      const currX = startX + (tx - startX) * ease;
      const currY = startY + (ty - startY) * ease;
      const currZoom = startZoom + (tZoom - startZoom) * ease;

      setCameraX(currX);
      setCameraY(currY);
      setZoom(currZoom);

      if (frame < duration) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  // Grid configuration
  const dynamicGridSpacing = useMemo(() => {
    if (zoom <= 0.2) return 200;
    if (zoom <= 0.65) return 100;
    if (zoom <= 2) return 50;
    return 10;
  }, [zoom]);

  const gridLines = useMemo(() => {
    const spacing = dynamicGridSpacing;
    const leftBound = toMathX(0);
    const rightBound = toMathX(width);
    const bottomBound = toMathY(height);
    const topBound = toMathY(0);

    const xLines: number[] = [];
    const yLines: number[] = [];

    const startX = Math.floor(leftBound / spacing) * spacing;
    const endX = Math.ceil(rightBound / spacing) * spacing;
    for (let x = startX; x <= endX; x += spacing) {
      xLines.push(x);
    }

    const startY = Math.floor(bottomBound / spacing) * spacing;
    const endY = Math.ceil(topBound / spacing) * spacing;
    for (let y = startY; y <= endY; y += spacing) {
      yLines.push(y);
    }

    return { xLines, yLines };
  }, [zoom, width, height, cameraX, cameraY, dynamicGridSpacing]);

  // Parallax backdrop
  const parallaxLayers = useMemo(() => {
    const p1: { x: number; y: number; s: number; o: number }[] = [];
    for (let i = 0; i < 150; i++) {
      const seed = i * 1421.13;
      const x = (Math.sin(seed) * 3000) % 2000;
      const y = (Math.cos(seed) * 2351.4) % 1500;
      p1.push({ x, y, s: 0.5 + (Math.abs(seed) % 1), o: 0.15 + (Math.abs(seed) % 0.45) });
    }

    const p2: { x: number; y: number; s: number; o: number; color: string }[] = [];
    const colorChoices = ['#38bdf8', '#c084fc', '#fb7171', '#fbbf24'];
    for (let i = 0; i < 40; i++) {
      const seed = i * 9562.7;
      const x = (Math.sin(seed) * 3500) % 2000;
      const y = (Math.cos(seed) * 1152.12) % 1500;
      p2.push({
        x,
        y,
        s: 1.5 + (Math.abs(seed) % 2),
        o: 0.08 + (Math.abs(seed) % 0.15),
        color: colorChoices[i % colorChoices.length]
      });
    }

    return { p1, p2 };
  }, []);

  // --- DATA SAFETY & VALIDATION LAYER ---
  // Check position, radius, and type. Fallback to default safe representation.
  const { validatedObjects, failedRenders, missingCoords, missingProperties } = useMemo(() => {
    let failedCount = 0;
    let missingC = 0;
    let missingP = 0;

    const validated = objects.map(obj => {
      let isObjectInvalid = false;
      let posInvalid = false;
      let propInvalid = false;

      // 1. Position safety check
      let x = obj.xCoordinate;
      let y = obj.yCoordinate;
      if (x == null || y == null || isNaN(x) || isNaN(y)) {
        posInvalid = true;
        isObjectInvalid = true;
        x = 0;
        y = 0;
      }

      // 2. Size safety check
      let r = obj.radius;
      if (r == null || r <= 0 || isNaN(r)) {
        propInvalid = true;
        isObjectInvalid = true;
        r = 10;
      }

      // 3. Type safety check
      let type = obj.type;
      if (!type) {
        propInvalid = true;
        isObjectInvalid = true;
        type = 'Star';
      }

      const checkedObj: AstronomicalObject = {
        ...obj,
        xCoordinate: x,
        yCoordinate: y,
        radius: r,
        type: type,
        name: obj.name || 'Unknown Star',
        color: obj.color || 'white'
      };

      if (isObjectInvalid) {
        failedCount++;
        if (posInvalid) missingC++;
        if (propInvalid) missingP++;
      }

      return checkedObj;
    });

    return {
      validatedObjects: validated,
      failedRenders: failedCount,
      missingCoords: missingC,
      missingProperties: missingP
    };
  }, [objects]);

  // Progressive zooming visibility logic
  const renderedObjectsSet = useMemo(() => {
    return new Set(
      validatedObjects.filter(obj => {
        if (obj.type === 'StarSystem') return true;

        const isSelected = selectedObject?.id === obj.id || (obj.type === 'Planet' && selectedObject?.id === obj.orbitInfo?.centerId);
        const isHovered = hoveredObject?.id === obj.id;

        if (isSelected || isHovered) return true;

        if (obj.type === 'Planet') {
          return zoom >= 1.0;
        }

        if (obj.id.toString().startsWith('bg_star_')) {
          return zoom >= 0.45;
        }

        return zoom >= 0.18;
      }).map(o => o.id)
    );
  }, [validatedObjects, zoom, selectedObject, hoveredObject]);

  // Render stats counters
  const starsRenderedCount = useMemo(() => {
    return validatedObjects.filter(obj => obj.type === 'Star' && renderedObjectsSet.has(obj.id)).length;
  }, [validatedObjects, renderedObjectsSet]);

  const planetsRenderedCount = useMemo(() => {
    return validatedObjects.filter(obj => obj.type === 'Planet' && renderedObjectsSet.has(obj.id)).length;
  }, [validatedObjects, renderedObjectsSet]);

  const calculatedMathDistance = useMemo(() => {
    if (!mathPointA || !mathPointB) return null;
    const posA = currentCoords[mathPointA.id] || { x: mathPointA.xCoordinate, y: mathPointA.yCoordinate };
    const posB = currentCoords[mathPointB.id] || { x: mathPointB.xCoordinate, y: mathPointB.yCoordinate };

    const dx = posB.x - posA.x;
    const dy = posB.y - posA.y;
    const distanceVal = Math.sqrt(dx * dx + dy * dy);

    return {
      posA,
      posB,
      dx,
      dy,
      distanceVal,
      midX: (posA.x + posB.x) / 2,
      midY: (posA.y + posB.y) / 2
    };
  }, [mathPointA, mathPointB, currentCoords]);

  return (
    <div
      ref={containerRef}
      id="spaceview-viewport-container"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      className="relative w-full h-full bg-[#020406] overflow-hidden select-none cursor-grab active:cursor-grabbing"
    >
      {/* Background static grid lines style overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:40px_40px]" />

      <svg width={width} height={height} className="absolute inset-0">
        
        {/* --- LAYER 1: Background stars --- */}
        <g id="layer-1-background-stars" className="pointer-events-none" opacity={0.65}>
          {parallaxLayers.p1.map((star, i) => (
            <circle
              key={`bg_star_layer1_${i}`}
              cx={toScreenX(star.x)}
              cy={toScreenY(star.y)}
              r={star.s * 1.1}
              fill="#ffffff"
              opacity={star.o * 0.4}
            />
          ))}
          {parallaxLayers.p2.map((spot, i) => (
            <circle
              key={`bg_nebula_spot_${i}`}
              cx={toScreenX(spot.x)}
              cy={toScreenY(spot.y)}
              r={spot.s * 1.6}
              fill={spot.color}
              opacity={spot.o * 0.25}
            />
          ))}
        </g>

        {/* --- LAYER 2: Orbit routes (Concentric reference paths) --- */}
        <g id="layer-2-orbit-routes" className="pointer-events-none">
          {/* Plane Grid Lines coordinates (underlying coordinates axes) */}
          {settings.showGrid && (
            <g opacity={settings.gridOpacity} className="transition-opacity duration-200">
              {gridLines.xLines.map((x) => {
                const sx = toScreenX(x);
                const isAxes = x === 0;
                return (
                  <line
                    key={`v_grid_line_${x}`}
                    x1={sx}
                    y1={0}
                    x2={sx}
                    y2={height}
                    stroke={isAxes ? 'rgba(34, 211, 238, 0.45)' : 'rgba(255, 255, 255, 0.05)'}
                    strokeWidth={isAxes ? 1.5 : 0.8}
                  />
                );
              })}

              {gridLines.yLines.map((y) => {
                const sy = toScreenY(y);
                const isAxes = y === 0;
                return (
                  <line
                    key={`h_grid_line_${y}`}
                    x1={0}
                    y1={sy}
                    x2={width}
                    y2={sy}
                    stroke={isAxes ? 'rgba(34, 211, 238, 0.45)' : 'rgba(255, 255, 255, 0.05)'}
                    strokeWidth={isAxes ? 1.5 : 0.8}
                  />
                );
              })}

              <circle
                cx={toScreenX(0)}
                cy={toScreenY(0)}
                r={3}
                className="fill-cyan-400 stroke-cyan-600/50"
                strokeWidth={1}
              />
            </g>
          )}

          {/* Plant concentric orbit ellipses. Never allow them to disappear! */}
          {validatedObjects.filter(o => o.type === 'Planet' && o.orbitInfo).map(planet => {
            const orbit = planet.orbitInfo!;
            const parent = validatedObjects.find(o => o.id === orbit.centerId);
            if (!parent) return null;

            const parentCoord = currentCoords[parent.id] || { x: parent.xCoordinate, y: parent.yCoordinate };
            const screenParentX = toScreenX(parentCoord.x);
            const screenParentY = toScreenY(parentCoord.y);
            const orbitRadius = orbit.semiMajorAxis * zoom;

            const isSelectedPlanet = selectedObject?.id === planet.id;

            return (
              <circle
                key={`orbit_route_${planet.id}`}
                cx={screenParentX}
                cy={screenParentY}
                r={orbitRadius}
                className="fill-transparent"
                stroke={isSelectedPlanet ? '#22d3ee' : 'rgba(148, 163, 184, 0.18)'}
                strokeWidth={isSelectedPlanet ? 2.0 : 0.75}
                strokeDasharray={isSelectedPlanet ? undefined : "3,3"}
                opacity={isSelectedPlanet ? 0.9 : 0.4}
              />
            );
          })}

          {/* Influence Zones */}
          {validatedObjects.filter(o => o.type === 'StarSystem').map(sys => {
            const sx = toScreenX(sys.xCoordinate);
            const sy = toScreenY(sys.yCoordinate);
            const radiusSize = sys.radius * zoom;

            return (
              <circle
                key={`system_influence_zone_${sys.id}`}
                cx={sx}
                cy={sy}
                r={radiusSize}
                className="fill-transparent stroke-blue-500/10"
                strokeWidth={1}
                strokeDasharray="5,5"
              />
            );
          })}
        </g>

        {/* --- LAYER 3: Connection edges (graph theory network) --- */}
        <g id="layer-3-connection-edges">
          {settings.showEdges && edges.filter(edge => renderedObjectsSet.has(edge.sourceId) && renderedObjectsSet.has(edge.targetId)).map(edge => {
            const sourceCoords = currentCoords[edge.sourceId] || { x: 0, y: 0 };
            const targetCoords = currentCoords[edge.targetId] || { x: 0, y: 0 };

            const sx = toScreenX(sourceCoords.x);
            const sy = toScreenY(sourceCoords.y);
            const tx = toScreenX(targetCoords.x);
            const ty = toScreenY(targetCoords.y);

            const isHighlighted = shortestPath?.edges.some(e => e.id === edge.id);

            let strokeColor = 'rgba(74, 222, 128, 0.25)'; 
            if (edge.type === 'backbone') strokeColor = 'rgba(14, 165, 233, 0.45)'; 
            if (edge.type === 'proximity') strokeColor = 'rgba(168, 85, 247, 0.3)'; 
            if (edge.type === 'cluster') strokeColor = 'rgba(244, 114, 182, 0.15)'; 

            if (isHighlighted) {
              strokeColor = '#f43f5e'; 
            }

            const isSourceVisited = traversalPath.indexOf(edge.sourceId) > -1 && traversalPath.indexOf(edge.sourceId) <= traversalCurrentIndex;
            const isTargetVisited = traversalPath.indexOf(edge.targetId) > -1 && traversalPath.indexOf(edge.targetId) <= traversalCurrentIndex;
            const isTraversalEdgeActive = isSourceVisited && isTargetVisited;

            if (traversalPath.length > 0 && isTraversalEdgeActive) {
              strokeColor = '#eab308'; 
            }

            return (
              <g key={`edge_line_${edge.id}`}>
                <line
                  x1={sx}
                  y1={sy}
                  x2={tx}
                  y2={ty}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 2.5 : isTraversalEdgeActive ? 2.0 : 1.0}
                  strokeDasharray={edge.type === 'proximity' ? '3,3' : undefined}
                  opacity={traversalPath.length > 0 && !isTraversalEdgeActive ? 0.2 : 1.0}
                />
                
                {/* Weight Label Center backdrop */}
                <g transform={`translate(${(sx + tx) / 2}, ${(sy + ty) / 2})`} className="pointer-events-none">
                  <rect
                    x={-18}
                    y={-5.5}
                    width={36}
                    height={11}
                    rx={2}
                    fill="rgba(5, 7, 10, 0.95)"
                    stroke={isHighlighted ? '#f43f5e' : isTraversalEdgeActive ? '#eab308' : 'rgba(148, 163, 184, 0.15)'}
                    strokeWidth={0.5}
                  />
                  <text
                    className={`text-[7px] font-mono font-bold pointer-events-none select-none ${
                      isHighlighted ? 'fill-rose-400' : isTraversalEdgeActive ? 'fill-yellow-400' : 'fill-slate-400'
                    }`}
                    textAnchor="middle"
                    y={2.5}
                  >
                    {edge.weight.toFixed(1)}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* --- LAYER 4: Stars --- */}
        <g id="layer-4-stars">
          {validatedObjects.filter(o => o.type === 'Star' && renderedObjectsSet.has(o.id)).map(obj => {
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const sx = toScreenX(coords.x);
            const sy = toScreenY(coords.y);

            const isSelected = selectedObject?.id === obj.id;
            const drawRadius = getStarVisualRadius(obj.radius, zoom);
            const colorHex = getStarColorHex(obj.temperature);

            const traversalIdx = traversalPath.indexOf(obj.id);
            const isVisited = traversalPath.length > 0 && traversalIdx > -1 && traversalIdx <= traversalCurrentIndex;
            const isActive = traversalPath.length > 0 && traversalPath[traversalCurrentIndex] === obj.id;

            let nodeOpacity = 1.0;
            if (traversalPath.length > 0) {
              nodeOpacity = isVisited || isActive ? 1.0 : 0.25;
            }

            return (
              <g
                key={`star_${obj.id}`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectObject(obj);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  zoomToTarget(obj);
                }}
                onMouseEnter={() => setHoveredObject(obj)}
                onMouseLeave={() => setHoveredObject(null)}
                opacity={nodeOpacity}
              >
                {/* Click target hitbox */}
                <circle cx={sx} cy={sy} r={Math.max(drawRadius + 14, 20)} fill="transparent" />

                {/* Outer Glow Ring Layers (low opacity - maximum 2 layers only) */}
                <circle
                  cx={sx}
                  cy={sy}
                  r={drawRadius * 1.5}
                  fill="none"
                  stroke={colorHex}
                  strokeWidth={2.0}
                  opacity={0.15}
                />
                <circle
                  cx={sx}
                  cy={sy}
                  r={drawRadius * 2.2}
                  fill="none"
                  stroke={colorHex}
                  strokeWidth={1.5}
                  opacity={0.07}
                />

                {/* Base Core Circle */}
                <circle
                  cx={sx}
                  cy={sy}
                  r={drawRadius}
                  fill={colorHex}
                  stroke={isSelected ? '#22d3ee' : '#334155'}
                  strokeWidth={isSelected ? 1.5 : 0.5}
                />
              </g>
            );
          })}
        </g>

        {/* --- LAYER 5: Planets --- */}
        <g id="layer-5-planets">
          {validatedObjects.filter(o => o.type === 'Planet' && renderedObjectsSet.has(o.id)).map(obj => {
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const sx = toScreenX(coords.x);
            const sy = toScreenY(coords.y);

            const isSelected = selectedObject?.id === obj.id;
            const drawRadius = getPlanetVisualRadius(obj.radius, zoom);
            const planetColor = getPlanetColorHex(obj);

            const traversalIdx = traversalPath.indexOf(obj.id);
            const isVisited = traversalPath.length > 0 && traversalIdx > -1 && traversalIdx <= traversalCurrentIndex;
            const isActive = traversalPath.length > 0 && traversalPath[traversalCurrentIndex] === obj.id;

            let nodeOpacity = 1.0;
            if (traversalPath.length > 0) {
              nodeOpacity = isVisited || isActive ? 1.0 : 0.25;
            }

            const hasRing = (obj as any).hasRing === true || (obj as any).hasRings === true || obj.name.toLowerCase().includes('saturn');

            return (
              <g
                key={`planet_${obj.id}`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectObject(obj);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  zoomToTarget(obj);
                }}
                onMouseEnter={() => setHoveredObject(obj)}
                onMouseLeave={() => setHoveredObject(null)}
                opacity={nodeOpacity}
              >
                {/* Click target hitbox */}
                <circle cx={sx} cy={sy} r={Math.max(drawRadius + 14, 20)} fill="transparent" />

                {/* Solid Core Circle (No glow, visible outline, smaller than stars) */}
                <circle
                  cx={sx}
                  cy={sy}
                  r={drawRadius}
                  fill={planetColor}
                  stroke={isSelected ? '#22d3ee' : '#ffffff'}
                  strokeWidth={isSelected ? 1.5 : 0.75}
                />

                {/* Flattened Rings if specified on object */}
                {hasRing && (
                  <ellipse
                    cx={sx}
                    cy={sy}
                    rx={drawRadius * 1.8}
                    ry={drawRadius * 0.4}
                    fill="none"
                    stroke={planetColor}
                    strokeWidth={1.5}
                    transform={`rotate(-15, ${sx}, ${sy})`}
                    opacity={0.8}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* --- LAYER 6: Labels (Always rendered on top of Stars, Planets, and Edges) --- */}
        <g id="layer-6-labels" className="pointer-events-none select-none font-mono">
          
          {/* Plane axes labels */}
          {settings.showGrid && (
            <g opacity={settings.gridOpacity}>
              {gridLines.xLines.map((x) => {
                const sx = toScreenX(x);
                if (x === 0) return null;
                return (
                  <text
                    key={`v_label_ax_${x}`}
                    x={sx + 4}
                    y={toScreenY(0) + 12}
                    className="text-[8px] font-mono fill-slate-500 font-bold opacity-60"
                  >
                    {x}
                  </text>
                );
              })}

              {gridLines.yLines.map((y) => {
                const sy = toScreenY(y);
                if (y === 0) return null;
                return (
                  <text
                    key={`h_label_ax_${y}`}
                    x={toScreenX(0) + 6}
                    y={sy - 4}
                    className="text-[8px] font-mono fill-slate-500 font-bold opacity-60"
                  >
                    {y}
                  </text>
                );
              })}
            </g>
          )}

          {/* Core Labels for Nodes */}
          {validatedObjects.filter(o => o.type !== 'StarSystem' && renderedObjectsSet.has(o.id)).map(obj => {
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const sx = toScreenX(coords.x);
            const sy = toScreenY(coords.y);

            const isSelected = selectedObject?.id === obj.id;
            const drawRadius = obj.type === 'Star' ? getStarVisualRadius(obj.radius, zoom) : getPlanetVisualRadius(obj.radius, zoom);

            const traversalIdx = traversalPath.indexOf(obj.id);
            const isVisited = traversalPath.length > 0 && traversalIdx > -1 && traversalIdx <= traversalCurrentIndex;
            const isActive = traversalPath.length > 0 && traversalPath[traversalCurrentIndex] === obj.id;

            return (
              <g key={`hud_plate_${obj.id}`} transform={`translate(${sx}, ${sy})`}>
                <g transform={`translate(0, ${drawRadius + 14})`}>
                  {/* Backdrop background card */}
                  <rect
                    x={-55}
                    y={-9}
                    width={110}
                    height={32}
                    rx={3}
                    fill="rgba(5, 7, 10, 0.95)"
                    stroke={isSelected ? '#22d3ee' : isActive ? '#fbbf24' : isVisited ? '#10b981' : 'rgba(148, 163, 184, 0.15)'}
                    strokeWidth={1}
                  />
                  {/* Name value */}
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    className={`text-[8px] font-bold ${
                      isSelected ? 'fill-cyan-300' : isActive ? 'fill-yellow-400' : isVisited ? 'fill-emerald-400' : 'fill-white'
                    }`}
                  >
                    {obj.name} (v_{obj.id.toString().substring(0, 5)})
                  </text>
                  {/* Coordinates label */}
                  <text
                    x={0}
                    y={9}
                    textAnchor="middle"
                    className="text-[7.5px] fill-cyan-400"
                  >
                    X:{coords.x.toFixed(1)} Y:{coords.y.toFixed(1)}
                  </text>
                  {/* Node Degrees */}
                  <text
                    x={0}
                    y={18}
                    textAnchor="middle"
                    className="text-[7px] fill-slate-400"
                  >
                    deg:{networkMetrics.nodeDegrees[obj.id] || 0} | clust:{networkMetrics.clusterIDs[obj.id] || 1}
                  </text>
                </g>
              </g>
            );
          })}

          {/* System Titles */}
          {validatedObjects.filter(o => o.type === 'StarSystem').map(sys => {
            const sx = toScreenX(sys.xCoordinate);
            const sy = toScreenY(sys.yCoordinate);
            const radiusSize = sys.radius * zoom;

            return (
              <text
                key={`text_sys_zone_${sys.id}`}
                x={sx}
                y={sy - radiusSize - 6}
                textAnchor="middle"
                className="text-[8px] tracking-wider fill-blue-500/50 select-none font-bold uppercase"
              >
                {sys.name} Zone (Cluster: {networkMetrics.clusterIDs[sys.id] || 1})
              </text>
            );
          })}

          {/* Origin text label */}
          {settings.showGrid && (
            <text
              x={toScreenX(0) - 24}
              y={toScreenY(0) - 8}
              className="text-[9px] fill-cyan-400 font-bold"
            >
              Origin (0,0)
            </text>
          )}

          {/* Pt A and Pt B Labels */}
          {mathModeEnabled && validatedObjects.map(obj => {
            if (obj.type === 'StarSystem') return null;
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const isA = mathPointA?.id === obj.id;
            const isB = mathPointB?.id === obj.id;

            if (!isA && !isB) return null;

            const sx = toScreenX(coords.x);
            const sy = toScreenY(coords.y);
            const drawRadius = obj.type === 'Star' ? getStarVisualRadius(obj.radius, zoom) : getPlanetVisualRadius(obj.radius, zoom);

            return (
              <g key={`math_tag_${obj.id}`}>
                <rect
                  x={sx - 15}
                  y={sy - Math.max(drawRadius, 12) - 36}
                  width={30}
                  height={15}
                  rx={3}
                  fill={isA ? '#06b6d4' : '#ec4899'}
                  className="opacity-95"
                />
                <text
                  x={sx}
                  y={sy - Math.max(drawRadius, 12) - 26}
                  textAnchor="middle"
                  className="text-[9px] font-mono font-bold fill-white"
                >
                  {isA ? 'Pt A' : 'Pt B'}
                </text>
              </g>
            );
          })}

          {/* Math measurement Euclid tag overlay */}
          {mathModeEnabled && calculatedMathDistance && (
            <g transform={`translate(${toScreenX(calculatedMathDistance.midX) - 55}, ${toScreenY(calculatedMathDistance.midY) - 20})`}>
              <rect
                width={110}
                height={22}
                rx={4}
                fill="rgba(5, 7, 10, 0.95)"
                stroke="#22d3ee"
                strokeWidth={1}
              />
              <text
                x={55}
                y={13.5}
                textAnchor="middle"
                className="text-[8.5px] fill-cyan-300 font-bold"
              >
                Euclid: {calculatedMathDistance.distanceVal.toFixed(2)} units
              </text>
            </g>
          )}
        </g>

        {/* --- LAYER 7: Selection outlines (Feedback rings & Vectors, rendering above nodes & labels) --- */}
        <g id="layer-7-selection-outlines" className="pointer-events-none">
          {/* Euclidean calculation vector line */}
          {mathModeEnabled && calculatedMathDistance && (
            <g>
              <line
                x1={toScreenX(calculatedMathDistance.posA.x)}
                y1={toScreenY(calculatedMathDistance.posA.y)}
                x2={toScreenX(calculatedMathDistance.posB.x)}
                y2={toScreenY(calculatedMathDistance.posB.y)}
                className="stroke-cyan-400"
                strokeWidth={1.5}
                strokeDasharray="4,4"
              />
              <circle
                cx={toScreenX(calculatedMathDistance.posA.x)}
                cy={toScreenY(calculatedMathDistance.posA.y)}
                r={7}
                className="fill-transparent stroke-cyan-400 animate-ping"
                strokeWidth={1}
              />
              <circle
                cx={toScreenX(calculatedMathDistance.posB.x)}
                cy={toScreenY(calculatedMathDistance.posB.y)}
                r={7}
                className="fill-transparent stroke-cyan-400 animate-ping"
                strokeWidth={1}
              />
            </g>
          )}

          {/* Visual selection ring overlay pulse trackers */}
          {validatedObjects.filter(o => o.type !== 'StarSystem' && renderedObjectsSet.has(o.id)).map(obj => {
            const coords = currentCoords[obj.id] || { x: obj.xCoordinate, y: obj.yCoordinate };
            const sx = toScreenX(coords.x);
            const sy = toScreenY(coords.y);

            const isSelected = selectedObject?.id === obj.id;
            const drawRadius = obj.type === 'Star' ? getStarVisualRadius(obj.radius, zoom) : getPlanetVisualRadius(obj.radius, zoom);

            const traversalIdx = traversalPath.indexOf(obj.id);
            const isVisited = traversalPath.length > 0 && traversalIdx > -1 && traversalIdx <= traversalCurrentIndex;
            const isActive = traversalPath.length > 0 && traversalPath[traversalCurrentIndex] === obj.id;

            return (
              <g key={`selection_outline_pulse_${obj.id}`}>
                {isActive && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={drawRadius + 5}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    className="animate-pulse"
                  />
                )}
                {!isActive && isVisited && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={drawRadius + 4}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth={2}
                  />
                )}
                {isSelected && !isActive && !isVisited && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={drawRadius + 6}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth={1.5}
                    strokeDasharray="3,2"
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* --- LAYER 8: Tooltips / Information Panels (HTML floats over SVG) --- */}
      <AnimatePresence>
        {hoveredObject && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="fixed bg-slate-950/95 border border-slate-800 p-2.5 rounded shadow-xl text-left text-xs text-white max-w-[220px] pointer-events-none z-[50]"
            style={{
              left: tooltipPos.x + 15,
              top: tooltipPos.y + 15
            }}
          >
            <div className="flex justify-between items-center gap-2 border-b border-white/5 pb-1">
              <span className="font-bold text-white font-sans">{hoveredObject.name}</span>
              <span className="text-[8px] font-mono text-cyan-400 uppercase bg-cyan-950/35 border border-cyan-800/30 px-1 py-0.2">
                {hoveredObject.type}
              </span>
            </div>

            <div className="mt-1.5 space-y-0.5 font-mono text-[9px] text-slate-300">
              <div className="flex justify-between">
                <span>Coord (X,Y):</span>
                <span className="text-cyan-400 font-bold">
                  ({(currentCoords[hoveredObject.id]?.x || hoveredObject.xCoordinate).toFixed(1)}, {(currentCoords[hoveredObject.id]?.y || hoveredObject.yCoordinate).toFixed(1)})
                </span>
              </div>
              <div className="flex justify-between">
                <span>Degree deg(v):</span>
                <span className="text-yellow-400 font-bold">{networkMetrics.nodeDegrees[hoveredObject.id] || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Centrality:</span>
                <span className="text-purple-400">{networkMetrics.nodeBetweenness[hoveredObject.id] || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Cluster ID:</span>
                <span className="text-pink-400">c_{networkMetrics.clusterIDs[hoveredObject.id] || 1}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compass Controls HUD indicator */}
      <div className="absolute bottom-4 left-4 p-2 bg-slate-950/90 border border-slate-800/60 rounded flex items-center gap-2 text-[10px] text-slate-400 pointer-events-auto shadow-md">
        <Compass size={12} className="text-cyan-400" />
        <span className="text-3xs font-mono leading-none tracking-tight">
          DRAG MOUSE TO PAN • SCROLL TO ZOOM • DOUBLE-CLICK TO HARD-TARGET NODE
        </span>
      </div>

      {/* --- RENDER DEBUG CONTROL HUD PANEL --- */}
      {settings.renderDebug && (
        <div className="absolute top-4 right-4 bg-slate-950/90 border border-cyan-500/30 p-3 rounded font-mono text-3xs text-slate-300 w-52 space-y-1.5 shadow-xl select-text">
          <div className="text-[9px] font-bold text-cyan-400 border-b border-cyan-900/30 pb-1 flex justify-between uppercase">
            <span>Render Debug</span>
            <span className="animate-pulse text-emerald-400">● Live</span>
          </div>
          <div className="flex justify-between">
            <span>Stars Rendered:</span>
            <span className="text-white font-bold">{starsRenderedCount}</span>
          </div>
          <div className="flex justify-between">
            <span>Planets Rendered:</span>
            <span className="text-white font-bold">{planetsRenderedCount}</span>
          </div>
          <div className="flex justify-between">
            <span>Failed Renders:</span>
            <span className={`font-bold ${failedRenders > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {failedRenders}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Missing Coordinates:</span>
            <span className={`font-bold ${missingCoords > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {missingCoords}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Missing Properties:</span>
            <span className={`font-bold ${missingProperties > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {missingProperties}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

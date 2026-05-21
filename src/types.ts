export type CosmicObjectType = 'Star' | 'Planet' | 'StarSystem';

export interface OrbitInfo {
  centerId: string | number; // ID of the parent Star or StarSystem
  semiMajorAxis: number;     // orbital radius in coordinates
  period: number;            // seconds for one orbit
  initialAngle: number;      // initial orbit angle in radians
}

export interface StarSystemInfo {
  planetCount: number;
  centralStarId: string | number;
  systemSize: number;       // scale of coordinates
}

export interface AstronomicalObject {
  id: string | number;
  name: string;
  type: CosmicObjectType;
  xCoordinate: number; // base coordinates (constant for stars/systems; center for planets)
  yCoordinate: number; // base coordinates (constant for stars/systems; center for planets)
  radius: number;      // visual display scale
  mass: string;        // human readable e.g., "1.989 × 10^30 kg"
  temperature: number; // in Kelvin
  distance: string;    // e.g. "8.6 light years"
  description: string;
  funFact: string;
  color: string;       // CSS-friendly color class suffix or hex
  
  // Star specific
  starType?: string;   // e.g. "Main Sequence", "Red Giant", "Supergiant", "Neutron Star"
  brightness?: number; // absolute luminosity ratio to Sun

  // Planet specific
  planetType?: string; // e.g., "Terrestrial", "Gas Giant", "Ice Giant", "Dwarf Planet"
  orbitInfo?: OrbitInfo;

  // Star System specific
  starSystemInfo?: StarSystemInfo;
}

export interface SystemSettings {
  showGrid: boolean;
  gridOpacity: number; // between 0 and 1
  orbitSpeed: number;  // multiplier, e.g. 1
  isPaused: boolean;
  
  // Graph Theory Toggles
  showEdges: boolean;
  edgeGravitational: boolean;
  edgeBackbone: boolean;
  edgeProximity: boolean;
  edgeCluster: boolean;
  proximityThreshold: number; // distance in coordinations e.g. 180
  renderDebug?: boolean;      // Toggle for version 1.3 astronomical render debug metrics
}

export type ActiveTab = 'home' | 'explore' | 'search' | 'math' | 'settings';

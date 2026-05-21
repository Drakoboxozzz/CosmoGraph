import { AstronomicalObject } from './types';

// Anchor systems definition
export const STAR_SYSTEMS: AstronomicalObject[] = [
  {
    id: 'sys_solar',
    name: 'Solar System',
    type: 'StarSystem',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 35,
    mass: '1.989 × 10^30 kg',
    temperature: 5778,
    distance: '0 light years',
    description: 'Our home planetary system, consisting of a single yellow dwarf star (the Sun) and eight major planets.',
    funFact: 'Our solar system is located in the Orion Cygnus arm of the Milky Way galaxy.',
    color: 'yellow'
  },
  {
    id: 'sys_trappist',
    name: 'TRAPPIST-1 System',
    type: 'StarSystem',
    xCoordinate: 280,
    yCoordinate: -180,
    radius: 20,
    mass: '1.77 × 10^29 kg',
    temperature: 2566,
    distance: '40.7 light years',
    description: 'An ultra-cool red dwarf star system containing seven temperate terrestrial planets, the largest number of habitable-zone worlds found in a single system.',
    funFact: 'All seven planets orbit TRAPPIST-1 closer than Mercury orbits our Sun.',
    color: 'red'
  },
  {
    id: 'sys_kepler186',
    name: 'Kepler-186 System',
    type: 'StarSystem',
    xCoordinate: -350,
    yCoordinate: 220,
    radius: 24,
    mass: '1.08 × 10^29 kg',
    temperature: 3788,
    distance: '582 light years',
    description: 'An M-dwarf star system. This system gained fame for harboring Kepler-186f, the first validated Earth-sized planet in the habitable zone of another star.',
    funFact: 'Because its star is cooler, plants on Kepler-186f might photosynthesize in infrared, looking red or black.',
    color: 'orange'
  },
  {
    id: 'sys_sirius',
    name: 'Sirius Binary System',
    type: 'StarSystem',
    xCoordinate: 150,
    yCoordinate: 380,
    radius: 28,
    mass: '4.11 × 10^30 kg',
    temperature: 9940,
    distance: '8.6 light years',
    description: 'An intense, high-mass binary star system containing the brightest star in Earth\'s visual sky, Sirius A, and a dense white dwarf companion, Sirius B.',
    funFact: 'Sirius is slowly moving closer to our solar system, meaning it will get even brighter over the next 60,000 years.',
    color: 'blue'
  },
  {
    id: 'sys_gliese581',
    name: 'Gliese 581 System',
    type: 'StarSystem',
    xCoordinate: -220,
    yCoordinate: -350,
    radius: 18,
    mass: '6.16 × 10^28 kg',
    temperature: 3490,
    distance: '20.3 light years',
    description: 'A stable low-mass red dwarf star system situated in the Libra constellation, historically significant for the discovery of several early super-Earth candidates.',
    funFact: 'Gliese 581 is third-generation population I star, containing substantial heavy elements.',
    color: 'indigo'
  }
];

// Major stars representing the centers of these systems and independent famous giants
export const FAMOUS_STARS: AstronomicalObject[] = [
  // System Centers
  {
    id: 'star_sun',
    name: 'The Sun',
    type: 'Star',
    starType: 'Yellow Dwarf (G2V)',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 16,
    brightness: 1.0,
    mass: '1.989 × 10^30 kg',
    temperature: 5778,
    distance: '8.3 light-minutes',
    description: 'The yellow dwarf star at the gravitational center of our solar system, powering life on Earth.',
    funFact: 'The Sun represents 99.86% of the entire mass of the solar system.',
    color: '#eab308' // yellow
  },
  {
    id: 'star_trappist1',
    name: 'TRAPPIST-1 Star',
    type: 'Star',
    starType: 'Red Dwarf (M8V)',
    xCoordinate: 280,
    yCoordinate: -180,
    radius: 8,
    brightness: 0.0005,
    mass: '1.77 × 10^29 kg',
    temperature: 2566,
    distance: '40.7 light years',
    description: 'An ultra-cool red dwarf star with barely enough mass to trigger nuclear fusion.',
    funFact: 'Despite its low brightness, TRAPPIST-1 will live for trillions of years, 100 times longer than our Sun.',
    color: '#ef4444' // red
  },
  {
    id: 'star_kepler186',
    name: 'Kepler-186',
    type: 'Star',
    starType: 'Red Dwarf (M1V)',
    xCoordinate: -350,
    yCoordinate: 220,
    radius: 9,
    brightness: 0.04,
    mass: '1.08 × 10^29 kg',
    temperature: 3788,
    distance: '582 light years',
    description: 'A cooler red dwarf star that radiates energy predominantly in short-wave light wavelengths.',
    funFact: 'It hosts five verified exoplanets.',
    color: '#f97316' // orange
  },
  {
    id: 'star_siriusa',
    name: 'Sirius A',
    type: 'Star',
    starType: 'White Main Sequence (A1V)',
    xCoordinate: 150,
    yCoordinate: 380,
    radius: 15,
    brightness: 25.4,
    mass: '4.02 × 10^30 kg',
    temperature: 9940,
    distance: '8.6 light years',
    description: 'The \"Dog Star\", a brilliant young blue-white main sequence star dominating our night sky.',
    funFact: 'Even though highly visible, Sirius A is only 240 million years old (the Sun is 4.6 billion years).',
    color: '#38bdf8' // sky blue
  },
  {
    id: 'star_siriusb',
    name: 'Sirius B',
    type: 'Star',
    starType: 'White Dwarf (DA2)',
    xCoordinate: 180,
    yCoordinate: 350,
    radius: 5,
    brightness: 0.05,
    mass: '2.02 × 10^30 kg',
    temperature: 25200,
    distance: '8.6 light years',
    description: 'The ancient super-dense remnant shell of a highly massive star, orbiting Sirius A in a tight ellipse.',
    funFact: 'Its gravity is 350,000 times stronger than Earth\'s. A matchbox of Sirius B material would weigh as much as an elephant!',
    color: '#ffffff' // white
  },
  {
    id: 'star_gliese581',
    name: 'Gliese 581',
    type: 'Star',
    starType: 'Red Dwarf (M3V)',
    xCoordinate: -220,
    yCoordinate: -350,
    radius: 8,
    brightness: 0.013,
    mass: '6.16 × 10^28 kg',
    temperature: 3490,
    distance: '20.3 light years',
    description: 'A stable, slow-rotating red dwarf in Libra. It is extremely metal-poor compared to our Solar System.',
    funFact: 'Active searches have sent radio greeting cards to this system, designed to reach it in 2029.',
    color: '#6366f1' // indigo
  },

  // Famous Independent Stars
  {
    id: 'star_betelgeuse',
    name: 'Betelgeuse',
    type: 'Star',
    starType: 'Red Supergiant (M1-M2)',
    xCoordinate: -500,
    yCoordinate: -100,
    radius: 28,
    brightness: 126000.0,
    mass: '3.38 × 10^31 kg',
    temperature: 3500,
    distance: '640 light years',
    description: 'A colossal red supergiant in the constellation Orion. If placed in the solar system, it would engulf everything up to the orbit of Jupiter!',
    funFact: 'Betelgeuse is approaching the end of its life and is expected to explode as a supernova any day in astronomical terms.',
    color: '#f87171' // salmon red
  },
  {
    id: 'star_rigel',
    name: 'Rigel',
    type: 'Star',
    starType: 'Blue Supergiant (B8Ia)',
    xCoordinate: -420,
    yCoordinate: -150,
    radius: 24,
    brightness: 120000.0,
    mass: '4.18 × 10^31 kg',
    temperature: 12100,
    distance: '860 light years',
    description: 'The brightest star in the constellation Orion, a luminous blue-white supergiant glowing with unimaginable energy.',
    funFact: 'Rigel is actually a triple star system, with its invisible companions orbiting each other far from the primary supergiant.',
    color: '#60a5fa' // bright blue
  },
  {
    id: 'star_vega',
    name: 'Vega',
    type: 'Star',
    starType: 'Main Sequence (A0V)',
    xCoordinate: 450,
    yCoordinate: 120,
    radius: 14,
    brightness: 40.12,
    mass: '4.2 × 10^30 kg',
    temperature: 9602,
    distance: '25 light years',
    description: 'A rapidly spinning main sequence star in the constellation Lyra. It was once the Northern Pole Star around 12,000 BC.',
    funFact: 'Vega rotates so quickly (236 km/s at the equator) that it is highly flattened, bulging at its equator.',
    color: '#a5f3fc' // white-cyan
  },
  {
    id: 'star_polaris',
    name: 'Polaris',
    type: 'Star',
    starType: 'Yellow Supergiant (F7Ib)',
    xCoordinate: 20,
    yCoordinate: 550,
    radius: 18,
    brightness: 2500.0,
    mass: '1.09 × 10^31 kg',
    temperature: 6015,
    distance: '433 light years',
    description: 'The North Star, a yellow supergiant that remains nearly stationary in the sky as Earth spins.',
    funFact: 'Polaris is a cepheid variable star, expanding and contracting, causing its luminosity to ripple over 4-day intervals.',
    color: '#fef08a' // pale yellow
  },
  {
    id: 'star_aldebaran',
    name: 'Aldebaran',
    type: 'Star',
    starType: 'Red Giant (K5III)',
    xCoordinate: -180,
    yCoordinate: 420,
    radius: 20,
    brightness: 518.0,
    mass: '2.2 × 10^30 kg',
    temperature: 3910,
    distance: '65 light years',
    description: 'The giant orange eye of the Taurus constellation, an aging star whose outer envelope has bloated enormously.',
    funFact: 'The Pioneer 10 spacecraft, launched in 1972, is heading in the general direction of Aldebaran and will arrive in 2 million years.',
    color: '#fb923c' // bright orange
  },
  {
    id: 'star_proxima',
    name: 'Proxima Centauri',
    type: 'Star',
    starType: 'Red Dwarf (M6Ve)',
    xCoordinate: 90,
    yCoordinate: -60,
    radius: 6,
    brightness: 0.0017,
    mass: '2.4 × 10^28 kg',
    temperature: 3042,
    distance: '4.24 light years',
    description: 'The closest stellar neighbor to our Solar System, a small red dwarf flare star.',
    funFact: 'Proxima is locked in a slow 550,000-year orbit around the binary pair Alpha Centauri A & B.',
    color: '#f87171' // red
  },
  {
    id: 'star_antares',
    name: 'Antares',
    type: 'Star',
    starType: 'Red Supergiant (M1.5Iab)',
    xCoordinate: 380,
    yCoordinate: -480,
    radius: 27,
    brightness: 75000.0,
    mass: '2.38 × 10^31 kg',
    temperature: 3400,
    distance: '550 light years',
    description: 'The crimson heart of Scorpio, a colossal red supergiant surrounded by a glowing nebula of ejected debris.',
    funFact: 'The name Antares comes from Ancient Greek, meaning \"Rival of Mars\", due to its similar reddish hue and brilliance.',
    color: '#ef4444' // red
  }
];

// Planets orbiting our designated star system centers
export const PLANETS: AstronomicalObject[] = [
  // --- SOLAR SYSTEM PLANETS ---
  {
    id: 'planet_mercury',
    name: 'Mercury',
    type: 'Planet',
    planetType: 'Terrestrial (Rocky)',
    xCoordinate: 0,
    yCoordinate: 0, // dynamic base
    radius: 3,
    mass: '3.285 × 10^23 kg',
    temperature: 440,
    distance: '0.39 AU from Sun',
    description: 'The smallest and innermost planet in our Solar System, possessing no atmosphere and baked by the Sun.',
    funFact: 'Mercury has a year that is only 88 Earth days long, but a single day-night cycle lasts 176 Earth days!',
    color: '#a1a1aa', // gray
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 30,
      period: 8.8, // interactive period in seconds
      initialAngle: 0
    }
  },
  {
    id: 'planet_venus',
    name: 'Venus',
    type: 'Planet',
    planetType: 'Terrestrial (Rocky)',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 5,
    mass: '4.867 × 10^24 kg',
    temperature: 737,
    distance: '0.72 AU from Sun',
    description: 'A planet shrouded in hyper-dense sulfuric acid clouds. It has a runaway greenhouse effect making it the hottest planet in our solar system.',
    funFact: 'Venus rotates backwards compared to most planets, so the Sun rises in the west and sets in the east.',
    color: '#fbbf24', // golden yellow
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 50,
      period: 22.4,
      initialAngle: 1.2
    }
  },
  {
    id: 'planet_earth',
    name: 'Earth',
    type: 'Planet',
    planetType: 'Terrestrial (Habitable)',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 5.5,
    mass: '5.972 × 10^24 kg',
    temperature: 288,
    distance: '1.00 AU from Sun',
    description: 'The only known world harboring living species, characterized by vast oceans, active plate tectonics, and a protective oxygen-nitrogen atmosphere.',
    funFact: 'Earth is not a perfect sphere; centrifugal force causes it to bulge at the equator by about 43 kilometers.',
    color: '#3b82f6', // ocean blue
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 75,
      period: 36.5,
      initialAngle: 2.5
    }
  },
  {
    id: 'planet_mars',
    name: 'Mars',
    type: 'Planet',
    planetType: 'Terrestrial (Rocky)',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 4.2,
    mass: '6.39 × 10^23 kg',
    temperature: 210,
    distance: '1.52 AU from Sun',
    description: 'The Rust Planet, a cold, dry world covered in iron-oxide dust with polar ice caps of frozen water and carbon dioxide.',
    funFact: 'Mars features Olympus Mons, the largest volcano in our solar system; it is three times taller than Mount Everest!',
    color: '#ef4444', // red-orange
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 105,
      period: 68.7,
      initialAngle: 4.0
    }
  },
  {
    id: 'planet_jupiter',
    name: 'Jupiter',
    type: 'Planet',
    planetType: 'Gas Giant',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 11,
    mass: '1.898 × 10^27 kg',
    temperature: 165,
    distance: '5.20 AU from Sun',
    description: 'A massive ball of hydrogen and helium gas containing more mass than all other planets combined.',
    funFact: 'Jupiter\'s Great Red Spot is a persistent storm wider than the planet Earth, raging for at least 350 years.',
    color: '#f97316', // orange amber
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 145,
      period: 118.6,
      initialAngle: 0.5
    }
  },
  {
    id: 'planet_saturn',
    name: 'Saturn',
    type: 'Planet',
    planetType: 'Gas Giant',
    xCoordinate: 0,
    yCoordinate: 0,
    radius: 9.5,
    mass: '5.683 × 10^26 kg',
    temperature: 134,
    distance: '9.58 AU from Sun',
    description: 'A spectacular gas giant surrounded by a highly reflectivity ring field of ice particle chunks.',
    funFact: 'Saturn has a lower density than water. If you could find a bathtub large enough, Saturn would float in it!',
    color: '#f59e0b', // gold
    orbitInfo: {
      centerId: 'sys_solar',
      semiMajorAxis: 185,
      period: 294.5,
      initialAngle: 5.2
    }
  },

  // --- TRAPPIST-1 PLANETS (Habitable zone / compact Red Dwarf system) ---
  {
    id: 'planet_trappist1b',
    name: 'TRAPPIST-1b',
    type: 'Planet',
    planetType: 'Terrestrial (Rocky)',
    xCoordinate: 280,
    yCoordinate: -180,
    radius: 3.8,
    mass: '6.1 × 10^24 kg',
    temperature: 400,
    distance: '0.011 AU from Star',
    description: 'A rocky exoplanet orbiting TRAPPIST-1. It likely experiences intense tidal locking with one side permanently facing the star.',
    funFact: 'Astronomers used the JWST to analyze its atmosphere and found it likely has no substantial atmosphere due to stellar flares.',
    color: '#ec4899', // pinkish Red
    orbitInfo: {
      centerId: 'sys_trappist',
      semiMajorAxis: 24,
      period: 1.5, // orbits super fast!
      initialAngle: 0
    }
  },
  {
    id: 'planet_trappist1e',
    name: 'TRAPPIST-1e',
    type: 'Planet',
    planetType: 'Terrestrial (Habitable Zone)',
    xCoordinate: 280,
    yCoordinate: -180,
    radius: 4.1,
    mass: '4.1 × 10^24 kg',
    temperature: 251,
    distance: '0.029 AU from Star',
    description: 'Considered one of the most Earth-like planets found. It orbits in the center of the habitable zone, with potential water reservoirs.',
    funFact: 'TRAPPIST-1e contains a liquid iron core similar to Earth, producing a shielding planetary magnetosphere.',
    color: '#10b981', // green
    orbitInfo: {
      centerId: 'sys_trappist',
      semiMajorAxis: 42,
      period: 6.1,
      initialAngle: 2.1
    }
  },
  {
    id: 'planet_trappist1h',
    name: 'TRAPPIST-1h',
    type: 'Planet',
    planetType: 'Ice World (Frozen)',
    xCoordinate: 280,
    yCoordinate: -180,
    radius: 3.5,
    mass: '1.9 × 10^24 kg',
    temperature: 168,
    distance: '0.061 AU from Star',
    description: 'The outermost of the Trappist-1 family. A frozen desert world resembling Jupiter\'s moon Europa.',
    funFact: 'At Trappist-1h, the parent dwarf star appears only several times larger in the sky than the full moon does from Earth.',
    color: '#93c5fd', // icy blue
    orbitInfo: {
      centerId: 'sys_trappist',
      semiMajorAxis: 62,
      period: 18.8,
      initialAngle: 4.5
    }
  },

  // --- KEPLER-186 PLANETS ---
  {
    id: 'planet_kepler186f',
    name: 'Kepler-186f',
    type: 'Planet',
    planetType: 'Terrestrial (Habitable Zone)',
    xCoordinate: -350,
    yCoordinate: 220,
    radius: 5.2,
    mass: '8.4 × 10^24 kg',
    temperature: 220,
    distance: '0.43 AU from Star',
    description: 'The historic first Earth-sized planet found inside a distant habitable zone. Sunlight there is Redder and much softer.',
    funFact: 'At high noon on Kepler-186f, its red dwarf star would look about as bright as our Sun looks 1 hour before sunset on Earth.',
    color: '#84cc16', // lime
    orbitInfo: {
      centerId: 'sys_kepler186',
      semiMajorAxis: 55,
      period: 129.9,
      initialAngle: 1.5
    }
  },
  {
    id: 'planet_kepler186d',
    name: 'Kepler-186d',
    type: 'Planet',
    planetType: 'Super-Earth',
    xCoordinate: -350,
    yCoordinate: 220,
    radius: 7.2,
    mass: '1.4 × 10^25 kg',
    temperature: 390,
    distance: '0.12 AU from Star',
    description: 'A hot Super-Earth planet orbiting Kepler-186 with a thick carbon-dioxide atmosphere.',
    funFact: 'It experiences strong gravitational heating, potentially maintaining hot volcanic active fields.',
    color: '#ea580c', // copper orange
    orbitInfo: {
      centerId: 'sys_kepler186',
      semiMajorAxis: 32,
      period: 13.3,
      initialAngle: 5.0
    }
  },

  // --- GLIESE 581 PLANETS ---
  {
    id: 'planet_gliese581c',
    name: 'Gliese 581c',
    type: 'Planet',
    planetType: 'Super-Earth (Hot)',
    xCoordinate: -220,
    yCoordinate: -350,
    radius: 8.0,
    mass: '3.3 × 10^25 kg',
    temperature: 320,
    distance: '0.07 AU from Star',
    description: 'A giant terrestrial planet orbiting close to its red dwarf star. It was targeted by the \"A Message from Earth\" broadcast in 2008.',
    funFact: 'If Gliese 581c is tidally locked, habitable zones could exist along its terminator line—the border separating day and night.',
    color: '#c084fc', // purple
    orbitInfo: {
      centerId: 'sys_gliese581',
      semiMajorAxis: 36,
      period: 12.9,
      initialAngle: 3.3
    }
  },
  {
    id: 'planet_gliese581e',
    name: 'Gliese 581e',
    type: 'Planet',
    planetType: 'Sub-Earth (Rocky)',
    xCoordinate: -220,
    yCoordinate: -350,
    radius: 3.4,
    mass: '1.1 × 10^24 kg',
    temperature: 520,
    distance: '0.03 AU from Star',
    description: 'One of the lightest exoplanets discovered around a main-sequence star. It orbits extremely close, baking in intense stellar radiation.',
    funFact: 'It finishes an entire orbit in just 3.15 Earth days!',
    color: '#818cf8', // indigo light
    orbitInfo: {
      centerId: 'sys_gliese581',
      semiMajorAxis: 20,
      period: 3.15,
      initialAngle: 0.8
    }
  }
];

// Helper to programmatically assemble background cluster stars (to hit ~75 stars total)
// Generating ~60 faint stars scattered on a coordinate grid [-800, 800]
const generateBackgroundStars = (): AstronomicalObject[] => {
  const bgStars: AstronomicalObject[] = [];
  
  // Specific list of names to make it look authentic
  const starNames = [
    'Achernar', 'Acrux', 'Adhara', 'Alnilam', 'Alnitak', 'Altair', 'Bellatrix', 'Canopus', 'Capella',
    'Castor', 'Deneb', 'Dubhe', 'Fomalhaut', 'Gacrux', 'Hadar', 'Hamal', 'Kaus Australis', 'Miaplacidus',
    'Mirphak', 'Nunki', 'Peacock', 'Pollux', 'Procyon', 'Rasalgethi', 'Regulus', 'Sargas', 'Shaula',
    'Spica', 'Alkaid', 'Mizar', 'Merak', 'Phecda', 'Megrez', 'Alioth', 'Arcturus', 'Castor A', 'Castor B',
    'Gliese 667C', 'Kepler-22', 'Kepler-452', 'Tau Ceti', 'Epsilon Eridani', '51 Pegasi', 'Luyten 726-8',
    'Wolf 359', 'Lalande 21185', 'Ross 154', 'Ross 248', 'EZ Aquarii', 'Lacaille 9352', 'Gliese 15A',
    'Gliese 876', 'HD 219134', 'YZ Ceti', 'Luyten\'s Star', 'Ross 128', 'Kruger 60A', 'SCR 1845', 'Kapteyn\'s Star'
  ];

  // Coordinates spreading out in pockets to look like a cluster
  // Center of cluster is around (50, -50), clusters spread
  const seedRandom = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return () => {
      hash = (hash * 9301 + 49297) % 233280;
      return hash / 233280;
    };
  };

  starNames.forEach((name, i) => {
    const rng = seedRandom(name);
    // scatter in regions
    let angle = rng() * Math.PI * 2;
    let distanceRadius = 150 + rng() * 650;
    
    // Some clustering toward core
    if (rng() > 0.6) {
      distanceRadius = 50 + rng() * 200;
    }

    const x = Math.round(distanceRadius * Math.cos(angle));
    const y = Math.round(distanceRadius * Math.sin(angle));

    // Avoid landing directly on existing major entities
    const isNearbySystem = STAR_SYSTEMS.some(sys => {
      const dist = Math.sqrt(Math.pow(sys.xCoordinate - x, 2) + Math.pow(sys.yCoordinate - y, 2));
      return dist < 65;
    });

    if (isNearbySystem) {
      // Shifting coordinates slightly
      return;
    }

    // Stellar properties
    const tempOpts = [2800, 3500, 5000, 6000, 8500, 11000, 22000];
    const colors = ['#f87171', '#fb923c', '#fef08a', '#ffffff', '#a5f3fc', '#cbd5e1'];
    const typeOpts = ['Red Dwarf', 'Orange Dwarf', 'Yellow Dwarf', 'White Main Sequence', 'Subgiant', 'Blue Giant'];
    
    const index = Math.floor(rng() * tempOpts.length);
    const temp = tempOpts[index];
    const color = colors[index % colors.length];
    const sType = typeOpts[index % typeOpts.length];
    
    // distance random
    const distYrs = Math.round(15 + rng() * 1200);

    bgStars.push({
      id: `bg_star_${i}`,
      name,
      type: 'Star',
      starType: sType,
      xCoordinate: x,
      yCoordinate: y,
      radius: 3 + (rng() * 4), // visual size
      brightness: parseFloat((0.01 + rng() * 12.0).toFixed(2)),
      mass: (0.1 + rng() * 3.5).toFixed(2) + ' × 10^30 kg',
      temperature: temp,
      distance: `${distYrs} light years`,
      description: `A stellar member of the local cosmic star cluster, positioned in coordinate sector (${x}, ${y}).`,
      funFact: `This star operates under regular cluster gravity, and rotates at around ${Math.round(20 + rng() * 150)} km/s at its equator.`,
      color
    });
  });

  return bgStars;
};

export const BACKGROUND_STARS = generateBackgroundStars();

// 1. Parser to extract real distance in Light Years (excluding planets which are in AU)
export const getRealDistanceLY = (obj: AstronomicalObject): number => {
  if (obj.type === 'Planet') {
    const match = obj.distance.match(/([\d.]+)\s*AU/);
    if (match) return parseFloat(match[1]);
    return 1.0;
  }
  
  const match = obj.distance.match(/([\d.]+)\s*light\s*year/i);
  if (match) return parseFloat(match[1]);
  
  if (obj.distance.toLowerCase().includes('light-minute')) {
    return 0.000015; // 8.3 light-minutes is ~1.58e-5 LY
  }
  
  return 0.1;
};

// 2. Dynamic Scale Factor depending on Zoom level
export const getScaleFactor = (zoom: number): number => {
  // At large zoom, keep system centers in visual bounds (lower factor)
  // At small zoom (galaxy view), expand systems far outward based on high realistic LY distances
  return Math.max(12, 32 / Math.pow(zoom || 1.0, 0.72));
};

// 3. Coordinate conversion system: DisplayedPosition = RealDistance * ScaleFactor
export const getCorrectedStarCoords = (obj: AstronomicalObject, zoom: number): { x: number; y: number } => {
  if (obj.id === 'star_sun' || obj.id === 'sys_solar') {
    return { x: 0, y: 0 };
  }

  const x = obj.xCoordinate;
  const y = obj.yCoordinate;
  const len = Math.sqrt(x * x + y * y);
  let dirX = 1;
  let dirY = 0;
  if (len > 0) {
    dirX = x / len;
    dirY = y / len;
  }

  const realDist = getRealDistanceLY(obj);
  const scaleFactor = getScaleFactor(zoom);
  
  // Enforce protective boundaries around Solar System or central clusters
  const displayedDist = Math.max(realDist * scaleFactor, 260);

  return {
    x: parseFloat((dirX * displayedDist).toFixed(2)),
    y: parseFloat((dirY * displayedDist).toFixed(2))
  };
};

// 4. Pre-render DATA VALIDATION RULE
export function validateAndCorrectAstroObjects(rawObjects: AstronomicalObject[]): AstronomicalObject[] {
  const corrected = rawObjects.map(o => ({ ...o }));

  // Rule A: Validate Parent star exists & Planet belongs to correct system
  corrected.forEach(obj => {
    if (obj.type === 'Planet' && obj.orbitInfo) {
      const orbit = obj.orbitInfo;
      // Fix mismatch based on planet name prefix
      const nameLower = obj.name.toLowerCase();
      if (nameLower.includes('trappist') && orbit.centerId !== 'sys_trappist') {
        orbit.centerId = 'sys_trappist';
      } else if (nameLower.includes('kepler') && orbit.centerId !== 'sys_kepler186') {
        orbit.centerId = 'sys_kepler186';
      } else if (nameLower.includes('gliese') && orbit.centerId !== 'sys_gliese581') {
        orbit.centerId = 'sys_gliese581';
      } else if (['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn'].some(n => nameLower.includes(n)) && orbit.centerId !== 'sys_solar') {
        orbit.centerId = 'sys_solar';
      }

      // Check if parent center exists
      const parentExists = corrected.some(p => p.id === orbit.centerId);
      if (!parentExists) {
        orbit.centerId = 'sys_solar'; // fallback
      }
    }
  });

  // Rule B: Enforce realistic star distances (light-years)
  corrected.forEach(obj => {
    if (obj.type === 'Star' || obj.type === 'StarSystem') {
      const name = obj.name.toLowerCase();
      if (name.includes('sun') || name.includes('solar')) {
        obj.distance = '0 light years';
      } else if (name.includes('proxima')) {
        obj.distance = '4.24 light years';
      } else if (name.includes('siriusa') || name === 'sirius a') {
        obj.distance = '8.6 light years';
      } else if (name.includes('siriusb') || name === 'sirius b') {
        obj.distance = '8.6 light years';
      } else if (name.includes('gliese 876')) {
        obj.distance = '15.2 light years';
      } else if (name.includes('gliese 581')) {
        obj.distance = '20.3 light years';
      } else if (name.includes('vega')) {
        obj.distance = '25.0 light years';
      } else if (name.includes('trappist')) {
        obj.distance = '40.7 light years';
      } else if (name.includes('aldebaran')) {
        obj.distance = '65.0 light years';
      } else if (name.includes('polaris')) {
        obj.distance = '433.0 light years';
      } else if (name.includes('antares')) {
        obj.distance = '550.0 light years';
      } else if (name.includes('kepler-186') || name.includes('kepler 186')) {
        obj.distance = '582.0 light years';
      } else if (name.includes('betelgeuse')) {
        obj.distance = '640.0 light years';
      } else if (name.includes('rigel')) {
        obj.distance = '860.0 light years';
      }
    }
  });

  // Rule C & D: No stars placed inside another system orbit region (e.g. Solar maximum orbit ~190, protect zone is 250)
  const systems = corrected.filter(o => o.type === 'StarSystem');
  corrected.forEach(obj => {
    if (obj.type === 'Star') {
      if (obj.id === 'star_sun') return;

      systems.forEach(sys => {
        // Skip central stars of their own system hubs
        if (obj.id === 'star_trappist1' && sys.id === 'sys_trappist') return;
        if (obj.id === 'star_kepler186' && sys.id === 'sys_kepler186') return;
        if ((obj.id === 'star_siriusa' || obj.id === 'star_siriusb') && sys.id === 'sys_sirius') return;
        if (obj.id === 'star_gliese581' && sys.id === 'sys_gliese581') return;

        const dx = obj.xCoordinate - sys.xCoordinate;
        const dy = obj.yCoordinate - sys.yCoordinate;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const safeRadius = sys.id === 'sys_solar' ? 250 : 120;
        if (dist < safeRadius) {
          let dirX = dx;
          let dirY = dy;
          if (dist === 0) {
            const angle = Math.random() * Math.PI * 2;
            dirX = Math.cos(angle);
            dirY = Math.sin(angle);
          } else {
            dirX /= dist;
            dirY /= dist;
          }
          obj.xCoordinate = sys.xCoordinate + Math.round(dirX * (safeRadius + 35));
          obj.yCoordinate = sys.yCoordinate + Math.round(dirY * (safeRadius + 35));
        }
      });
    }
  });

  // Rule E: No overlapping objects (non-planet elements must be at least 65 units apart)
  for (let i = 0; i < corrected.length; i++) {
    const o1 = corrected[i];
    if (o1.type === 'Planet') continue;
    
    for (let j = i + 1; j < corrected.length; j++) {
      const o2 = corrected[j];
      if (o2.type === 'Planet') continue;

      // Skip inner system pairings
      if (o1.id === 'star_trappist1' && o2.id === 'sys_trappist') continue;
      if (o2.id === 'star_trappist1' && o1.id === 'sys_trappist') continue;
      if (o1.id === 'star_kepler186' && o2.id === 'sys_kepler186') continue;
      if (o2.id === 'star_kepler186' && o1.id === 'sys_kepler186') continue;
      if (o1.id === 'star_siriusa' && o2.id === 'sys_sirius') continue;
      if (o2.id === 'star_siriusa' && o1.id === 'sys_sirius') continue;
      if (o1.id === 'star_siriusb' && o2.id === 'sys_sirius') continue;
      if (o2.id === 'star_siriusb' && o1.id === 'sys_sirius') continue;
      if (o1.id === 'star_gliese581' && o2.id === 'sys_gliese581') continue;
      if (o2.id === 'star_gliese581' && o1.id === 'sys_gliese581') continue;
      if (o1.id === 'star_sun' && o2.id === 'sys_solar') continue;
      if (o2.id === 'star_sun' && o1.id === 'sys_solar') continue;

      const dx = o2.xCoordinate - o1.xCoordinate;
      const dy = o2.yCoordinate - o1.yCoordinate;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 65) {
        let dirX = dx;
        let dirY = dy;
        if (dist === 0) {
          const angle = Math.random() * Math.PI * 2;
          dirX = Math.cos(angle);
          dirY = Math.sin(angle);
        } else {
          dirX /= dist;
          dirY /= dist;
        }
        o2.xCoordinate = Math.round(o1.xCoordinate + dirX * 75);
        o2.yCoordinate = Math.round(o1.yCoordinate + dirY * 75);
      }
    }
  }

  return corrected;
}

// Master validated & corrected list exporter
const RAW_ASTRO_OBJECTS: AstronomicalObject[] = [
  ...STAR_SYSTEMS,
  ...FAMOUS_STARS,
  ...PLANETS,
  ...BACKGROUND_STARS
];

export const ALL_ASTRO_OBJECTS: AstronomicalObject[] = validateAndCorrectAstroObjects(RAW_ASTRO_OBJECTS);

// Helper to find the actual real-time coordinates under active orbital movements
export const findObjectCurrentCoords = (
  obj: AstronomicalObject,
  timeSec: number,
  zoom: number = 1.0,
  orbitSpeedMult: boolean | number = 1
): { x: number; y: number } => {
  if (obj.type !== 'Planet' || !obj.orbitInfo) {
    return getCorrectedStarCoords(obj, zoom);
  }

  const orbit = obj.orbitInfo;
  
  // Find the center item (which could be a StarSystem or direct Star)
  const centerItem = ALL_ASTRO_OBJECTS.find(o => o.id === orbit.centerId);
  if (!centerItem) {
    return { x: obj.xCoordinate, y: obj.yCoordinate };
  }

  // Get current parent coordinates at the active zoom level
  const parentCoords = getCorrectedStarCoords(centerItem, zoom);

  // Calculate orbital trigonometry relative to the parent center structure
  const speed = typeof orbitSpeedMult === 'number' ? orbitSpeedMult : 1;
  const angularSpeed = (2 * Math.PI) / orbit.period; // radians per second
  const angle = orbit.initialAngle + angularSpeed * timeSec * speed;

  const dx = orbit.semiMajorAxis * Math.cos(angle);
  const dy = orbit.semiMajorAxis * Math.sin(angle);

  return {
    x: parseFloat((parentCoords.x + dx).toFixed(2)),
    y: parseFloat((parentCoords.y + dy).toFixed(2))
  };
};

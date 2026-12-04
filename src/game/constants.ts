import {
  Faction,
  FactionConfig,
  TowerType,
  TowerSpecialization,
  UnitClass,
  WeatherType,
  WeatherEffect,
  ElevationLevel,
  CommanderPowerType,
  CommanderPowerConfig,
} from '../types/game';

export const FACTIONS: Record<Faction, FactionConfig> = {
  player: {
    name: 'Vanguard (You)',
    primaryColor: '#00f0ff', // High-tech Cyan
    glowColor: 'rgba(0, 240, 255, 0.6)',
    secondaryColor: '#0284c7',
    accentColor: '#38bdf8',
    unitColor: '#38bdf8',
    flagEmoji: '🛡️',
  },
  enemy: {
    name: 'Crimson Legion',
    primaryColor: '#ff2a5f', // Neon Crimson
    glowColor: 'rgba(255, 42, 95, 0.6)',
    secondaryColor: '#e11d48',
    accentColor: '#fb7185',
    unitColor: '#fb7185',
    flagEmoji: '⚔️',
  },
  enemy2: {
    name: 'Void Swarm',
    primaryColor: '#b026ff', // Neon Purple
    glowColor: 'rgba(176, 38, 255, 0.6)',
    secondaryColor: '#9333ea',
    accentColor: '#c084fc',
    unitColor: '#c084fc',
    flagEmoji: '👁️',
  },
  enemy3: {
    name: 'Solar Empire',
    primaryColor: '#ffaa00', // Neon Amber
    glowColor: 'rgba(255, 170, 0, 0.6)',
    secondaryColor: '#d97706',
    accentColor: '#fcd34d',
    unitColor: '#fcd34d',
    flagEmoji: '⚡',
  },
  neutral: {
    name: 'Abandoned',
    primaryColor: '#64748b', // Slate Gray
    glowColor: 'rgba(100, 116, 139, 0.3)',
    secondaryColor: '#475569',
    accentColor: '#94a3b8',
    unitColor: '#94a3b8',
    flagEmoji: '🏛️',
  },
};

export const TOWER_CONFIGS: Record<
  TowerType,
  {
    name: string;
    shortDesc: string;
    iconName: string;
    capacities: number[]; // Index by level - 1: [L1, L2, L3, L4]
    spawnRates: number[]; // units per sec
    defenseMultiplier: number[];
    upgradeCosts: number[]; // Cost to reach [L2, L3, L4]
    turretRange?: number[];
    turretCooldown?: number[];
  }
> = {
  barracks: {
    name: 'Barracks',
    shortDesc: 'Rapid unit production node',
    iconName: 'Shield',
    capacities: [30, 50, 75, 100],
    spawnRates: [1.1, 2.0, 3.0, 4.4],
    defenseMultiplier: [1.0, 1.1, 1.2, 1.3],
    upgradeCosts: [12, 25, 42],
  },
  fortress: {
    name: 'Bastion Fortress',
    shortDesc: 'Heavily armored defensive anchor',
    iconName: 'ShieldCheck',
    capacities: [40, 70, 100, 135],
    spawnRates: [0.6, 1.1, 1.7, 2.4],
    defenseMultiplier: [1.6, 1.9, 2.2, 2.5],
    upgradeCosts: [14, 28, 45],
  },
  turret: {
    name: 'Defense Spire',
    shortDesc: 'Zaps passing enemy units with laser',
    iconName: 'Crosshair',
    capacities: [25, 45, 65, 90],
    spawnRates: [0.7, 1.3, 2.0, 2.8],
    defenseMultiplier: [1.1, 1.25, 1.4, 1.55],
    upgradeCosts: [14, 28, 45],
    turretRange: [130, 165, 200, 240],
    turretCooldown: [0.75, 0.55, 0.4, 0.28],
  },
  forge: {
    name: 'Nexus Forge',
    shortDesc: 'Grants speed and production boosts',
    iconName: 'Zap',
    capacities: [25, 45, 65, 90],
    spawnRates: [0.8, 1.5, 2.3, 3.2],
    defenseMultiplier: [0.95, 1.05, 1.15, 1.25],
    upgradeCosts: [12, 24, 40],
  },
};

// Unit Synergy & Counter Matrix (Rock-Paper-Scissors)
// Infantry counters Air (Anti-Air Missiles)
// Armored counters Infantry (Crushes ground troops)
// Air counters Armored (Bypasses armor from above)
export const UNIT_SYNERGY_MATRIX: Record<UnitClass, Record<UnitClass, number>> = {
  infantry: {
    infantry: 1.0,
    armored: 0.55, // Disadvantaged vs Heavy Armor
    air: 1.85,     // Strong vs Air Units
  },
  armored: {
    infantry: 1.85, // Strong vs Light Infantry
    armored: 1.0,
    air: 0.55,      // Weak to Air-to-Ground Bombs
  },
  air: {
    infantry: 0.55, // Vulnerable to Infantry AA Fire
    armored: 1.85,  // Strong vs Armored Tanks
    air: 1.0,
  },
};

export const UNIT_CLASS_CONFIGS: Record<
  UnitClass,
  {
    name: string;
    role: string;
    advantageOver: string;
    disadvantageAgainst: string;
    baseSpeedMultiplier: number;
    healthMultiplier: number;
    color: string;
    icon: string;
  }
> = {
  infantry: {
    name: 'Ranger Infantry',
    role: 'Fast assault squad with anti-air tracking',
    advantageOver: 'Air (1.85x Damage)',
    disadvantageAgainst: 'Armored (0.55x Damage)',
    baseSpeedMultiplier: 1.1,
    healthMultiplier: 1.0,
    color: '#38bdf8',
    icon: 'Users',
  },
  armored: {
    name: 'Siege Titan',
    role: 'Heavy armored combat mech with thick plating',
    advantageOver: 'Infantry (1.85x Damage)',
    disadvantageAgainst: 'Air (0.55x Damage)',
    baseSpeedMultiplier: 0.8,
    healthMultiplier: 2.2,
    color: '#fbbf24',
    icon: 'Shield',
  },
  air: {
    name: 'Phantom Striker',
    role: 'Supersonic flying drone with plasma bombs',
    advantageOver: 'Armored (1.85x Damage)',
    disadvantageAgainst: 'Infantry (0.55x Damage)',
    baseSpeedMultiplier: 1.35,
    healthMultiplier: 1.15,
    color: '#c084fc',
    icon: 'Navigation',
  },
};

// Tower Specialization Branch Configurations
export const SPECIALIZATION_CONFIGS: Record<
  TowerSpecialization,
  {
    name: string;
    category: 'attack' | 'barracks' | 'support' | 'base';
    desc: string;
    requiredLevel: number;
    cost: number;
    icon: string;
    color: string;
    unitClass?: UnitClass;
  }
> = {
  none: {
    name: 'Standard Structure',
    category: 'base',
    desc: 'Unspecialized base structure',
    requiredLevel: 1,
    cost: 0,
    icon: 'Building',
    color: '#94a3b8',
  },
  turret_gatling: {
    name: 'Gatling Spire',
    category: 'attack',
    desc: 'Rapid-fire rotary cannon that shreds incoming infantry swarms',
    requiredLevel: 2,
    cost: 20,
    icon: 'Crosshair',
    color: '#06b6d4',
  },
  turret_sniper: {
    name: 'Railgun Spire',
    category: 'attack',
    desc: 'Extreme-range hyper-velocity lance that pierces heavy armor',
    requiredLevel: 2,
    cost: 25,
    icon: 'Target',
    color: '#3b82f6',
  },
  turret_mortar: {
    name: 'Artillery Mortar',
    category: 'attack',
    desc: 'High-arc explosive shells dealing massive area splash damage',
    requiredLevel: 2,
    cost: 28,
    icon: 'Bomb',
    color: '#f43f5e',
  },
  barracks_infantry: {
    name: 'Infantry Barracks',
    category: 'barracks',
    desc: 'Spawns high-volume rapid Infantry squads with anti-air capability',
    requiredLevel: 2,
    cost: 20,
    icon: 'Users',
    color: '#38bdf8',
    unitClass: 'infantry',
  },
  barracks_armored: {
    name: 'Armored Mech Garage',
    category: 'barracks',
    desc: 'Spawns heavy Armored Mechs with crushing ground impact',
    requiredLevel: 2,
    cost: 25,
    icon: 'Shield',
    color: '#f59e0b',
    unitClass: 'armored',
  },
  barracks_air: {
    name: 'Drone Airfield',
    category: 'barracks',
    desc: 'Launches flying Air Strikers that soar over terrain obstacles',
    requiredLevel: 2,
    cost: 28,
    icon: 'Plane',
    color: '#a855f7',
    unitClass: 'air',
  },
  support_shield: {
    name: 'Aegis Shield Hub',
    category: 'support',
    desc: 'Projects a kinetic forcefield reducing incoming damage by 45%',
    requiredLevel: 2,
    cost: 22,
    icon: 'ShieldCheck',
    color: '#10b981',
  },
  support_supply: {
    name: 'Supply Relay Station',
    category: 'support',
    desc: 'Supercharges supply line speed bonuses (+50%) and troop throughput',
    requiredLevel: 2,
    cost: 20,
    icon: 'Share2',
    color: '#00f0ff',
  },
  support_radar: {
    name: 'Tactical Radar Array',
    category: 'support',
    desc: 'Grants +35% attack range to all nearby turrets and early warnings',
    requiredLevel: 2,
    cost: 24,
    icon: 'Radio',
    color: '#eab308',
  },
};

// High Ground Elevation Multipliers
export const ELEVATION_CONFIGS: Record<
  ElevationLevel,
  {
    name: string;
    label: string;
    rangeBonus: number;
    defenseBonus: number;
    heightOffset: number;
    badgeColor: string;
  }
> = {
  0: {
    name: 'Lowland Plain',
    label: 'Standard Ground',
    rangeBonus: 1.0,
    defenseBonus: 1.0,
    heightOffset: 0.0,
    badgeColor: '#64748b',
  },
  1: {
    name: 'Plateau Ridge',
    label: 'High Ground (+35% Range)',
    rangeBonus: 1.35,
    defenseBonus: 1.25,
    heightOffset: 2.2,
    badgeColor: '#0ea5e9',
  },
  2: {
    name: 'Summit Peak',
    label: 'Peak (+70% Range, +50% Def)',
    rangeBonus: 1.70,
    defenseBonus: 1.50,
    heightOffset: 4.5,
    badgeColor: '#8b5cf6',
  },
};

// Dynamic Weather Conditions
export const WEATHER_CONFIGS: Record<WeatherType, WeatherEffect> = {
  clear: {
    type: 'clear',
    name: 'Clear Atmosphere',
    desc: 'Optimal tactical conditions with baseline marching and firing performance.',
    speedMultiplier: 1.0,
    spawnMultiplier: 1.0,
    turretRangeMultiplier: 1.0,
    defenseMultiplier: 1.0,
    icon: 'Sun',
    color: '#fef08a',
  },
  rain_storm: {
    type: 'rain_storm',
    name: 'Torrential Thunderstorm',
    desc: 'Muddy terrain slows marching (-15%), but lightning conducts plasma blasts (+15% turret damage).',
    speedMultiplier: 0.85,
    spawnMultiplier: 1.0,
    turretRangeMultiplier: 1.15,
    defenseMultiplier: 1.0,
    icon: 'CloudRain',
    color: '#38bdf8',
  },
  solar_flare: {
    type: 'solar_flare',
    name: 'Solar Radiation Flare',
    desc: 'Energizes foundry reactors (+25% spawn speed) but solar interference shortens turret range (-20%).',
    speedMultiplier: 1.05,
    spawnMultiplier: 1.25,
    turretRangeMultiplier: 0.8,
    defenseMultiplier: 0.9,
    icon: 'Flame',
    color: '#f97316',
  },
  blizzard: {
    type: 'blizzard',
    name: 'Glacial Blizzard',
    desc: 'Sub-zero frost storms dramatically slow unit marching (-30%) and turret swivel speed.',
    speedMultiplier: 0.7,
    spawnMultiplier: 0.9,
    turretRangeMultiplier: 0.9,
    defenseMultiplier: 1.2,
    icon: 'Snowflake',
    color: '#a5f3fc',
  },
  sandstorm: {
    type: 'sandstorm',
    name: 'Dense Dust Sandstorm',
    desc: 'Particulate clouds obscure battlefield visibility, reducing all turret targeting range (-30%).',
    speedMultiplier: 0.9,
    spawnMultiplier: 1.0,
    turretRangeMultiplier: 0.7,
    defenseMultiplier: 1.1,
    icon: 'Wind',
    color: '#fbbf24',
  },
};

// Active Commander Powers
export const COMMANDER_POWERS: Record<CommanderPowerType, CommanderPowerConfig> = {
  airstrike: {
    type: 'airstrike',
    name: 'Orbital Bombardment',
    shortDesc: 'Calls in precision kinetic artillery to smash 28 enemy defending units',
    key: 'Q',
    maxCooldown: 32,
    currentCooldown: 0,
    ready: true,
    color: '#ef4444',
    iconName: 'Crosshair',
  },
  emp: {
    type: 'emp',
    name: 'Cryo EMP Blast',
    shortDesc: 'Stuns and freezes all hostile towers and marching troops for 7 seconds',
    key: 'W',
    maxCooldown: 38,
    currentCooldown: 0,
    ready: true,
    color: '#06b6d4',
    iconName: 'Zap',
  },
  heal: {
    type: 'heal',
    name: 'Nanite Base Repair',
    shortDesc: 'Restores +25 garrison units and repairs all player-controlled outposts',
    key: 'E',
    maxCooldown: 28,
    currentCooldown: 0,
    ready: true,
    color: '#10b981',
    iconName: 'Heart',
  },
  rally: {
    type: 'rally',
    name: 'Vanguard Overcharge Rally',
    shortDesc: 'Grants +100% supersonic marching speed and shields all troops for 6 seconds',
    key: 'R',
    maxCooldown: 42,
    currentCooldown: 0,
    ready: true,
    color: '#f59e0b',
    iconName: 'Flag',
  },
};

export {
  ADMOB_APP_NAME,
  ADMOB_APP_ID,
  ADMOB_AD_UNITS,
  REVENUE_SHARE_RATE,
  MINIMUM_PAYOUT_USD,
  DEFAULT_ADMOB_CONFIG,
} from '../config/admobConfig';

export const UNIT_BASE_SPEED = 145; // pixels per sec
export const UNIT_RADIUS = 5;
export const FORGE_SPEED_BOOST = 1.35;
export const FORGE_SPAWN_BOOST = 1.25;

export const SCREEN_SHAKE_DECAY = 0.90;
export const NEUTRAL_REGEN_RATE = 0.15;

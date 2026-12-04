import { LevelConfig, Faction, TowerType, LevelTowerConfig } from '../types/game';

export const CAMPAIGN_LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'First Contact',
    subtitle: 'Tactical Basics',
    description: 'Establish control. Drag from your cyan tower to claim the abandoned outpost, then overwhelm the crimson base.',
    aiFactions: ['enemy'],
    difficulty: 'easy',
    targetTimeSeconds: 25,
    mechanicHint: 'Drag from your tower to target tower to send troops! Upgrade with "U".',
    towers: [
      { id: 't1', x: 0.2, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.5, y: 0.35, type: 'barracks', owner: 'neutral', initialUnits: 8, level: 1 },
      { id: 't3', x: 0.5, y: 0.65, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't4', x: 0.8, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
    ],
  },
  {
    id: 2,
    name: 'The Crossroads',
    subtitle: 'Twin Expansion',
    description: 'Capture the neutral towers in the center before the enemy expands their dominion.',
    aiFactions: ['enemy'],
    difficulty: 'easy',
    targetTimeSeconds: 35,
    mechanicHint: 'You can drag across multiple towers to coordinate multi-tower assaults!',
    towers: [
      { id: 't1', x: 0.18, y: 0.3, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't2', x: 0.18, y: 0.7, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't3', x: 0.5, y: 0.28, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't4', x: 0.5, y: 0.72, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't5', x: 0.5, y: 0.5, type: 'barracks', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't6', x: 0.82, y: 0.3, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
      { id: 't7', x: 0.82, y: 0.7, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
    ],
  },
  {
    id: 3,
    name: 'Defense Spires',
    subtitle: 'Lethal Turret Technology',
    description: 'Turret towers zap enemy troops passing within range. Seize the central spire!',
    aiFactions: ['enemy'],
    difficulty: 'easy',
    targetTimeSeconds: 40,
    mechanicHint: 'Turret towers automatically target and blast marching enemy soldiers.',
    towers: [
      { id: 't1', x: 0.2, y: 0.35, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.2, y: 0.65, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't3', x: 0.5, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 14, level: 1 },
      { id: 't4', x: 0.5, y: 0.2, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't5', x: 0.5, y: 0.8, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't6', x: 0.8, y: 0.35, type: 'barracks', owner: 'enemy', initialUnits: 22, level: 1 },
      { id: 't7', x: 0.8, y: 0.65, type: 'barracks', owner: 'enemy', initialUnits: 22, level: 1 },
    ],
  },
  {
    id: 4,
    name: 'Tri-Force Conflict',
    subtitle: 'Three-Faction War',
    description: 'The Void Swarm (Purple) enters the arena. Let your rivals weaken each other before striking!',
    aiFactions: ['enemy', 'enemy2'],
    difficulty: 'medium',
    targetTimeSeconds: 50,
    mechanicHint: 'Mid-field clashes: When opposing troop streams collide, units annihilate each other.',
    towers: [
      { id: 't1', x: 0.2, y: 0.75, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.8, y: 0.75, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't3', x: 0.5, y: 0.22, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1 },
      { id: 't4', x: 0.5, y: 0.55, type: 'fortress', owner: 'neutral', initialUnits: 18, level: 1 },
      { id: 't5', x: 0.32, y: 0.42, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't6', x: 0.68, y: 0.42, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
    ],
  },
  {
    id: 5,
    name: 'The Choke Point',
    subtitle: 'Bastion Fortresses',
    description: 'A heavily armored fortress blocks the central bridge. Fortresses have massive defense resistance.',
    aiFactions: ['enemy'],
    difficulty: 'medium',
    targetTimeSeconds: 45,
    mechanicHint: 'Fortresses reduce damage from incoming attackers. Upgrade your towers before storming it!',
    towers: [
      { id: 't1', x: 0.15, y: 0.25, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't2', x: 0.15, y: 0.75, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't3', x: 0.3, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 15, level: 1 },
      { id: 't4', x: 0.5, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 24, level: 2 },
      { id: 't5', x: 0.7, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
      { id: 't6', x: 0.85, y: 0.25, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't7', x: 0.85, y: 0.75, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
    ],
  },
  {
    id: 6,
    name: 'Forge of War',
    subtitle: 'Speed & Production Booster',
    description: 'Nexus Forges boost your unit travel speed by 35% and spawn rate across all towers.',
    aiFactions: ['enemy'],
    difficulty: 'medium',
    targetTimeSeconds: 45,
    mechanicHint: 'Capture the Forge in the center to give your entire army a tactical speed boost!',
    towers: [
      { id: 't1', x: 0.18, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.28, y: 0.25, type: 'barracks', owner: 'player', initialUnits: 15, level: 1 },
      { id: 't3', x: 0.5, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't4', x: 0.5, y: 0.2, type: 'turret', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't5', x: 0.5, y: 0.8, type: 'turret', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't6', x: 0.72, y: 0.75, type: 'barracks', owner: 'enemy', initialUnits: 15, level: 1 },
      { id: 't7', x: 0.82, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
    ],
  },
  {
    id: 7,
    name: 'Flank & Pincer',
    subtitle: 'Strategic Maneuvering',
    description: 'The enemy commands a reinforced bastion in the center. Use coordinated multi-flank attacks.',
    aiFactions: ['enemy'],
    difficulty: 'hard',
    targetTimeSeconds: 50,
    mechanicHint: 'Press "A" or click "Select All" to coordinate all your towers in a single devastating strike!',
    towers: [
      { id: 't1', x: 0.18, y: 0.2, type: 'barracks', owner: 'player', initialUnits: 22, level: 1 },
      { id: 't2', x: 0.18, y: 0.8, type: 'barracks', owner: 'player', initialUnits: 22, level: 1 },
      { id: 't3', x: 0.35, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't4', x: 0.55, y: 0.5, type: 'fortress', owner: 'enemy', initialUnits: 35, level: 2 },
      { id: 't5', x: 0.75, y: 0.2, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
      { id: 't6', x: 0.75, y: 0.8, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
    ],
  },
  {
    id: 8,
    name: 'The Symmetrical Ring',
    subtitle: 'Circular Tactical Grid',
    description: 'Eight outer satellite towers revolve around two high-level power nodes.',
    aiFactions: ['enemy', 'enemy2'],
    difficulty: 'hard',
    targetTimeSeconds: 60,
    mechanicHint: 'Hold the center nodes to dominate reinforcement lines.',
    towers: [
      { id: 't1', x: 0.15, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.28, y: 0.25, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't3', x: 0.28, y: 0.75, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't4', x: 0.44, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 18, level: 2 },
      { id: 't5', x: 0.56, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 18, level: 2 },
      { id: 't6', x: 0.72, y: 0.25, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't7', x: 0.72, y: 0.75, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1 },
      { id: 't8', x: 0.85, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 20, level: 1 },
    ],
  },
  {
    id: 9,
    name: 'Siege of the Citadel',
    subtitle: 'Deep Penetration',
    description: 'Assault an enemy fortified sector with overlapping turret defenses.',
    aiFactions: ['enemy'],
    difficulty: 'hard',
    targetTimeSeconds: 55,
    mechanicHint: 'Upgrading your towers to Level 3 gives massive troop capacity and hyper spawn rates.',
    towers: [
      { id: 't1', x: 0.15, y: 0.3, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.15, y: 0.7, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't3', x: 0.35, y: 0.3, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't4', x: 0.35, y: 0.7, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't5', x: 0.6, y: 0.5, type: 'turret', owner: 'enemy', initialUnits: 25, level: 2 },
      { id: 't6', x: 0.82, y: 0.3, type: 'fortress', owner: 'enemy', initialUnits: 35, level: 2 },
      { id: 't7', x: 0.82, y: 0.7, type: 'barracks', owner: 'enemy', initialUnits: 30, level: 2 },
    ],
  },
  {
    id: 10,
    name: 'Four Corners of War',
    subtitle: 'Quad Battle Royale',
    description: 'Four factions clash for supreme territorial control! Cyan, Crimson, Void, and Solar.',
    aiFactions: ['enemy', 'enemy2', 'enemy3'],
    difficulty: 'expert',
    targetTimeSeconds: 70,
    mechanicHint: 'Toggle dispatch to 50% or 25% with keys 1-4 to conserve defense garrison.',
    towers: [
      { id: 't1', x: 0.15, y: 0.2, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.85, y: 0.2, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't3', x: 0.15, y: 0.8, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1 },
      { id: 't4', x: 0.85, y: 0.8, type: 'barracks', owner: 'enemy3', initialUnits: 25, level: 1 },
      { id: 't5', x: 0.5, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 20, level: 2 },
      { id: 't6', x: 0.35, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't7', x: 0.65, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't8', x: 0.5, y: 0.25, type: 'fortress', owner: 'neutral', initialUnits: 18, level: 1 },
      { id: 't9', x: 0.5, y: 0.75, type: 'fortress', owner: 'neutral', initialUnits: 18, level: 1 },
    ],
  },
  {
    id: 11,
    name: 'Laser Alley',
    subtitle: 'Corridor of Fire',
    description: 'Three neutral turrets guard the centerline. The player who claims them controls the skies.',
    aiFactions: ['enemy'],
    difficulty: 'hard',
    targetTimeSeconds: 50,
    mechanicHint: 'Passing near enemy turrets causes rapid troop casualties. Plan your march lines carefully.',
    towers: [
      { id: 't1', x: 0.15, y: 0.2, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.15, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't3', x: 0.15, y: 0.8, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't4', x: 0.5, y: 0.25, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't5', x: 0.5, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 20, level: 2 },
      { id: 't6', x: 0.5, y: 0.75, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't7', x: 0.85, y: 0.2, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't8', x: 0.85, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't9', x: 0.85, y: 0.8, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
    ],
  },
  {
    id: 12,
    name: 'Speed Blitz',
    subtitle: 'Hyper Sonic Warfare',
    description: 'All units move at hyper speed on this compact tactical matrix. Fast reflexes win.',
    aiFactions: ['enemy', 'enemy2'],
    difficulty: 'expert',
    targetTimeSeconds: 45,
    mechanicHint: 'Keep expanding without pause. Reaction time is everything.',
    towers: [
      { id: 't1', x: 0.15, y: 0.5, type: 'forge', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.32, y: 0.3, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't3', x: 0.32, y: 0.7, type: 'barracks', owner: 'neutral', initialUnits: 10, level: 1 },
      { id: 't4', x: 0.5, y: 0.3, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't5', x: 0.5, y: 0.7, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't6', x: 0.68, y: 0.3, type: 'barracks', owner: 'enemy', initialUnits: 20, level: 1 },
      { id: 't7', x: 0.68, y: 0.7, type: 'barracks', owner: 'enemy2', initialUnits: 20, level: 1 },
      { id: 't8', x: 0.85, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 18, level: 1 },
    ],
  },
  {
    id: 13,
    name: 'Under Pressure',
    subtitle: 'Asymmetric Defense',
    description: 'You start with one isolated outpost against two entrenched hostile garrisons. Break out!',
    aiFactions: ['enemy', 'enemy2'],
    difficulty: 'expert',
    targetTimeSeconds: 65,
    mechanicHint: 'Upgrade your starter tower immediately to build garrison capacity and withstand the storm.',
    towers: [
      { id: 't1', x: 0.15, y: 0.5, type: 'fortress', owner: 'player', initialUnits: 35, level: 2 },
      { id: 't2', x: 0.35, y: 0.3, type: 'turret', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't3', x: 0.35, y: 0.7, type: 'turret', owner: 'neutral', initialUnits: 12, level: 1 },
      { id: 't4', x: 0.55, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 18, level: 1 },
      { id: 't5', x: 0.8, y: 0.25, type: 'barracks', owner: 'enemy', initialUnits: 28, level: 2 },
      { id: 't6', x: 0.8, y: 0.75, type: 'barracks', owner: 'enemy2', initialUnits: 28, level: 2 },
      { id: 't7', x: 0.9, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 15, level: 1 },
    ],
  },
  {
    id: 14,
    name: 'Twin Bastions',
    subtitle: 'Fortress Warfare',
    description: 'Two fortified battle groups separated by a no-man land of spires and forges.',
    aiFactions: ['enemy'],
    difficulty: 'expert',
    targetTimeSeconds: 60,
    mechanicHint: 'Focus fire from multiple nodes to overwhelm high defense fortresses.',
    towers: [
      { id: 't1', x: 0.15, y: 0.25, type: 'fortress', owner: 'player', initialUnits: 30, level: 1 },
      { id: 't2', x: 0.15, y: 0.75, type: 'fortress', owner: 'player', initialUnits: 30, level: 1 },
      { id: 't3', x: 0.35, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't4', x: 0.5, y: 0.2, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't5', x: 0.5, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 20, level: 1 },
      { id: 't6', x: 0.5, y: 0.8, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't7', x: 0.65, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1 },
      { id: 't8', x: 0.85, y: 0.25, type: 'fortress', owner: 'enemy', initialUnits: 35, level: 2 },
      { id: 't9', x: 0.85, y: 0.75, type: 'fortress', owner: 'enemy', initialUnits: 35, level: 2 },
    ],
  },
  {
    id: 15,
    name: 'The Serpent Gauntlet',
    subtitle: 'Narrow Passages',
    description: 'A winding chain of interconnected towers. Sever the enemy supply lines to triumph.',
    aiFactions: ['enemy', 'enemy2'],
    difficulty: 'expert',
    targetTimeSeconds: 75,
    mechanicHint: 'Cutting off the central node deprives distant enemy towers of reinforcements.',
    towers: [
      { id: 't1', x: 0.12, y: 0.25, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't2', x: 0.24, y: 0.65, type: 'barracks', owner: 'player', initialUnits: 20, level: 1 },
      { id: 't3', x: 0.38, y: 0.35, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't4', x: 0.5, y: 0.75, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't5', x: 0.62, y: 0.35, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1 },
      { id: 't6', x: 0.76, y: 0.65, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1 },
      { id: 't7', x: 0.88, y: 0.25, type: 'fortress', owner: 'enemy', initialUnits: 30, level: 2 },
      { id: 't8', x: 0.5, y: 0.18, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1 },
    ],
  },
  {
    id: 16,
    name: 'Titan Nexus',
    subtitle: 'The Grand Final',
    description: 'The supreme test of tactical mastery. Conquer all factions and ascend as the undisputed Hegemon!',
    aiFactions: ['enemy', 'enemy2', 'enemy3'],
    difficulty: 'expert',
    targetTimeSeconds: 90,
    mechanicHint: 'Upgrade your towers to Level 4 for legendary Omega power!',
    towers: [
      { id: 't1', x: 0.12, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 30, level: 2 },
      { id: 't2', x: 0.25, y: 0.25, type: 'fortress', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't3', x: 0.25, y: 0.75, type: 'barracks', owner: 'player', initialUnits: 25, level: 1 },
      { id: 't4', x: 0.5, y: 0.5, type: 'forge', owner: 'neutral', initialUnits: 30, level: 2 },
      { id: 't5', x: 0.4, y: 0.25, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't6', x: 0.4, y: 0.75, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't7', x: 0.6, y: 0.25, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't8', x: 0.6, y: 0.75, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1 },
      { id: 't9', x: 0.75, y: 0.25, type: 'barracks', owner: 'enemy', initialUnits: 30, level: 2 },
      { id: 't10', x: 0.75, y: 0.75, type: 'barracks', owner: 'enemy2', initialUnits: 30, level: 2 },
      { id: 't11', x: 0.88, y: 0.5, type: 'fortress', owner: 'enemy3', initialUnits: 35, level: 2 },
    ],
  },
];

export interface SkirmishOptions {
  size: 'small' | 'medium' | 'large';
  aiCount: 1 | 2 | 3;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface AIGeneratorOptions {
  archetype: 'tournament' | 'chokepoint' | 'king_of_hill' | 'archipelago';
  elevationProfile: 'flat' | 'tiered' | 'peaks';
  weather: 'clear' | 'rain_storm' | 'solar_flare' | 'blizzard' | 'sandstorm';
  aiPersonality: 'rush' | 'turtle' | 'balanced';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
}

export function generateAIAssistedLevel(options: AIGeneratorOptions): LevelConfig {
  const seedNum = Math.floor(1000 + Math.random() * 9000);
  const towers: LevelTowerConfig[] = [];
  const aiFactions: Faction[] = ['enemy', 'enemy2'];

  if (options.archetype === 'tournament') {
    // Symmetrical 10-node tournament matrix
    towers.push(
      { id: 'ai_1', x: 0.15, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_2', x: 0.28, y: 0.28, type: 'turret', owner: 'neutral', initialUnits: 14, level: 1, elevation: 1 },
      { id: 'ai_3', x: 0.28, y: 0.72, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1, elevation: 0 },
      { id: 'ai_4', x: 0.44, y: 0.4, type: 'forge', owner: 'neutral', initialUnits: 18, level: 2, elevation: 1 },
      { id: 'ai_5', x: 0.56, y: 0.6, type: 'turret', owner: 'neutral', initialUnits: 18, level: 2, elevation: 1 },
      { id: 'ai_6', x: 0.72, y: 0.28, type: 'barracks', owner: 'neutral', initialUnits: 12, level: 1, elevation: 0 },
      { id: 'ai_7', x: 0.72, y: 0.72, type: 'turret', owner: 'neutral', initialUnits: 14, level: 1, elevation: 1 },
      { id: 'ai_8', x: 0.85, y: 0.5, type: 'barracks', owner: 'enemy', initialUnits: 28, level: 1, elevation: 0 },
      { id: 'ai_9', x: 0.5, y: 0.18, type: 'fortress', owner: 'enemy2', initialUnits: 25, level: 1, elevation: 2 },
      { id: 'ai_10', x: 0.5, y: 0.82, type: 'barracks', owner: 'neutral', initialUnits: 15, level: 1, elevation: 0 }
    );
  } else if (options.archetype === 'king_of_hill') {
    // High Ground central summit fortress
    towers.push(
      { id: 'ai_1', x: 0.14, y: 0.25, type: 'barracks', owner: 'player', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_2', x: 0.14, y: 0.75, type: 'barracks', owner: 'player', initialUnits: 20, level: 1, elevation: 0 },
      { id: 'ai_3', x: 0.35, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1, elevation: 1 },
      { id: 'ai_4', x: 0.5, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 35, level: 2, elevation: 2, specialization: 'support_shield' },
      { id: 'ai_5', x: 0.65, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 16, level: 1, elevation: 1 },
      { id: 'ai_6', x: 0.86, y: 0.25, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_7', x: 0.86, y: 0.75, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_8', x: 0.5, y: 0.2, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1, elevation: 1 },
      { id: 'ai_9', x: 0.5, y: 0.8, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1, elevation: 1 }
    );
  } else if (options.archetype === 'chokepoint') {
    // Valley Canyon Pass
    towers.push(
      { id: 'ai_1', x: 0.14, y: 0.5, type: 'barracks', owner: 'player', initialUnits: 30, level: 1, elevation: 0 },
      { id: 'ai_2', x: 0.26, y: 0.28, type: 'turret', owner: 'player', initialUnits: 15, level: 1, elevation: 1 },
      { id: 'ai_3', x: 0.26, y: 0.72, type: 'barracks', owner: 'player', initialUnits: 15, level: 1, elevation: 0 },
      { id: 'ai_4', x: 0.44, y: 0.5, type: 'fortress', owner: 'neutral', initialUnits: 24, level: 2, elevation: 1 },
      { id: 'ai_5', x: 0.56, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 20, level: 2, elevation: 2, specialization: 'turret_sniper' },
      { id: 'ai_6', x: 0.74, y: 0.28, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_7', x: 0.74, y: 0.72, type: 'turret', owner: 'enemy', initialUnits: 20, level: 1, elevation: 1 },
      { id: 'ai_8', x: 0.86, y: 0.5, type: 'fortress', owner: 'enemy', initialUnits: 32, level: 2, elevation: 0 }
    );
  } else {
    // Archipelago Web
    towers.push(
      { id: 'ai_1', x: 0.12, y: 0.35, type: 'barracks', owner: 'player', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_2', x: 0.24, y: 0.68, type: 'barracks', owner: 'player', initialUnits: 20, level: 1, elevation: 0 },
      { id: 'ai_3', x: 0.38, y: 0.35, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1, elevation: 1 },
      { id: 'ai_4', x: 0.5, y: 0.5, type: 'turret', owner: 'neutral', initialUnits: 20, level: 1, elevation: 1, specialization: 'turret_gatling' },
      { id: 'ai_5', x: 0.62, y: 0.65, type: 'forge', owner: 'neutral', initialUnits: 15, level: 1, elevation: 1 },
      { id: 'ai_6', x: 0.76, y: 0.35, type: 'barracks', owner: 'enemy', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_7', x: 0.88, y: 0.68, type: 'barracks', owner: 'enemy2', initialUnits: 25, level: 1, elevation: 0 },
      { id: 'ai_8', x: 0.5, y: 0.18, type: 'turret', owner: 'neutral', initialUnits: 15, level: 1, elevation: 2 }
    );
  }

  // Apply elevation distribution overrides if flat or peaks
  if (options.elevationProfile === 'flat') {
    towers.forEach(t => (t.elevation = 0));
  } else if (options.elevationProfile === 'peaks') {
    towers.forEach((t, i) => {
      if (i % 2 === 0) t.elevation = 2;
    });
  }

  const archetypeNames = {
    tournament: 'Tournament Arena',
    chokepoint: 'Iron Gate Chokepoint',
    king_of_hill: 'Summit Citadel',
    archipelago: 'Archipelago Web',
  };

  return {
    id: 10000 + seedNum,
    name: `Sector AI-${seedNum}: ${archetypeNames[options.archetype]}`,
    subtitle: `${options.archetype.toUpperCase()} • ${options.weather.toUpperCase()} WEATHER`,
    description: `Procedurally compiled tactical matrix. AI personality: ${options.aiPersonality.toUpperCase()}. Leverage High Ground elevation and unit counters to break through.`,
    towers,
    aiFactions,
    difficulty: options.difficulty,
    targetTimeSeconds: 55,
    weather: options.weather,
    mechanicHint: `High Ground grant +35-70% attack range. Counter hostile unit types carefully!`,
  };
}

export function generateSkirmishLevel(options: SkirmishOptions): LevelConfig {
  const towerCount = options.size === 'small' ? 7 : options.size === 'medium' ? 10 : 14;
  const towers: LevelTowerConfig[] = [];
  const minDistance = options.size === 'small' ? 0.22 : options.size === 'medium' ? 0.18 : 0.15;

  const factions: Faction[] = ['player'];
  if (options.aiCount >= 1) factions.push('enemy');
  if (options.aiCount >= 2) factions.push('enemy2');
  if (options.aiCount >= 3) factions.push('enemy3');

  // Spawn positions
  const positions: { x: number; y: number }[] = [];
  let attempts = 0;
  while (positions.length < towerCount && attempts < 2000) {
    attempts++;
    const x = 0.12 + Math.random() * 0.76;
    const y = 0.15 + Math.random() * 0.70;
    const tooClose = positions.some(p => {
      const dx = p.x - x;
      const dy = p.y - y;
      return Math.sqrt(dx * dx + dy * dy) < minDistance;
    });
    if (!tooClose) {
      positions.push({ x, y });
    }
  }

  // Sort positions roughly by x coordinate so factions can have reasonable starting territory
  positions.sort((a, b) => a.x - b.x);

  // Assign player to the leftmost position
  const playerPos = positions[0];
  towers.push({
    id: 's_0',
    x: playerPos.x,
    y: playerPos.y,
    type: 'barracks',
    owner: 'player',
    initialUnits: 25,
    level: 1,
  });

  // Assign AI factions to distinct corners/positions
  const remaining = positions.slice(1);
  const aiTowers: number[] = [];

  if (options.aiCount === 1) {
    aiTowers.push(remaining.length - 1); // Rightmost
  } else if (options.aiCount === 2) {
    aiTowers.push(remaining.length - 1);
    aiTowers.push(Math.floor(remaining.length * 0.6));
  } else {
    aiTowers.push(remaining.length - 1);
    aiTowers.push(Math.floor(remaining.length * 0.66));
    aiTowers.push(Math.floor(remaining.length * 0.33));
  }

  const types: TowerType[] = ['barracks', 'barracks', 'fortress', 'turret', 'forge'];

  remaining.forEach((pos, idx) => {
    let owner: Faction = 'neutral';
    let initialUnits = 8 + Math.floor(Math.random() * 12);
    let level = 1;

    const aiIdx = aiTowers.indexOf(idx);
    if (aiIdx !== -1) {
      owner = factions[aiIdx + 1];
      initialUnits = 25;
    }

    const type = owner !== 'neutral' ? 'barracks' : types[Math.floor(Math.random() * types.length)];
    if (type === 'fortress') initialUnits += 5;

    towers.push({
      id: `s_${idx + 1}`,
      x: pos.x,
      y: pos.y,
      type,
      owner,
      initialUnits,
      level,
    });
  });

  const aiFactions = factions.filter(f => f !== 'player');

  return {
    id: 9999,
    name: `Skirmish: ${options.size.toUpperCase()}`,
    subtitle: `${aiFactions.length} AI Opponents (${options.difficulty.toUpperCase()})`,
    description: 'Custom randomized tactical sector battle.',
    towers,
    aiFactions,
    difficulty: options.difficulty,
    targetTimeSeconds: 60,
    mechanicHint: 'Dominate the map through swift upgrades and strategic choke holds.',
  };
}

export type Faction = 'player' | 'enemy' | 'enemy2' | 'enemy3' | 'neutral';

export type TowerType =
  | 'barracks'
  | 'fortress'
  | 'turret'
  | 'forge';

export type TowerSpecialization =
  | 'none'
  | 'turret_gatling'
  | 'turret_sniper'
  | 'turret_mortar'
  | 'barracks_infantry'
  | 'barracks_armored'
  | 'barracks_air'
  | 'support_shield'
  | 'support_supply'
  | 'support_radar';

export type UnitClass = 'infantry' | 'armored' | 'air';

export type ElevationLevel = 0 | 1 | 2; // 0 = Lowland, 1 = Plateau, 2 = High Peak

export type WeatherType = 'clear' | 'rain_storm' | 'solar_flare' | 'blizzard' | 'sandstorm';

export interface WeatherEffect {
  type: WeatherType;
  name: string;
  desc: string;
  speedMultiplier: number;
  spawnMultiplier: number;
  turretRangeMultiplier: number;
  defenseMultiplier: number;
  icon: string;
  color: string;
}

export type CommanderPowerType = 'airstrike' | 'emp' | 'heal' | 'rally';

export interface CommanderPowerConfig {
  type: CommanderPowerType;
  name: string;
  shortDesc: string;
  key: 'Q' | 'W' | 'E' | 'R';
  maxCooldown: number;
  currentCooldown: number;
  ready: boolean;
  color: string;
  iconName: string;
}

export interface FactionConfig {
  name: string;
  primaryColor: string;
  glowColor: string;
  secondaryColor: string;
  accentColor: string;
  unitColor: string;
  flagEmoji: string;
}

export interface Tower {
  id: string;
  x: number; // 0 to 1 normalized map coordinate or canvas x
  y: number; // 0 to 1 normalized map coordinate or canvas y
  radius: number;
  type: TowerType;
  specialization: TowerSpecialization;
  owner: Faction;
  units: number;
  maxUnits: number;
  level: number; // 1 to 4
  spawnRate: number; // units per second
  defenseMultiplier: number;
  upgradeCost: number;
  isUpgrading: boolean;
  upgradeProgress: number; // 0 to 1
  elevation: ElevationLevel;
  supplyConnected: boolean; // Supply Line mechanics
  supplyBoost: number;
  producedUnitClass: UnitClass;
  lastFireTime?: number; // for turret attack cooldown
  turretAngle?: number;
  pulseScale?: number;
  flashTimer?: number;
  shakeOffset?: { x: number; y: number };
  selected?: boolean;
}

export interface Unit {
  id: string;
  x: number;
  y: number;
  sourceTowerId: string;
  targetTowerId: string;
  owner: Faction;
  unitClass: UnitClass;
  speed: number;
  size: number;
  alive: boolean;
  progress: number; // 0 to 1
  totalDistance: number;
  angle: number;
  wobblePhase: number;
  wobbleOffset: number;
  trail: { x: number; y: number }[];
  health: number;
  maxHealth: number;
  elevation: ElevationLevel;
}

export interface Projectile {
  id: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  targetUnitId: string;
  speed: number;
  damage: number;
  splashRadius?: number;
  color: string;
  alive: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vz?: number;
  z?: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  type: 'spark' | 'smoke' | 'ring' | 'star' | 'upgrade' | 'laser' | 'rain' | 'snow' | 'emp' | 'heal';
  currentRadius?: number;
  maxRadius?: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
  scale: number;
}

export interface LevelTowerConfig {
  id: string;
  x: number; // 0.0 to 1.0
  y: number; // 0.0 to 1.0
  type: TowerType;
  owner: Faction;
  initialUnits: number;
  level?: number;
  specialization?: TowerSpecialization;
  elevation?: ElevationLevel;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  description: string;
  towers: LevelTowerConfig[];
  aiFactions: Faction[];
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  targetTimeSeconds: number; // 3-star threshold
  mechanicHint?: string;
  weather?: WeatherType;
}

export interface GameStats {
  timeElapsed: number;
  playerUnitsSent: number;
  enemyUnitsKilled: number;
  playerUnitsLost: number;
  towersCaptured: number;
  towersLost: number;
  upgradesPerformed: number;
  score: number;
  starsEarned: number;
  baseScore?: number;
  timeBonus?: number;
  territoryBonus?: number;
  combatBonus?: number;
  upgradeBonus?: number;
  casualtyPenalty?: number;
  infantryKills?: number;
  armorKills?: number;
  airKills?: number;
  powersUsed?: number;
  supplyEfficiency?: number;
}

export interface HighScoreEntry {
  id: string;
  score: number;
  levelName: string;
  levelId: number;
  stars: number;
  date: string;
  timeSeconds: number;
}

export type AuthProvider = 'guest' | 'google' | 'facebook' | 'apple';

export interface ConnectedProviderInfo {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  connectedAt: string;
}

export interface UserProfile {
  id: string;
  callsign: string;
  avatar: string;
  title: string;
  connectedProviders: {
    google?: ConnectedProviderInfo;
    facebook?: ConnectedProviderInfo;
    apple?: ConnectedProviderInfo;
  };
  lastSyncedAt: string;
  cloudSyncEnabled: boolean;
}

export type PowerUpType = 'reinforce' | 'haste' | 'shield' | 'airstrike' | 'freeze';

export interface PermanentUpgrades {
  foundations: number;       // Tier 0 to 3: +15% starting troops & max capacity per tier
  vanguardTraining: number;  // Tier 0 to 3: +15% troop marching speed & clash power per tier
  automatedAssembly: number; // Tier 0 to 3: +25% base unit spawn speed per tier
  targetingCores: number;    // Tier 0 to 3: +30% turret blast range & damage per tier
  warTreasury: number;       // Tier 0 to 3: +35% gold coins earned per tier
}

// Replay Recording & Playback types
export interface ReplayTickEvent {
  tick: number;
  timestamp: number;
  type: 'dispatch' | 'capture' | 'upgrade' | 'specialize' | 'power' | 'weather';
  data: any;
}

export interface ReplayMatch {
  id: string;
  title: string;
  levelId: number;
  levelName: string;
  date: string;
  duration: number;
  result: 'victory' | 'defeat';
  score: number;
  stars: number;
  initialTowers: LevelTowerConfig[];
  events: ReplayTickEvent[];
}

// AdMob Ad Formats
export type AdFormat =
  | 'app_open'
  | 'banner'
  | 'interstitial'
  | 'rewarded'
  | 'rewarded_interstitial'
  | 'native';

// Ad Event Record for Player-Linked Ad Tracking
export interface AdEventRecord {
  id: string;
  playerId: string;
  sessionId: string;
  format: AdFormat;
  adUnitId: string;
  grossRevenueUsd: number;
  playerShareUsd: number; // 10%
  status: 'pending' | 'verified' | 'rejected';
  completed: boolean;
  timestamp: number;
  dateStr: string;
  rewardType?: string;
  rewardAmount?: number;
  verificationHash?: string;
}

// Ledger entry for player earnings
export interface EarningsLedgerEntry {
  id: string;
  playerId: string;
  adEventId?: string;
  description: string;
  format?: AdFormat;
  amountGrossUsd: number;
  amountShareUsd: number;
  status: 'pending' | 'verified' | 'paid';
  timestamp: number;
  dateStr: string;
}

// Payout Request
export interface PayoutRequest {
  id: string;
  playerId: string;
  playerEmail?: string;
  amountUsd: number;
  method: 'paypal' | 'crypto_usdc' | 'bank_wire' | 'gift_card';
  destinationAccount: string;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt: string;
  completedAt?: string;
  adminNotes?: string;
  transactionRef?: string;
}

// Social Media Links Configuration
export interface SocialMediaLinks {
  facebook: string;
  instagram: string;
  youtube: string;
  website: string;
  discord?: string;
}

// Dynamic Admin Configuration (editable in Admin Panel)
export interface AdminAppConfig {
  supportEmail: string;
  adminNotificationEmail: string;
  socialLinks: SocialMediaLinks;
  adSenseClientId: string;
  adminPin: string;
  emailNotificationsEnabled: boolean;
  lastUpdated: string;
}

// Player Support & Contact Ticket
export interface SupportTicket {
  id: string;
  playerId: string;
  playerName: string;
  playerEmail: string;
  category: 'general' | 'bug' | 'payout' | 'account' | 'feedback';
  subject: string;
  message: string;
  timestamp: number;
  dateStr: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
}

// Real-Time Admin Activity & Security Log
export interface ActivityLogEntry {
  id: string;
  type: 'login' | 'withdrawal' | 'support_ticket' | 'admin_action' | 'cheat_warning';
  title: string;
  details: string;
  timestamp: number;
  dateStr: string;
  playerId?: string;
  emailNotified?: boolean;
}

// Per-Player Wallet and 10% Revenue Share State
export interface PlayerWallet {
  playerId: string;
  totalAdsWatched: number;
  totalGrossRevenueUsd: number;
  totalEarnedShareUsd: number; // Lifetime 10%
  availableBalanceUsd: number; // Verified, available for withdrawal
  pendingBalanceUsd: number;   // In cooldown/anti-fraud verification queue
  totalWithdrawnUsd: number;
  adCountByFormat: Record<AdFormat, number>;
  earningsLedger: EarningsLedgerEntry[];
  payoutRequests: PayoutRequest[];
  lastAdWatchedTimestamp?: number;
  lastAppOpenTimestamp?: number;
  lastInterstitialTimestamp?: number;
}

// AdMob Configuration & Tracking
export interface AdMobConfig {
  appName: string;
  appId: string;
  bannerEnabled: boolean;
  interstitialEnabled: boolean;
  rewardedEnabled: boolean;
  rewardedInterstitialEnabled: boolean;
  appOpenEnabled: boolean;
  nativeEnabled: boolean;
  testMode: boolean;
  publisherId: string;
  appOpenAdUnitId: string;
  bannerAdUnitId: string;
  interstitialAdUnitId: string;
  rewardedAdUnitId: string;
  rewardedInterstitialAdUnitId: string;
  nativeAdUnitId: string;
  revenueShareRate: number; // 0.10
  minimumPayoutUsd: number; // 5.00
  totalImpressions: number;
  totalClicks: number;
  estimatedRevenue: number;
}

export interface PlayerProgress {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  levelScores: Record<number, number>;
  highScores: HighScoreEntry[];
  totalTowersCaptured: number;
  totalVictories: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  profile?: UserProfile;
  // Economy & Shop
  gold: number;
  extraLives: number;
  powerUpInventory: Record<PowerUpType, number>;
  permanentUpgrades: PermanentUpgrades;
  // AdMob, Revenue Share & Replays
  adMobConfig: AdMobConfig;
  wallet: PlayerWallet;
  replays: ReplayMatch[];
  // Dynamic Admin Config & Support
  adminConfig: AdminAppConfig;
  supportTickets: SupportTicket[];
  activityLogs: ActivityLogEntry[];
}

export type GameScreen =
  | 'start'
  | 'playing'
  | 'paused'
  | 'victory'
  | 'defeat'
  | 'levelSelect'
  | 'skirmishSetup'
  | 'leaderboard'
  | 'tutorial'
  | 'profile'
  | 'shop'
  | 'practice'
  | 'replays'
  | 'admobSettings'
  | 'wallet'
  | 'admin'
  | 'contact';

export type DispatchPercent = 25 | 50 | 75 | 100;

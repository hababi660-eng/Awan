import {
  Tower,
  Unit,
  Projectile,
  Particle,
  FloatingText,
  Faction,
  LevelConfig,
  GameStats,
  PermanentUpgrades,
  TowerSpecialization,
  UnitClass,
  WeatherType,
  ElevationLevel,
  CommanderPowerType,
  CommanderPowerConfig,
  ReplayTickEvent,
  ReplayMatch,
} from '../types/game';
import {
  TOWER_CONFIGS,
  FACTIONS,
  UNIT_BASE_SPEED,
  UNIT_RADIUS,
  FORGE_SPEED_BOOST,
  FORGE_SPAWN_BOOST,
  SCREEN_SHAKE_DECAY,
  NEUTRAL_REGEN_RATE,
  UNIT_SYNERGY_MATRIX,
  UNIT_CLASS_CONFIGS,
  SPECIALIZATION_CONFIGS,
  ELEVATION_CONFIGS,
  WEATHER_CONFIGS,
  COMMANDER_POWERS,
} from './constants';
import { soundManager } from '../audio/soundManager';

export interface EngineOptions {
  permanentUpgrades?: PermanentUpgrades;
  extraLives?: number;
  onConsumeExtraLife?: () => void;
  onEarnGold?: (amount: number, reason: string) => void;
  isPracticeMode?: boolean;
}

export class GameEngine {
  public towers: Tower[] = [];
  public units: Unit[] = [];
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  public levelConfig: LevelConfig;
  public stats: GameStats;
  public gameSpeed: number = 1.0;
  public isPaused: boolean = false;
  public isGameOver: boolean = false;
  public gameResult: 'victory' | 'defeat' | null = null;
  public trauma: number = 0; // Screen shake trauma 0-1
  public shakeOffset = { x: 0, y: 0 };

  // Mode flags
  public isPracticeMode: boolean = false;

  // Economy & Armory Tech
  public permanentUpgrades: PermanentUpgrades;
  public extraLives: number = 0;
  public onConsumeExtraLife?: () => void;
  public onEarnGold?: (amount: number, reason: string) => void;

  // Active Power-Up Timers (Purchased Store Powers)
  public activeHasteTimer: number = 0;
  public activeShieldTimer: number = 0;
  public activeFreezeTimer: number = 0;
  private ambientGoldTimer: number = 0;

  // Active Commander Powers (Cooldown abilities: Q, W, E, R)
  public commanderPowers: Record<CommanderPowerType, CommanderPowerConfig>;

  // Dynamic Weather System
  public currentWeather: WeatherType = 'clear';
  private weatherCycleTimer: number = 0;

  // Replay Recorder
  public replayEvents: ReplayTickEvent[] = [];
  private currentTick: number = 0;

  private width: number = 1000;
  private height: number = 700;
  private unitIdCounter: number = 0;
  private projectileIdCounter: number = 0;
  private floatIdCounter: number = 0;
  private marchQueue: {
    sourceTowerId: string;
    targetTowerId: string;
    owner: Faction;
    unitClass: UnitClass;
    remaining: number;
    delayTimer: number;
    interval: number;
  }[] = [];

  constructor(
    level: LevelConfig,
    _canvasWidth: number = 1000,
    _canvasHeight: number = 700,
    options?: EngineOptions
  ) {
    this.levelConfig = level;
    this.width = 1000;
    this.height = 700;
    this.isPracticeMode = !!options?.isPracticeMode;
    this.currentWeather = level.weather || 'clear';

    this.permanentUpgrades = options?.permanentUpgrades || {
      foundations: 0,
      vanguardTraining: 0,
      automatedAssembly: 0,
      targetingCores: 0,
      warTreasury: 0,
    };
    this.extraLives = options?.extraLives || 0;
    this.onConsumeExtraLife = options?.onConsumeExtraLife;
    this.onEarnGold = options?.onEarnGold;

    // Clone commander powers cooldown state
    this.commanderPowers = {
      airstrike: { ...COMMANDER_POWERS.airstrike, currentCooldown: 0, ready: true },
      emp: { ...COMMANDER_POWERS.emp, currentCooldown: 0, ready: true },
      heal: { ...COMMANDER_POWERS.heal, currentCooldown: 0, ready: true },
      rally: { ...COMMANDER_POWERS.rally, currentCooldown: 0, ready: true },
    };

    this.stats = {
      timeElapsed: 0,
      playerUnitsSent: 0,
      enemyUnitsKilled: 0,
      playerUnitsLost: 0,
      towersCaptured: 0,
      towersLost: 0,
      upgradesPerformed: 0,
      score: 0,
      starsEarned: 0,
      infantryKills: 0,
      armorKills: 0,
      airKills: 0,
      powersUsed: 0,
      supplyEfficiency: 100,
    };

    this.initTowers();
  }

  public getWidth() {
    return this.width;
  }

  public getHeight() {
    return this.height;
  }

  public setDimensions(_w: number, _h: number) {
    // Virtual arena space is standardized at 1000x700
  }

  public initTowers() {
    this.towers = this.levelConfig.towers.map(tc => {
      const typeCfg = TOWER_CONFIGS[tc.type];
      const level = tc.level || 1;
      const lvlIdx = level - 1;
      const radius = 28 + level * 5;

      const isPlayer = tc.owner === 'player';
      const capBoost = isPlayer ? 1 + (this.permanentUpgrades.foundations || 0) * 0.15 : 1.0;
      const spawnBoost = isPlayer ? 1 + (this.permanentUpgrades.automatedAssembly || 0) * 0.25 : 1.0;

      const spec = tc.specialization || 'none';
      let producedClass: UnitClass = 'infantry';
      if (spec === 'barracks_armored') producedClass = 'armored';
      else if (spec === 'barracks_air') producedClass = 'air';

      const elevation: ElevationLevel = tc.elevation !== undefined ? tc.elevation : 0;

      return {
        id: tc.id,
        x: tc.x * this.width,
        y: tc.y * this.height,
        radius,
        type: tc.type,
        specialization: spec,
        owner: tc.owner,
        units: isPlayer ? Math.round(tc.initialUnits * capBoost) : tc.initialUnits,
        maxUnits: Math.round(typeCfg.capacities[lvlIdx] * capBoost),
        level,
        spawnRate: typeCfg.spawnRates[lvlIdx] * spawnBoost,
        defenseMultiplier: typeCfg.defenseMultiplier[lvlIdx],
        upgradeCost: typeCfg.upgradeCosts[lvlIdx] || 999,
        isUpgrading: false,
        upgradeProgress: 0,
        elevation,
        supplyConnected: true,
        supplyBoost: 1.0,
        producedUnitClass: producedClass,
        lastFireTime: 0,
        turretAngle: 0,
        pulseScale: 1.0,
        flashTimer: 0,
        selected: false,
      };
    });

    this.updateSupplyLines();
  }

  // Supply Line Mechanics: Computes graph connectivity and routes between bases
  public updateSupplyLines() {
    const factions: Faction[] = ['player', 'enemy', 'enemy2', 'enemy3'];

    factions.forEach(faction => {
      const owned = this.towers.filter(t => t.owner === faction);
      if (owned.length === 0) return;

      // Primary hub is the highest-level or earliest-established base or any supply relay
      const hub =
        owned.find(t => t.specialization === 'support_supply') ||
        [...owned].sort((a, b) => b.level - a.level || b.units - a.units)[0];

      if (!hub) return;

      // Breadth-First-Search along distance threshold of 260 simulation units
      const visited = new Set<string>();
      const queue = [hub.id];
      visited.add(hub.id);

      while (queue.length > 0) {
        const currId = queue.shift()!;
        const currTower = owned.find(t => t.id === currId);
        if (!currTower) continue;

        for (const other of owned) {
          if (!visited.has(other.id)) {
            const dist = Math.hypot(currTower.x - other.x, currTower.y - other.y);
            // Has active connection line
            if (dist < 265) {
              visited.add(other.id);
              queue.push(other.id);
            }
          }
        }
      }

      // Apply supply line bonuses or penalties
      owned.forEach(t => {
        const isConnected = visited.has(t.id);
        t.supplyConnected = isConnected;

        if (isConnected) {
          const hasRelay = owned.some(o => o.specialization === 'support_supply');
          t.supplyBoost = hasRelay ? 1.5 : 1.35;
        } else {
          t.supplyBoost = 1.0;
        }
      });
    });
  }

  public addTrauma(amount: number) {
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  public selectTower(id: string, additive: boolean = false) {
    const target = this.towers.find(t => t.id === id);
    if (!target) return;

    if (target.owner !== 'player' && !this.isPracticeMode) {
      return;
    }

    if (!additive) {
      this.towers.forEach(t => {
        if (t.id !== id) t.selected = false;
      });
    }
    target.selected = !target.selected;
    soundManager.playClick();
  }

  public selectAllPlayerTowers() {
    const playerTowers = this.towers.filter(t => t.owner === 'player');
    const allSelected = playerTowers.every(t => t.selected);
    playerTowers.forEach(t => {
      t.selected = !allSelected;
    });
    soundManager.playClick();
  }

  public clearSelection() {
    this.towers.forEach(t => (t.selected = false));
  }

  // Dispatch units from one or more sources to a target
  public dispatchUnits(
    sourceIds: string[],
    targetId: string,
    percent: number = 50,
    factionOverride?: Faction
  ) {
    const target = this.towers.find(t => t.id === targetId);
    if (!target) return;

    let anyDispatched = false;

    sourceIds.forEach(srcId => {
      if (srcId === targetId) return;
      const source = this.towers.find(t => t.id === srcId);
      if (!source) return;

      const owner = factionOverride || source.owner;
      if (owner !== source.owner && !this.isPracticeMode) return;

      const availableUnits = Math.floor(source.units);
      if (availableUnits < 2) return;

      const toSend = Math.max(1, Math.floor(availableUnits * (percent / 100)));
      if (toSend <= 0) return;

      source.units -= toSend;
      source.pulseScale = 0.88;

      if (owner === 'player') {
        this.stats.playerUnitsSent += toSend;
      }

      // Add to marching queue
      this.marchQueue.push({
        sourceTowerId: source.id,
        targetTowerId: target.id,
        owner,
        unitClass: source.producedUnitClass,
        remaining: toSend,
        delayTimer: 0,
        interval: 0.075,
      });

      // Log to replay
      this.recordEvent('dispatch', {
        sourceId: source.id,
        targetId: target.id,
        owner,
        count: toSend,
        unitClass: source.producedUnitClass,
      });

      anyDispatched = true;
    });

    if (anyDispatched) {
      soundManager.playLaunch();
    }
  }

  // Upgrade a tower
  public upgradeTower(towerId: string): boolean {
    const tower = this.towers.find(t => t.id === towerId);
    if (!tower) return false;
    if (tower.level >= 4 || tower.isUpgrading) return false;

    const cost = tower.upgradeCost;
    if (tower.units < cost && !this.isPracticeMode) {
      if (tower.owner === 'player') {
        this.spawnFloatingText(tower.x, tower.y - 30, `NEED ${cost} UNITS!`, '#f87171');
      }
      return false;
    }

    if (!this.isPracticeMode) {
      tower.units -= cost;
    }
    tower.isUpgrading = true;
    tower.upgradeProgress = 0;

    if (tower.owner === 'player') {
      this.stats.upgradesPerformed++;
      this.spawnFloatingText(tower.x, tower.y - 35, 'UPGRADING...', '#38bdf8');
    }

    this.recordEvent('upgrade', { towerId: tower.id, newLevel: tower.level + 1 });
    soundManager.playUpgrade();
    this.createUpgradeParticles(tower.x, tower.y, FACTIONS[tower.owner].primaryColor);
    return true;
  }

  public upgradeSelectedTowers() {
    const selected = this.towers.filter(t => t.owner === 'player' && t.selected);
    if (selected.length === 0) {
      const eligible = this.towers
        .filter(
          t => t.owner === 'player' && t.level < 4 && !t.isUpgrading && t.units >= t.upgradeCost
        )
        .sort((a, b) => b.units - a.units);
      if (eligible.length > 0) {
        this.upgradeTower(eligible[0].id);
      }
      return;
    }
    selected.forEach(t => this.upgradeTower(t.id));
  }

  // Tower Specialization: Branch base structures into specialized roles
  public specializeTower(towerId: string, spec: TowerSpecialization): boolean {
    const tower = this.towers.find(t => t.id === towerId);
    if (!tower) return false;

    const specCfg = SPECIALIZATION_CONFIGS[spec];
    if (!specCfg) return false;

    if (tower.level < specCfg.requiredLevel && !this.isPracticeMode) {
      this.spawnFloatingText(tower.x, tower.y - 35, `REQUIRES LEVEL ${specCfg.requiredLevel}!`, '#f87171');
      return false;
    }

    if (tower.units < specCfg.cost && !this.isPracticeMode) {
      this.spawnFloatingText(tower.x, tower.y - 35, `NEED ${specCfg.cost} UNITS!`, '#f87171');
      return false;
    }

    if (!this.isPracticeMode) {
      tower.units -= specCfg.cost;
    }
    tower.specialization = spec;

    // Apply specialization attributes
    if (specCfg.unitClass) {
      tower.producedUnitClass = specCfg.unitClass;
    }

    if (spec === 'support_shield') {
      tower.defenseMultiplier *= 1.8;
    } else if (spec === 'support_supply') {
      this.updateSupplyLines();
    }

    this.spawnFloatingText(tower.x, tower.y - 45, `${specCfg.name.toUpperCase()} READY!`, specCfg.color);
    soundManager.playUpgrade();
    this.createUpgradeParticles(tower.x, tower.y, specCfg.color);
    this.addTrauma(0.3);

    this.recordEvent('specialize', { towerId: tower.id, specialization: spec });
    return true;
  }

  // Active Commander Powers (Q: Airstrike, W: EMP, E: Heal, R: Rally)
  public useCommanderPower(type: CommanderPowerType, targetTowerId?: string): boolean {
    const power = this.commanderPowers[type];
    if (!power) return false;

    if (!power.ready && !this.isPracticeMode) {
      this.spawnFloatingText(this.width / 2, this.height * 0.35, `${power.name} RECHARGING!`, '#f87171');
      return false;
    }

    let activated = false;

    if (type === 'airstrike') {
      let target = targetTowerId ? this.towers.find(t => t.id === targetTowerId) : null;
      if (!target || target.owner === 'player') {
        const hostiles = this.towers.filter(t => t.owner !== 'player' && t.owner !== 'neutral');
        target = hostiles.sort((a, b) => b.units - a.units)[0] || this.towers.find(t => t.owner === 'neutral');
      }

      if (target) {
        const damage = Math.min(Math.floor(target.units), 30);
        target.units = Math.max(0, target.units - damage);
        target.pulseScale = 0.75;
        target.flashTimer = 0.5;
        this.addTrauma(0.7);
        this.createCaptureShockwave(target.x, target.y, '#ef4444');
        for (let i = 0; i < 28; i++) {
          this.createHitParticles(target.x, target.y, '#f59e0b');
        }
        this.spawnFloatingText(target.x, target.y - 50, `AIRSTRIKE BOMBARDMENT! -${damage}`, '#ef4444');
        activated = true;
      }
    } else if (type === 'emp') {
      this.activeFreezeTimer = 7.0;
      this.addTrauma(0.35);
      this.towers.forEach(t => {
        if (t.owner !== 'player') {
          t.flashTimer = 0.4;
          this.createHitParticles(t.x, t.y, '#06b6d4');
          this.spawnFloatingText(t.x, t.y - 40, 'CRYO EMP DISABLED!', '#a5f3fc');
        }
      });
      activated = true;
    } else if (type === 'heal') {
      const playerTowers = this.towers.filter(t => t.owner === 'player');
      playerTowers.forEach(t => {
        t.units += 25;
        t.pulseScale = 1.35;
        this.createUpgradeParticles(t.x, t.y, '#10b981');
        this.spawnFloatingText(t.x, t.y - 45, '+25 REPAIRED!', '#10b981');
      });
      this.addTrauma(0.2);
      activated = true;
    } else if (type === 'rally') {
      this.activeHasteTimer = 8.0;
      this.activeShieldTimer = 8.0;
      this.addTrauma(0.25);
      this.spawnFloatingText(this.width / 2, this.height * 0.35, 'OVERCHARGE RALLY (2X SPEED & SHIELD)!', '#f59e0b');
      activated = true;
    }

    if (activated) {
      if (!this.isPracticeMode) {
        power.currentCooldown = power.maxCooldown;
        power.ready = false;
      }
      this.stats.powersUsed = (this.stats.powersUsed || 0) + 1;
      soundManager.playPowerUp();
      this.recordEvent('power', { powerType: type });
      return true;
    }

    return false;
  }

  private spawnSingleUnit(
    sourceId: string,
    targetId: string,
    owner: Faction,
    unitClass: UnitClass = 'infantry'
  ) {
    const source = this.towers.find(t => t.id === sourceId);
    const target = this.towers.find(t => t.id === targetId);
    if (!source || !target) return;

    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const totalDist = Math.hypot(dx, dy);
    if (totalDist === 0) return;

    const angle = Math.atan2(dy, dx);
    const startX = source.x + Math.cos(angle) * (source.radius + 2);
    const startY = source.y + Math.sin(angle) * (source.radius + 2);

    // Speed bonus calculations
    const hasForge = this.towers.some(t => t.owner === owner && t.type === 'forge');
    const isPlayer = owner === 'player';
    const trainingBonus = isPlayer ? 1 + (this.permanentUpgrades.vanguardTraining || 0) * 0.15 : 1.0;
    const hasteMultiplier = isPlayer && this.activeHasteTimer > 0 ? 2.0 : 1.0;
    const supplyBonus = source.supplyConnected ? source.supplyBoost : 1.0;

    // Weather speed modifier
    const weatherSpeed = WEATHER_CONFIGS[this.currentWeather]?.speedMultiplier || 1.0;

    // Unit class speed multiplier
    const classSpeed = UNIT_CLASS_CONFIGS[unitClass]?.baseSpeedMultiplier || 1.0;

    // High Ground Downhill vs Uphill speed adjustment
    const elevationDiff = source.elevation - target.elevation;
    const slopeMultiplier = elevationDiff > 0 ? 1.2 : elevationDiff < 0 ? 0.85 : 1.0;

    const speed =
      UNIT_BASE_SPEED *
      (hasForge ? FORGE_SPEED_BOOST : 1.0) *
      trainingBonus *
      hasteMultiplier *
      supplyBonus *
      weatherSpeed *
      classSpeed *
      slopeMultiplier;

    const classHealth = (UNIT_CLASS_CONFIGS[unitClass]?.healthMultiplier || 1.0) * (unitClass === 'armored' ? 2.2 : 1.0);

    const unit: Unit = {
      id: `u_${++this.unitIdCounter}`,
      x: startX,
      y: startY,
      sourceTowerId: source.id,
      targetTowerId: target.id,
      owner,
      unitClass,
      speed,
      size: UNIT_RADIUS,
      alive: true,
      progress: 0,
      totalDistance: totalDist,
      angle,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleOffset: (Math.random() - 0.5) * 14,
      trail: [],
      health: classHealth,
      maxHealth: classHealth,
      elevation: source.elevation,
    };

    this.units.push(unit);
  }

  public update(rawDeltaTime: number) {
    if (this.isPaused || this.isGameOver) return;

    const dt = Math.min(rawDeltaTime, 0.1) * this.gameSpeed;
    this.stats.timeElapsed += dt;
    this.currentTick++;

    // 1. Update Active Power-Up Timers
    if (this.activeHasteTimer > 0) {
      this.activeHasteTimer = Math.max(0, this.activeHasteTimer - dt);
    }
    if (this.activeShieldTimer > 0) {
      this.activeShieldTimer = Math.max(0, this.activeShieldTimer - dt);
    }
    if (this.activeFreezeTimer > 0) {
      this.activeFreezeTimer = Math.max(0, this.activeFreezeTimer - dt);
    }

    // 2. Update Commander Power Cooldowns
    Object.values(this.commanderPowers).forEach(p => {
      if (p.currentCooldown > 0) {
        p.currentCooldown = Math.max(0, p.currentCooldown - dt);
        if (p.currentCooldown === 0) {
          p.ready = true;
        }
      }
    });

    // 3. Dynamic Weather Cycling (Every 45s shifts weather on dynamic levels)
    if (!this.levelConfig.weather) {
      this.weatherCycleTimer += dt;
      if (this.weatherCycleTimer >= 48) {
        this.weatherCycleTimer = 0;
        const weathers: WeatherType[] = ['clear', 'rain_storm', 'solar_flare', 'blizzard', 'sandstorm'];
        const nextW = weathers[Math.floor(Math.random() * weathers.length)];
        this.setWeather(nextW);
      }
    }

    // 4. Continuous Ambient Gold Income from Held Bases
    this.ambientGoldTimer += dt;
    if (this.ambientGoldTimer >= 1.5) {
      this.ambientGoldTimer = 0;
      const playerTowers = this.towers.filter(t => t.owner === 'player');
      if (playerTowers.length > 0) {
        const forges = playerTowers.filter(t => t.type === 'forge').length;
        const multiplier = 1 + (this.permanentUpgrades.warTreasury || 0) * 0.35;
        const goldGain = Math.round((playerTowers.length + forges * 2) * multiplier);
        if (goldGain > 0 && this.onEarnGold) {
          this.onEarnGold(goldGain, 'ambient');
        }
      }
    }

    // 5. Screen Shake
    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - (1 - SCREEN_SHAKE_DECAY) * dt * 60);
      const shakeMag = this.trauma * this.trauma * 16;
      this.shakeOffset.x = (Math.random() * 2 - 1) * shakeMag;
      this.shakeOffset.y = (Math.random() * 2 - 1) * shakeMag;
    } else {
      this.shakeOffset.x = 0;
      this.shakeOffset.y = 0;
    }

    // 6. Process March Queue
    for (let i = this.marchQueue.length - 1; i >= 0; i--) {
      const item = this.marchQueue[i];
      item.delayTimer -= dt;
      if (item.delayTimer <= 0) {
        this.spawnSingleUnit(item.sourceTowerId, item.targetTowerId, item.owner, item.unitClass);
        item.remaining--;
        item.delayTimer = item.interval;
        if (item.remaining <= 0) {
          this.marchQueue.splice(i, 1);
        }
      }
    }

    // 7. Update Towers (Spawning, Upgrades, Turrets, Specializations)
    const playerHasForge = this.towers.some(t => t.owner === 'player' && t.type === 'forge');
    const enemyHasForge = this.towers.some(t => t.owner === 'enemy' && t.type === 'forge');
    const weatherSpawnMod = WEATHER_CONFIGS[this.currentWeather]?.spawnMultiplier || 1.0;

    this.towers.forEach(tower => {
      if (tower.flashTimer && tower.flashTimer > 0) {
        tower.flashTimer -= dt;
      }
      if (tower.pulseScale && tower.pulseScale !== 1.0) {
        tower.pulseScale += (1.0 - tower.pulseScale) * 10 * dt;
      }

      // Upgrade Progress
      if (tower.isUpgrading) {
        tower.upgradeProgress += dt / 2.2;
        if (tower.upgradeProgress >= 1.0) {
          tower.isUpgrading = false;
          tower.upgradeProgress = 0;
          tower.level = Math.min(4, tower.level + 1);

          const cfg = TOWER_CONFIGS[tower.type];
          const lvlIdx = tower.level - 1;
          const isPlayer = tower.owner === 'player';
          const capBoost = isPlayer ? 1 + (this.permanentUpgrades.foundations || 0) * 0.15 : 1.0;
          const spawnBoost = isPlayer ? 1 + (this.permanentUpgrades.automatedAssembly || 0) * 0.25 : 1.0;

          tower.radius = 28 + tower.level * 5;
          tower.maxUnits = Math.round(cfg.capacities[lvlIdx] * capBoost);
          tower.spawnRate = cfg.spawnRates[lvlIdx] * spawnBoost;
          tower.defenseMultiplier = cfg.defenseMultiplier[lvlIdx];
          tower.upgradeCost = cfg.upgradeCosts[lvlIdx] || 999;

          soundManager.playUpgrade();
          this.createUpgradeParticles(tower.x, tower.y, FACTIONS[tower.owner].primaryColor);
          this.addTrauma(0.2);
          this.spawnFloatingText(tower.x, tower.y - 35, `LEVEL ${tower.level}!`, '#10b981');
        }
      }

      // Unit Regeneration
      if (tower.owner !== 'neutral') {
        if (this.activeFreezeTimer > 0 && tower.owner !== 'player') {
          // Frozen by Cryo EMP
        } else {
          const forgeMultiplier =
            (tower.owner === 'player' && playerHasForge) || (tower.owner === 'enemy' && enemyHasForge)
              ? FORGE_SPAWN_BOOST
              : 1.0;

          const supplyGenMultiplier = tower.supplyConnected ? 1.2 : 1.0;
          const rate = tower.spawnRate * forgeMultiplier * weatherSpawnMod * supplyGenMultiplier;

          if (tower.units < tower.maxUnits) {
            tower.units = Math.min(tower.maxUnits, tower.units + rate * dt);
          } else if (tower.units > tower.maxUnits) {
            tower.units = Math.max(tower.maxUnits, tower.units - 1.2 * dt);
          }
        }
      } else {
        if (tower.units < 15 && this.activeFreezeTimer <= 0) {
          tower.units = Math.min(15, tower.units + NEUTRAL_REGEN_RATE * dt);
        }
      }

      // Turret Auto-Firing Logic (Base & Specialized)
      const isTurretRole =
        tower.type === 'turret' ||
        tower.specialization === 'turret_gatling' ||
        tower.specialization === 'turret_sniper' ||
        tower.specialization === 'turret_mortar';

      if (isTurretRole && tower.owner !== 'neutral') {
        if (this.activeFreezeTimer > 0 && tower.owner !== 'player') {
          // Turret frozen
        } else {
          let range = TOWER_CONFIGS.turret.turretRange![tower.level - 1];
          let cooldown = TOWER_CONFIGS.turret.turretCooldown![tower.level - 1];
          let damage = 1.0;
          let splash = 0;

          // Specialization modifiers
          if (tower.specialization === 'turret_gatling') {
            cooldown = 0.16;
            range = 145;
            damage = 0.55;
          } else if (tower.specialization === 'turret_sniper') {
            cooldown = 1.15;
            range = 295;
            damage = 3.5;
          } else if (tower.specialization === 'turret_mortar') {
            cooldown = 0.95;
            range = 230;
            damage = 2.0;
            splash = 45;
          }

          // High ground range bonus (+35% per elevation level)
          range *= ELEVATION_CONFIGS[tower.elevation]?.rangeBonus || 1.0;

          // Weather range modifier
          const weatherRange = WEATHER_CONFIGS[this.currentWeather]?.turretRangeMultiplier || 1.0;
          range *= weatherRange;

          // Permanent tech bonus
          if (tower.owner === 'player') {
            range *= 1 + (this.permanentUpgrades.targetingCores || 0) * 0.25;
            cooldown *= 1 - (this.permanentUpgrades.targetingCores || 0) * 0.15;
          }

          tower.lastFireTime = (tower.lastFireTime || 0) + dt;
          if (tower.lastFireTime >= cooldown) {
            let closestUnit: Unit | null = null;
            let closestDist = range;

            for (const u of this.units) {
              if (u.alive && u.owner !== tower.owner) {
                const dist = Math.hypot(u.x - tower.x, u.y - tower.y);
                if (dist < closestDist) {
                  closestDist = dist;
                  closestUnit = u;
                }
              }
            }

            if (closestUnit) {
              tower.lastFireTime = 0;
              tower.turretAngle = Math.atan2(closestUnit.y - tower.y, closestUnit.x - tower.x);
              this.fireTurret(tower, closestUnit, damage, splash);
            }
          }
        }
      }
    });

    // 8. Update Marching Units
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (!u.alive) continue;

      const target = this.towers.find(t => t.id === u.targetTowerId);
      if (!target) {
        u.alive = false;
        continue;
      }

      if (this.activeFreezeTimer > 0 && u.owner !== 'player') {
        continue;
      }

      const dx = target.x - u.x;
      const dy = target.y - u.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= target.radius + 2) {
        u.alive = false;
        this.handleUnitArrival(u, target);
        continue;
      }

      const moveStep = u.speed * dt;
      u.angle = Math.atan2(dy, dx);
      u.wobblePhase += dt * 8;

      const normalX = -Math.sin(u.angle);
      const normalY = Math.cos(u.angle);
      const wobble = Math.sin(u.wobblePhase) * 1.5;

      u.x += Math.cos(u.angle) * moveStep + normalX * wobble;
      u.y += Math.sin(u.angle) * moveStep + normalY * wobble;

      if (Math.random() < 0.35) {
        u.trail.push({ x: u.x, y: u.y });
        if (u.trail.length > 5) u.trail.shift();
      }
    }

    // 9. Mid-Field Clashes (Unit Synergy & Rock-Paper-Scissors)
    this.checkUnitCollisions();

    // 10. Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.alive) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const targetUnit = this.units.find(u => u.id === p.targetUnitId && u.alive);
      if (!targetUnit) {
        p.alive = false;
        continue;
      }

      const dx = targetUnit.x - p.x;
      const dy = targetUnit.y - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 12) {
        p.alive = false;
        targetUnit.health -= p.damage;

        if (targetUnit.health <= 0) {
          targetUnit.alive = false;
        }

        // Mortar Area Splash Damage
        if (p.splashRadius && p.splashRadius > 0) {
          this.createCaptureShockwave(p.x, p.y, p.color);
          this.units.forEach(nearby => {
            if (nearby.alive && nearby.owner === targetUnit.owner) {
              const splashDist = Math.hypot(nearby.x - p.x, nearby.y - p.y);
              if (splashDist <= p.splashRadius!) {
                nearby.health -= p.damage * 0.65;
                if (nearby.health <= 0) nearby.alive = false;
              }
            }
          });
        }

        this.createClashParticles(targetUnit.x, targetUnit.y, p.color);
        soundManager.playClash();
      } else {
        const step = p.speed * dt;
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // 11. Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.alpha -= p.decay * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.currentRadius !== undefined && p.maxRadius !== undefined) {
        p.currentRadius += (p.maxRadius - p.currentRadius) * 6 * dt;
      }
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // 12. Update Floating Combat Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.alpha -= 0.8 * dt;
      ft.y += ft.vy * dt;
      ft.scale = Math.min(1.2, ft.scale + dt * 0.4);
      if (ft.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    this.units = this.units.filter(u => u.alive);

    // 13. Win / Loss Evaluation
    this.checkGameStatus();
  }

  private fireTurret(turret: Tower, targetUnit: Unit, damage: number = 1.0, splash: number = 0) {
    const proj: Projectile = {
      id: `p_${++this.projectileIdCounter}`,
      startX: turret.x,
      startY: turret.y,
      x: turret.x,
      y: turret.y,
      targetUnitId: targetUnit.id,
      speed: turret.specialization === 'turret_sniper' ? 680 : 480,
      damage,
      splashRadius: splash,
      color: FACTIONS[turret.owner].primaryColor,
      alive: true,
    };
    this.projectiles.push(proj);
    soundManager.playShoot();

    this.particles.push({
      x: turret.x + Math.cos(turret.turretAngle || 0) * (turret.radius + 6),
      y: turret.y + Math.sin(turret.turretAngle || 0) * (turret.radius + 6),
      vx: 0,
      vy: 0,
      color: '#ffffff',
      alpha: 1,
      decay: 6,
      size: 7,
      type: 'spark',
    });
  }

  private handleUnitArrival(unit: Unit, target: Tower) {
    if (unit.owner === target.owner) {
      target.units += 1;
      target.pulseScale = 1.08;
    } else {
      // High Ground defense bonus: elevated targets take less damage
      const highGroundDefMod = ELEVATION_CONFIGS[target.elevation]?.defenseBonus || 1.0;
      let effectiveDamage = 1 / (target.defenseMultiplier * highGroundDefMod);

      if (target.owner === 'player' && this.activeShieldTimer > 0) {
        effectiveDamage *= 0.5;
      }

      // Unit class damage multiplier against structures
      if (unit.unitClass === 'armored') {
        effectiveDamage *= 1.4; // Armored mechs deal +40% siege damage
      }

      target.units -= effectiveDamage;
      target.pulseScale = 0.94;
      target.flashTimer = 0.12;

      if (unit.owner === 'player') {
        this.stats.enemyUnitsKilled++;
      } else if (target.owner === 'player') {
        this.stats.playerUnitsLost++;
      }

      if (target.units <= 0) {
        // TOWER CAPTURED!
        const prevOwner = target.owner;
        target.owner = unit.owner;
        target.units = 1;
        target.selected = false;
        target.isUpgrading = false;
        target.upgradeProgress = 0;

        // Reset level slightly on capture
        if (target.level > 1) {
          target.level -= 1;
          const cfg = TOWER_CONFIGS[target.type];
          const lvlIdx = target.level - 1;
          target.radius = 28 + target.level * 5;
          target.maxUnits = cfg.capacities[lvlIdx];
          target.spawnRate = cfg.spawnRates[lvlIdx];
          target.defenseMultiplier = cfg.defenseMultiplier[lvlIdx];
          target.upgradeCost = cfg.upgradeCosts[lvlIdx] || 999;
        }

        this.addTrauma(0.4);
        this.createCaptureShockwave(target.x, target.y, FACTIONS[unit.owner].primaryColor);
        this.updateSupplyLines();

        if (unit.owner === 'player') {
          soundManager.playCapture();
          this.stats.towersCaptured++;
          this.spawnFloatingText(target.x, target.y - 36, 'CAPTURED!', '#00f0ff');

          const goldBonus = Math.round(50 * (1 + (this.permanentUpgrades.warTreasury || 0) * 0.35));
          if (this.onEarnGold) this.onEarnGold(goldBonus, 'capture');
          soundManager.playCoin();
          this.spawnFloatingText(target.x, target.y - 56, `+${goldBonus} GOLD!`, '#fbbf24');
        } else if (prevOwner === 'player') {
          soundManager.playTowerLost();
          this.stats.towersLost++;
          this.spawnFloatingText(target.x, target.y - 36, 'LOST!', '#ef4444');
        } else {
          soundManager.playTowerHit();
        }

        this.recordEvent('capture', { towerId: target.id, newOwner: unit.owner });
      } else {
        this.createHitParticles(target.x, target.y, FACTIONS[unit.owner].primaryColor);
        soundManager.playTowerHit();
      }
    }
  }

  // Unit vs Unit Clash with Rock-Paper-Scissors multipliers
  private checkUnitCollisions() {
    const clashDist = 14;
    for (let i = 0; i < this.units.length; i++) {
      const u1 = this.units[i];
      if (!u1.alive) continue;

      for (let j = i + 1; j < this.units.length; j++) {
        const u2 = this.units[j];
        if (!u2.alive) continue;

        if (u1.owner !== u2.owner) {
          const dx = u1.x - u2.x;
          const dy = u1.y - u2.y;
          if (dx * dx + dy * dy < clashDist * clashDist) {
            // Apply Rock-Paper-Scissors damage multipliers
            const mult1 = UNIT_SYNERGY_MATRIX[u1.unitClass][u2.unitClass];
            const mult2 = UNIT_SYNERGY_MATRIX[u2.unitClass][u1.unitClass];

            u1.health -= mult2;
            u2.health -= mult1;

            if (u1.health <= 0) u1.alive = false;
            if (u2.health <= 0) u2.alive = false;

            const midX = (u1.x + u2.x) / 2;
            const midY = (u1.y + u2.y) / 2;
            this.createClashParticles(midX, midY, FACTIONS[u1.owner].primaryColor);
            soundManager.playClash();
            this.addTrauma(0.04);

            if (u1.owner === 'player' || u2.owner === 'player') {
              this.stats.enemyUnitsKilled++;
              this.stats.playerUnitsLost++;

              if (!u2.alive && u1.owner === 'player') {
                if (u2.unitClass === 'infantry') this.stats.infantryKills = (this.stats.infantryKills || 0) + 1;
                else if (u2.unitClass === 'armored') this.stats.armorKills = (this.stats.armorKills || 0) + 1;
                else if (u2.unitClass === 'air') this.stats.airKills = (this.stats.airKills || 0) + 1;
              }

              const killGold = Math.round(3 * (1 + (this.permanentUpgrades.warTreasury || 0) * 0.35));
              if (this.onEarnGold) this.onEarnGold(killGold, 'kill');
            }
            break;
          }
        }
      }
    }
  }

  private checkGameStatus() {
    if (this.isPracticeMode) return; // Practice mode never triggers game over

    const playerTowers = this.towers.filter(t => t.owner === 'player');
    const playerUnits = this.units.filter(u => u.owner === 'player' && u.alive);
    const marchingPlayer = this.marchQueue.some(m => m.owner === 'player');

    // Defeat condition
    if (playerTowers.length === 0 && playerUnits.length === 0 && !marchingPlayer) {
      if (this.extraLives > 0) {
        this.extraLives--;
        if (this.onConsumeExtraLife) this.onConsumeExtraLife();

        const reviveTarget = this.towers.find(t => t.id === 't1') || this.towers[0];
        if (reviveTarget) {
          reviveTarget.owner = 'player';
          reviveTarget.units = 30;
          reviveTarget.level = Math.max(2, reviveTarget.level);
          this.activeShieldTimer = 7;
          this.addTrauma(0.65);
          this.createCaptureShockwave(reviveTarget.x, reviveTarget.y, '#fbbf24');
          this.spawnFloatingText(
            reviveTarget.x,
            reviveTarget.y - 45,
            'EXTRA LIFE TRIGGERED! BASE RESTORED!',
            '#fbbf24'
          );
          soundManager.playRevive();
          return;
        }
      }

      this.isGameOver = true;
      this.isPaused = true;
      this.gameResult = 'defeat';
      this.stats.timeElapsed = Math.max(0.1, Number(this.stats.timeElapsed.toFixed(1)));
      this.stats.score = Math.max(100, Math.floor(this.stats.enemyUnitsKilled * 25 + this.stats.towersCaptured * 150));
      this.stats.starsEarned = 0;
      soundManager.playDefeat();
      return;
    }

    // Victory condition
    const hostileTowers = this.towers.filter(t => t.owner !== 'player' && t.owner !== 'neutral');
    const hostileUnits = this.units.filter(u => u.owner !== 'player' && u.alive);
    const marchingHostile = this.marchQueue.some(m => m.owner !== 'player');

    if (hostileTowers.length === 0 && hostileUnits.length === 0 && !marchingHostile) {
      this.isGameOver = true;
      this.isPaused = true;
      this.gameResult = 'victory';

      const targetTime = this.levelConfig.targetTimeSeconds;
      const actualTime = Math.max(0.1, Number(this.stats.timeElapsed.toFixed(1)));
      let stars = 1;

      if (actualTime <= targetTime) {
        stars = 3;
      } else if (actualTime <= targetTime * 1.5) {
        stars = 2;
      }

      const baseScore = 1500;
      const timeBonus = Math.max(0, Math.floor((targetTime * 2 - actualTime) * 40));
      const territoryBonus = playerTowers.length * 350;
      const combatBonus = this.stats.enemyUnitsKilled * 30;
      const upgradeBonus = this.stats.upgradesPerformed * 150;
      const casualtyPenalty = this.stats.playerUnitsLost * 5;
      const finalScore = Math.max(500, baseScore + timeBonus + territoryBonus + combatBonus + upgradeBonus - casualtyPenalty);

      this.stats.timeElapsed = actualTime;
      this.stats.score = finalScore;
      this.stats.starsEarned = stars;
      this.stats.baseScore = baseScore;
      this.stats.timeBonus = timeBonus;
      this.stats.territoryBonus = territoryBonus;
      this.stats.combatBonus = combatBonus;
      this.stats.upgradeBonus = upgradeBonus;
      this.stats.casualtyPenalty = casualtyPenalty;

      soundManager.playVictory();
    }
  }

  // Weather System
  public setWeather(weather: WeatherType) {
    this.currentWeather = weather;
    const cfg = WEATHER_CONFIGS[weather];
    if (cfg) {
      this.spawnFloatingText(this.width / 2, this.height * 0.25, `WEATHER SHIFT: ${cfg.name.toUpperCase()}`, cfg.color);
      this.recordEvent('weather', { weather });
    }
  }

  // Replay System Recorder
  private recordEvent(type: ReplayTickEvent['type'], data: any) {
    this.replayEvents.push({
      tick: this.currentTick,
      timestamp: Number(this.stats.timeElapsed.toFixed(2)),
      type,
      data,
    });
  }

  public getReplayMatch(): ReplayMatch {
    return {
      id: `rep_${Date.now()}`,
      title: `${this.levelConfig.name} - ${this.gameResult === 'victory' ? 'Victory' : 'Defeat'}`,
      levelId: this.levelConfig.id,
      levelName: this.levelConfig.name,
      date: new Date().toLocaleDateString(),
      duration: this.stats.timeElapsed,
      result: this.gameResult || 'defeat',
      score: this.stats.score,
      stars: this.stats.starsEarned,
      initialTowers: this.levelConfig.towers,
      events: [...this.replayEvents],
    };
  }

  // Power-Up Shop Trigger Helpers
  public activateReinforce(): boolean {
    const playerTowers = this.towers.filter(t => t.owner === 'player');
    if (playerTowers.length === 0) return false;
    playerTowers.forEach(t => {
      t.units += 20;
      t.pulseScale = 1.35;
      this.createUpgradeParticles(t.x, t.y, '#38bdf8');
      this.spawnFloatingText(t.x, t.y - 45, '+20 TROOPS!', '#38bdf8');
    });
    this.addTrauma(0.25);
    soundManager.playPowerUp();
    return true;
  }

  public activateHaste(duration: number = 12): boolean {
    this.activeHasteTimer = duration;
    this.addTrauma(0.18);
    this.spawnFloatingText(this.width / 2, this.height * 0.3, 'SONIC HASTE (2X SPEED)!', '#00f0ff');
    soundManager.playPowerUp();
    return true;
  }

  public activateShield(duration: number = 15): boolean {
    this.activeShieldTimer = duration;
    this.addTrauma(0.18);
    this.spawnFloatingText(this.width / 2, this.height * 0.3, 'IRON BASTION (+100% DEFENSE)!', '#10b981');
    soundManager.playPowerUp();
    return true;
  }

  public activateAirstrike(targetTowerId?: string): boolean {
    return this.useCommanderPower('airstrike', targetTowerId);
  }

  public activateFreeze(duration: number = 8): boolean {
    this.activeFreezeTimer = duration;
    this.addTrauma(0.3);
    this.towers.forEach(t => {
      if (t.owner !== 'player') {
        this.createHitParticles(t.x, t.y, '#06b6d4');
        this.spawnFloatingText(t.x, t.y - 40, 'CRYO EMP FROZEN!', '#a5f3fc');
      }
    });
    soundManager.playFreeze();
    return true;
  }

  // Practice Mode Sandbox Helpers
  public setTowerOwner(towerId: string, owner: Faction) {
    const t = this.towers.find(tow => tow.id === towerId);
    if (t) {
      t.owner = owner;
      this.updateSupplyLines();
    }
  }

  public setTowerElevation(towerId: string, elevation: ElevationLevel) {
    const t = this.towers.find(tow => tow.id === towerId);
    if (t) {
      t.elevation = elevation;
    }
  }

  public spawnTestWave(sourceId: string, targetId: string, unitClass: UnitClass, count: number, faction: Faction) {
    const source = this.towers.find(t => t.id === sourceId);
    const target = this.towers.find(t => t.id === targetId);
    if (!source || !target) return;

    this.marchQueue.push({
      sourceTowerId: source.id,
      targetTowerId: target.id,
      owner: faction,
      unitClass,
      remaining: count,
      delayTimer: 0,
      interval: 0.06,
    });
  }

  public createClashParticles(x: number, y: number, color: string) {
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 1,
        decay: 3.5,
        size: 2.5 + Math.random() * 2.5,
        type: 'spark',
      });
    }
  }

  public createHitParticles(x: number, y: number, color: string) {
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 60;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 0.9,
        decay: 3.0,
        size: 3,
        type: 'spark',
      });
    }
  }

  public createCaptureShockwave(x: number, y: number, color: string) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      color,
      alpha: 1,
      decay: 1.4,
      size: 4,
      type: 'ring',
      currentRadius: 25,
      maxRadius: 110,
    });

    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const speed = 80 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 1,
        decay: 1.8,
        size: 3.5 + Math.random() * 3,
        type: 'spark',
      });
    }
  }

  public createUpgradeParticles(x: number, y: number, color: string) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      color: '#ffffff',
      alpha: 1,
      decay: 1.6,
      size: 4,
      type: 'ring',
      currentRadius: 20,
      maxRadius: 85,
    });

    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 30;
      this.particles.push({
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 30,
        vy: -50 - Math.random() * 80,
        color,
        alpha: 1,
        decay: 1.5,
        size: 3 + Math.random() * 2,
        type: 'upgrade',
      });
    }
  }

  public spawnFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({
      id: `ft_${++this.floatIdCounter}`,
      x,
      y,
      text,
      color,
      alpha: 1,
      vy: -32,
      scale: 0.9,
    });
  }
}

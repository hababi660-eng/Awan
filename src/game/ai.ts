import { Tower, Faction, Unit } from '../types/game';

interface AIData {
  lastActionTime: number;
  decisionCooldown: number;
}

export class AIManager {
  private aiStates: Map<Faction, AIData> = new Map();

  constructor() {
    this.reset();
  }

  public reset() {
    this.aiStates.clear();
  }

  public update(
    _deltaTime: number,
    currentTime: number,
    difficulty: 'easy' | 'medium' | 'hard' | 'expert',
    towers: Tower[],
    units: Unit[],
    onDispatch: (sourceIds: string[], targetId: string, percent: number, faction: Faction) => void,
    onUpgrade: (towerId: string) => void
  ) {
    const activeAIFactions: Faction[] = ['enemy', 'enemy2', 'enemy3'];

    const cooldownMap = {
      easy: { base: 2.2, rand: 1.0 },
      medium: { base: 1.4, rand: 0.6 },
      hard: { base: 0.85, rand: 0.4 },
      expert: { base: 0.55, rand: 0.25 },
    };

    const cfg = cooldownMap[difficulty] || cooldownMap.medium;

    for (const faction of activeAIFactions) {
      const ownedTowers = towers.filter(t => t.owner === faction);
      if (ownedTowers.length === 0) continue;

      if (!this.aiStates.has(faction)) {
        this.aiStates.set(faction, {
          lastActionTime: currentTime + Math.random() * 0.8,
          decisionCooldown: cfg.base + Math.random() * cfg.rand,
        });
      }

      const state = this.aiStates.get(faction)!;
      if (currentTime - state.lastActionTime < state.decisionCooldown) {
        continue;
      }

      state.lastActionTime = currentTime;
      state.decisionCooldown = cfg.base + Math.random() * cfg.rand;

      // 1. Check for Upgrade Opportunity
      if (difficulty !== 'easy') {
        const canUpgradeTower = ownedTowers.find(t => {
          return t.level < 4 && !t.isUpgrading && t.units >= t.upgradeCost + (difficulty === 'expert' ? 4 : 8);
        });

        // 35% chance to upgrade if conditions met
        if (canUpgradeTower && Math.random() < (difficulty === 'expert' ? 0.45 : 0.3)) {
          onUpgrade(canUpgradeTower.id);
          continue;
        }
      }

      // 2. Filter towers that have sufficient troops to attack/reinforce
      const readyTowers = ownedTowers.filter(t => t.units >= 8);
      if (readyTowers.length === 0) continue;

      // 3. Find target
      // Is an allied tower under attack?
      const threatenedAllies = ownedTowers.filter(t => {
        const incomingHostile = units.filter(u => u.targetTowerId === t.id && u.owner !== faction && u.alive);
        return incomingHostile.length > 0 && t.units < 15;
      });

      if (threatenedAllies.length > 0 && Math.random() < 0.65) {
        // Reinforce the most vulnerable ally
        const target = threatenedAllies[0];
        const donor = readyTowers.find(t => t.id !== target.id);
        if (donor) {
          onDispatch([donor.id], target.id, 50, faction);
          continue;
        }
      }

      // Target selection scoring
      const potentialTargets = towers.filter(t => t.owner !== faction);
      if (potentialTargets.length === 0) continue;

      // Score targets
      let bestTarget: Tower | null = null;
      let highestScore = -Infinity;

      for (const target of potentialTargets) {
        // Calculate average distance from our ready towers
        const avgDist = readyTowers.reduce((acc, t) => {
          const dx = t.x - target.x;
          const dy = t.y - target.y;
          return acc + Math.sqrt(dx * dx + dy * dy);
        }, 0) / readyTowers.length;

        // Base score favors closer targets
        let score = (1.5 - avgDist) * 35;

        // Favors low unit targets
        score += (80 - Math.min(target.units, 60)) * 0.8;

        // Favors neutral towers early on
        if (target.owner === 'neutral') {
          score += 25;
        } else if (target.owner === 'player') {
          // Harder AI focuses more on player
          score += difficulty === 'expert' ? 30 : difficulty === 'hard' ? 20 : 10;
        }

        // Favors strategic tower types
        if (target.type === 'turret') score += 18;
        if (target.type === 'forge') score += 15;
        if (target.type === 'fortress') score -= 12; // harder to crack

        // Add small jitter for unpredictability
        score += (Math.random() - 0.5) * 10;

        if (score > highestScore) {
          highestScore = score;
          bestTarget = target;
        }
      }

      if (!bestTarget) continue;

      // Decide which towers attack
      if (difficulty === 'hard' || difficulty === 'expert') {
        // Coordinated attack: Send from 1 to 3 towers if target is heavily defended
        if (bestTarget.units > 20 && readyTowers.length > 1) {
          const attackingTowers = readyTowers.slice(0, Math.min(3, readyTowers.length));
          onDispatch(attackingTowers.map(t => t.id), bestTarget.id, 50, faction);
          continue;
        }
      }

      // Single tower attack from closest ready tower
      const sortedByDist = [...readyTowers].sort((a, b) => {
        const d1 = (a.x - bestTarget!.x) ** 2 + (a.y - bestTarget!.y) ** 2;
        const d2 = (b.x - bestTarget!.x) ** 2 + (b.y - bestTarget!.y) ** 2;
        return d1 - d2;
      });

      const chosenTower = sortedByDist[0];
      const percent = chosenTower.units > 30 ? 75 : 50;
      onDispatch([chosenTower.id], bestTarget.id, percent, faction);
    }
  }
}

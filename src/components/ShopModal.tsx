import React, { useState } from 'react';
import { PlayerProgress, PowerUpType, PermanentUpgrades } from '../types/game';
import { soundManager } from '../audio/soundManager';
import {
  X,
  Coins,
  Heart,
  Zap,
  Shield,
  Send,
  Crosshair,
  Snowflake,
  ArrowUp,
  Check,
  ShoppingBag,
  Sparkles,
  Layers,
  Wrench,
  Award,
} from 'lucide-react';

interface ShopModalProps {
  progress: PlayerProgress;
  isInGame?: boolean;
  onBuyPowerUp: (type: PowerUpType, cost: number) => boolean;
  onUsePowerUp?: (type: PowerUpType) => void;
  onBuyExtraLife: (cost: number) => boolean;
  onUpgradePermanent: (tech: keyof PermanentUpgrades, cost: number) => boolean;
  onClose: () => void;
}

interface PowerUpItem {
  id: PowerUpType;
  name: string;
  tagline: string;
  cost: number;
  duration?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgGrad: string;
  borderColor: string;
}

const POWER_UP_ITEMS: PowerUpItem[] = [
  {
    id: 'reinforce',
    name: 'Reinforcement Surge',
    tagline: 'Instantly deploys +20 fresh units to every player-held base',
    cost: 80,
    icon: Send,
    color: '#38bdf8',
    bgGrad: 'from-cyan-950/60 to-slate-900',
    borderColor: 'border-cyan-500/40',
  },
  {
    id: 'haste',
    name: 'Sonic Overdrive',
    tagline: 'All marching Vanguard units move at 200% hyper sonic speed',
    cost: 100,
    duration: '12 SECONDS',
    icon: Zap,
    color: '#00f0ff',
    bgGrad: 'from-sky-950/60 to-slate-900',
    borderColor: 'border-sky-500/40',
  },
  {
    id: 'shield',
    name: 'Iron Bastion Shield',
    tagline: 'All player bases gain +100% defense armor (halves all incoming damage)',
    cost: 100,
    duration: '15 SECONDS',
    icon: Shield,
    color: '#10b981',
    bgGrad: 'from-emerald-950/60 to-slate-900',
    borderColor: 'border-emerald-500/40',
  },
  {
    id: 'airstrike',
    name: 'Orbital Bombardment',
    tagline: 'Launches an explosive airstrike obliterating 25 hostile defending troops',
    cost: 120,
    icon: Crosshair,
    color: '#f43f5e',
    bgGrad: 'from-rose-950/60 to-slate-900',
    borderColor: 'border-rose-500/40',
  },
  {
    id: 'freeze',
    name: 'Cryo EMP Stasis',
    tagline: 'Completely freezes all enemy troops and stops hostile towers from firing or producing',
    cost: 140,
    duration: '8 SECONDS',
    icon: Snowflake,
    color: '#a5f3fc',
    bgGrad: 'from-teal-950/60 to-slate-900',
    borderColor: 'border-teal-500/40',
  },
];

interface PermanentUpgradeItem {
  id: keyof PermanentUpgrades;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  tiers: { tier: number; bonus: string; cost: number }[];
}

const PERMANENT_UPGRADE_ITEMS: PermanentUpgradeItem[] = [
  {
    id: 'foundations',
    name: 'Reinforced Foundations',
    desc: 'Increases starting troops and maximum garrison capacity across all your bases',
    icon: Layers,
    color: '#38bdf8',
    tiers: [
      { tier: 1, bonus: '+15% Garrison Capacity & Starting Units', cost: 300 },
      { tier: 2, bonus: '+30% Garrison Capacity & Starting Units', cost: 750 },
      { tier: 3, bonus: '+45% Garrison Capacity & Starting Units (MAX)', cost: 1500 },
    ],
  },
  {
    id: 'vanguardTraining',
    name: 'Vanguard Elite Training',
    desc: 'Permanent boost to troop marching velocity and battlefield clash power',
    icon: Zap,
    color: '#fbbf24',
    tiers: [
      { tier: 1, bonus: '+15% Unit Speed & Clash Impact', cost: 300 },
      { tier: 2, bonus: '+30% Unit Speed & Clash Impact', cost: 750 },
      { tier: 3, bonus: '+45% Unit Speed & Clash Impact (MAX)', cost: 1500 },
    ],
  },
  {
    id: 'automatedAssembly',
    name: 'Automated Foundry Lines',
    desc: 'Accelerates base troop generation rates across all owned tower archetypes',
    icon: Wrench,
    color: '#10b981',
    tiers: [
      { tier: 1, bonus: '+25% Production Speed on All Bases', cost: 350 },
      { tier: 2, bonus: '+50% Production Speed on All Bases', cost: 850 },
      { tier: 3, bonus: '+75% Production Speed on All Bases (MAX)', cost: 1800 },
    ],
  },
  {
    id: 'targetingCores',
    name: 'Precision Targeting Cores',
    desc: 'Dramatically extends Turret Spire targeting range and boosts cannon fire rate',
    icon: Crosshair,
    color: '#f43f5e',
    tiers: [
      { tier: 1, bonus: '+25% Turret Range, -15% Cannon Cooldown', cost: 350 },
      { tier: 2, bonus: '+50% Turret Range, -30% Cannon Cooldown', cost: 850 },
      { tier: 3, bonus: '+75% Turret Range, -45% Cannon Cooldown (MAX)', cost: 1800 },
    ],
  },
  {
    id: 'warTreasury',
    name: 'War Logistics & Treasury',
    desc: 'Multiplies all gold coins earned from troop clashes, base captures, and held nodes',
    icon: Coins,
    color: '#fbbf24',
    tiers: [
      { tier: 1, bonus: '+35% Gold from Kills, Captures & Ambient Income', cost: 250 },
      { tier: 2, bonus: '+70% Gold from Kills, Captures & Ambient Income', cost: 600 },
      { tier: 3, bonus: '+105% Gold from Kills, Captures & Ambient Income (MAX)', cost: 1200 },
    ],
  },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  progress,
  isInGame = false,
  onBuyPowerUp,
  onUsePowerUp,
  onBuyExtraLife,
  onUpgradePermanent,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'powerups' | 'lives' | 'permanent'>('powerups');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleBuyPowerUp = (item: PowerUpItem) => {
    if (progress.gold < item.cost) {
      showToast('Need more Gold! Conquer bases and slay hostiles to earn gold.');
      return;
    }
    const success = onBuyPowerUp(item.id, item.cost);
    if (success) {
      soundManager.playPurchase();
      showToast(`Purchased ${item.name}! Added to your tactical arsenal.`);
    }
  };

  const handleUseInGame = (item: PowerUpItem) => {
    const owned = progress.powerUpInventory[item.id] || 0;
    if (owned <= 0) {
      // Buy and use instantly if player has enough gold
      if (progress.gold >= item.cost) {
        onBuyPowerUp(item.id, item.cost);
        if (onUsePowerUp) onUsePowerUp(item.id);
        soundManager.playPurchase();
        showToast(`Deployed ${item.name}!`);
        onClose();
      } else {
        showToast('Not enough Gold to deploy this ability!');
      }
      return;
    }

    if (onUsePowerUp) {
      onUsePowerUp(item.id);
      showToast(`Activated ${item.name}!`);
      onClose();
    }
  };

  const handleBuyLife = () => {
    if (progress.extraLives >= 3) {
      showToast('Maximum extra lives (3) already reached!');
      return;
    }
    if (progress.gold < 250) {
      showToast('Need 250 Gold to purchase an Extra Life Command Shield!');
      return;
    }
    const success = onBuyExtraLife(250);
    if (success) {
      soundManager.playPurchase();
      showToast('Extra Life acquired! Your primary base will revive if overwhelmed.');
    }
  };

  const handleBuyPermanent = (item: PermanentUpgradeItem) => {
    const currentTier = progress.permanentUpgrades[item.id] || 0;
    if (currentTier >= 3) {
      showToast('Upgrade is already at Maximum Tier!');
      return;
    }
    const nextTierData = item.tiers[currentTier];
    if (progress.gold < nextTierData.cost) {
      showToast(`Need ${nextTierData.cost} Gold for Tier ${currentTier + 1}!`);
      return;
    }
    const success = onUpgradePermanent(item.id, nextTierData.cost);
    if (success) {
      soundManager.playPurchase();
      showToast(`Unlocked ${item.name} Tier ${currentTier + 1}!`);
    }
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-2xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                WAR ARMORY & TACTICAL SHOP
              </h2>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                PURCHASE COMBAT POWER-UPS, EXTRA LIVES & PERMANENT TECH
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Gold Balance Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/80 border border-amber-400/60 shadow-md">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono font-extrabold text-amber-300 text-sm">
                {progress.gold.toLocaleString()} <span className="text-[10px] font-sans">GOLD</span>
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="p-2.5 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('powerups')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'powerups'
                ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Power-Ups</span>
          </button>

          <button
            onClick={() => setActiveTab('lives')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'lives'
                ? 'bg-rose-500 text-white font-extrabold shadow-md shadow-rose-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Extra Lives ({progress.extraLives}/3)</span>
          </button>

          <button
            onClick={() => setActiveTab('permanent')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'permanent'
                ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Permanent Tech</span>
          </button>
        </div>

        {/* Tab 1: Tactical Power-Ups */}
        {activeTab === 'powerups' && (
          <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>ACTIVE COMBAT ABILITIES</span>
              <span>Can be purchased & deployed in real-time</span>
            </div>

            {POWER_UP_ITEMS.map(item => {
              const Icon = item.icon;
              const ownedCount = progress.powerUpInventory[item.id] || 0;
              const canAfford = progress.gold >= item.cost;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-xl border bg-gradient-to-r ${item.bgGrad} ${item.borderColor}`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      style={{ color: item.color }}
                      className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 shadow-sm shrink-0"
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-lg font-bold uppercase tracking-wide text-white">
                          {item.name}
                        </span>
                        {item.duration && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                            {item.duration}
                          </span>
                        )}
                        <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded bg-slate-950 text-amber-300 border border-amber-500/40">
                          Owned: {ownedCount}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-snug mt-0.5">{item.tagline}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    {/* Buy to Inventory Button */}
                    <button
                      onClick={() => handleBuyPowerUp(item)}
                      disabled={!canAfford}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all active:scale-95 ${
                        canAfford
                          ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/40 shadow-sm'
                          : 'bg-slate-900/60 text-slate-500 border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>Buy ({item.cost}g)</span>
                    </button>

                    {/* In-Game Instant Deploy Button */}
                    {isInGame && (
                      <button
                        onClick={() => handleUseInGame(item)}
                        disabled={ownedCount <= 0 && !canAfford}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md active:scale-95 ${
                          ownedCount > 0
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/25'
                            : canAfford
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/25'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{ownedCount > 0 ? 'Deploy Now' : `Buy & Deploy`}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Tactical Reserves (Extra Lives) */}
        {activeTab === 'lives' && (
          <div className="flex flex-col gap-4 p-2 max-h-[380px] overflow-y-auto">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/70 via-slate-900 to-slate-950 border border-rose-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-rose-950 border border-rose-500/60 text-rose-400 shadow-lg shrink-0">
                  <Heart className="w-8 h-8 fill-current animate-pulse" />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading text-2xl font-bold uppercase tracking-wider text-white">
                      Command Shield (Extra Life)
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-rose-900/60 border border-rose-500/50 text-rose-300 font-mono text-xs font-bold">
                      {progress.extraLives} / 3 HELD
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-md mt-1 leading-relaxed">
                    If your army is completely wiped out and all your bases fall to hostile forces, an Emergency
                    Command Shield triggers instantly. Your primary stronghold will be resurrected with 30 troops
                    and a 7-second invulnerability barrier, averting defeat!
                  </p>
                </div>
              </div>

              <button
                onClick={handleBuyLife}
                disabled={progress.extraLives >= 3 || progress.gold < 250}
                className={`px-4 py-2.5 rounded-xl font-heading text-lg font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all shrink-0 active:scale-95 ${
                  progress.extraLives >= 3
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    : progress.gold >= 250
                    ? 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white shadow-rose-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Coins className="w-4 h-4 text-amber-300" />
                <span>
                  {progress.extraLives >= 3 ? 'MAX CAPACITY' : 'ACQUIRE LIFE (250g)'}
                </span>
              </button>
            </div>

            {/* Visual Indicator of Held Extra Lives */}
            <div className="flex items-center justify-center gap-4 py-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                RESERVE LIFE SLOTS:
              </span>
              <div className="flex items-center gap-3">
                {[1, 2, 3].map(slot => {
                  const isFilled = slot <= progress.extraLives;
                  return (
                    <div
                      key={slot}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border transition-all ${
                        isFilled
                          ? 'bg-rose-950/80 border-rose-400 text-rose-300 shadow-md shadow-rose-500/20'
                          : 'bg-slate-900 border-slate-800 text-slate-600'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFilled ? 'fill-current' : ''}`} />
                      <span className="font-mono text-xs font-bold">
                        {isFilled ? 'ACTIVE' : 'EMPTY'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Permanent Armory Upgrades */}
        {activeTab === 'permanent' && (
          <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>PERMANENT ARMORY TECH TREE</span>
              <span>All upgrades permanently persist across all missions & modes</span>
            </div>

            {PERMANENT_UPGRADE_ITEMS.map(item => {
              const Icon = item.icon;
              const currentTier = progress.permanentUpgrades[item.id] || 0;
              const isMax = currentTier >= 3;
              const nextTierData = !isMax ? item.tiers[currentTier] : null;
              const canAfford = nextTierData ? progress.gold >= nextTierData.cost : false;

              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div
                      style={{ color: item.color }}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm shrink-0"
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-lg font-bold uppercase tracking-wide text-white">
                          {item.name}
                        </span>

                        {/* Tier Indicator Pips */}
                        <div className="flex items-center gap-1 ml-1">
                          {[1, 2, 3].map(t => (
                            <div
                              key={t}
                              className={`w-2.5 h-2.5 rounded-sm border ${
                                t <= currentTier
                                  ? 'bg-amber-400 border-amber-300'
                                  : 'bg-slate-800 border-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-amber-400 font-bold">
                          {isMax ? 'TIER III (MAX)' : `TIER ${currentTier} / 3`}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 leading-snug mt-0.5">{item.desc}</p>

                      {/* Current & Next Bonus info */}
                      <div className="text-[11px] font-mono text-cyan-300 mt-1">
                        {currentTier === 0 ? (
                          <span className="text-slate-400">Next: {item.tiers[0].bonus}</span>
                        ) : (
                          <span className="text-emerald-400">
                            Active: {item.tiers[currentTier - 1].bonus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-auto">
                    {isMax ? (
                      <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>MAX TIER</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleBuyPermanent(item)}
                        disabled={!canAfford}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border active:scale-95 ${
                          canAfford
                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                            : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                        <span>Upgrade ({nextTierData?.cost}g)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

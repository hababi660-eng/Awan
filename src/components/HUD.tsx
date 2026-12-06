import React, { useEffect } from 'react';
import {
  LevelConfig,
  DispatchPercent,
  GameStats,
  Tower,
  PlayerProgress,
  PowerUpType,
  WeatherType,
  CommanderPowerType,
  CommanderPowerConfig,
} from '../types/game';
import {
  FACTIONS,
  WEATHER_CONFIGS,
  SPECIALIZATION_CONFIGS,
  ELEVATION_CONFIGS,
} from '../game/constants';
import { CameraViewMode } from '../game/threeRenderer';
import { ActivePowerUpTimers } from './GameCanvas';
import {
  Volume2,
  VolumeX,
  Pause,
  FastForward,
  ArrowUpCircle,
  CheckSquare,
  Clock,
  ShieldAlert,
  Video,
  ZoomIn,
  ZoomOut,
  User,
  ShoppingBag,
  Coins,
  Heart,
  Send,
  Zap,
  Shield,
  Crosshair,
  Snowflake,
  Sparkles,
  Share2,
  Tv,
  Flag,
  Maximize2,
  Minimize2,
  Mountain,
  X,
  ChevronRight,
  Wallet,
  Home,
} from 'lucide-react';

interface HUDProps {
  level: LevelConfig;
  stats: GameStats;
  towers: Tower[];
  dispatchPercent: DispatchPercent;
  setDispatchPercent: (val: DispatchPercent) => void;
  gameSpeed: number;
  setGameSpeed: (val: number) => void;
  cameraMode: CameraViewMode;
  setCameraMode: (mode: CameraViewMode) => void;
  zoomPreset: 'overview' | 'action';
  onToggleZoom: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenProfile: () => void;
  onOpenShop: () => void;
  onOpenAdMob: () => void;
  onOpenWallet?: () => void;
  onOpenSpecialize?: (tower: Tower) => void;
  onUsePowerUp: (type: PowerUpType) => void;
  onUseCommanderPower: (type: CommanderPowerType) => void;
  commanderPowers: Record<CommanderPowerType, CommanderPowerConfig>;
  currentWeather: WeatherType;
  powerUpTimers: ActivePowerUpTimers;
  progress: PlayerProgress;
  soundEnabled: boolean;
  toggleSound: () => void;
  onPause: () => void;
  onUpgrade: () => void;
  onSelectAll: () => void;
  onDeselectAll?: () => void;
  onGoHome?: () => void;
  onBack?: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  level,
  stats,
  towers,
  dispatchPercent,
  setDispatchPercent,
  gameSpeed,
  setGameSpeed,
  cameraMode,
  setCameraMode,
  zoomPreset,
  onToggleZoom,
  onZoomIn,
  onZoomOut,
  isFullscreen,
  onToggleFullscreen,
  onOpenProfile,
  onOpenShop,
  onOpenAdMob,
  onOpenWallet,
  onOpenSpecialize,
  onUsePowerUp,
  onUseCommanderPower,
  commanderPowers,
  currentWeather,
  powerUpTimers,
  progress,
  soundEnabled,
  toggleSound,
  onPause,
  onUpgrade,
  onSelectAll,
  onDeselectAll,
  onGoHome,
  onBack,
}) => {
  const factionCounts: Record<string, { units: number; towers: number }> = {};
  let totalUnits = 0;

  towers.forEach((t) => {
    if (!factionCounts[t.owner]) {
      factionCounts[t.owner] = { units: 0, towers: 0 };
    }
    factionCounts[t.owner].units += Math.floor(t.units);
    factionCounts[t.owner].towers += 1;
    totalUnits += Math.floor(t.units);
  });

  const playerTowers = towers.filter((t) => t.owner === 'player');
  const selectedTowers = towers.filter((t) => t.selected);
  const selectedSingleTower = selectedTowers.length === 1 ? selectedTowers[0] : null;
  const canUpgradeAny = playerTowers.some(
    (t) => t.level < 4 && !t.isUpgrading && t.units >= t.upgradeCost
  );

  const formattedTime = (secs: number) => {
    const s = Math.max(0, secs);
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const isStar3Valid = stats.timeElapsed <= level.targetTimeSeconds;
  const isStar2Valid = stats.timeElapsed <= level.targetTimeSeconds * 1.5;

  const profile = progress.profile;
  const hasLinkedId = Boolean(
    profile?.connectedProviders &&
      (profile.connectedProviders.google ||
        profile.connectedProviders.apple ||
        profile.connectedProviders.facebook)
  );

  const playerSupplyConnectedCount = playerTowers.filter((t) => t.supplyConnected).length;
  const isSupplySevered =
    playerTowers.length > 1 && playerSupplyConnectedCount < playerTowers.length;
  const weatherEffect = WEATHER_CONFIGS[currentWeather];

  const quickPowerUps: {
    type: PowerUpType;
    label: string;
    cost: number;
    icon: React.ComponentType<{ className?: string }>;
    activeTimer?: number;
    color: string;
  }[] = [
    { type: 'reinforce', label: '+20 Troops', cost: 80, icon: Send, color: 'text-sky-400' },
    {
      type: 'haste',
      label: 'Sonic Haste',
      cost: 100,
      icon: Zap,
      activeTimer: powerUpTimers.haste,
      color: 'text-cyan-400',
    },
    {
      type: 'shield',
      label: 'Bastion Shield',
      cost: 100,
      icon: Shield,
      activeTimer: powerUpTimers.shield,
      color: 'text-emerald-400',
    },
    { type: 'airstrike', label: 'Airstrike', cost: 120, icon: Crosshair, color: 'text-rose-400' },
    {
      type: 'freeze',
      label: 'Cryo EMP',
      cost: 140,
      icon: Snowflake,
      activeTimer: powerUpTimers.freeze,
      color: 'text-teal-300',
    },
  ];

  const commanderPowerList = [
    { type: 'airstrike' as CommanderPowerType, power: commanderPowers.airstrike, icon: Crosshair },
    { type: 'emp' as CommanderPowerType, power: commanderPowers.emp, icon: Zap },
    { type: 'heal' as CommanderPowerType, power: commanderPowers.heal, icon: Heart },
    { type: 'rally' as CommanderPowerType, power: commanderPowers.rally, icon: Flag },
  ];

  const handleHomeClick = () => {
    if (typeof onGoHome === 'function') {
      onGoHome();
    } else if (typeof onBack === 'function') {
      onBack();
    } else {
      window.location.reload();
    }
  };

  useEffect(() => {
    try {
      window.history.pushState({ gameHudGuard: true }, '', window.location.href);
    } catch {
      // Ignore history pushState errors in restricted environments
    }

    const handlePopState = () => {
      try {
        window.history.pushState({ gameHudGuard: true }, '', window.location.href);
      } catch {
        // Ignore
      }

      if (typeof onBack === 'function') {
        onBack();
      } else if (typeof onGoHome === 'function') {
        onGoHome();
      } else {
        onPause();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [onBack, onGoHome, onPause]);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-1.5 sm:p-2.5 select-none overflow-hidden w-full h-full">
      {/* Top Tactical Command Strip */}
      <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
        <div className="flex items-start justify-between gap-1 sm:gap-2 flex-wrap w-full min-w-0">
          {/* Mission Info Pill */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 rounded-xl bg-slate-900/90 px-2.5 py-1 sm:px-3 sm:py-1.5 backdrop-blur-md border border-slate-700/70 shadow-lg shrink-0 max-w-full">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-heading text-xs sm:text-lg font-bold uppercase tracking-wider text-cyan-400 truncate">
                  {level.name}
                </span>
                <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                  {level.difficulty.toUpperCase()}
                </span>
              </div>
              <span className="text-[9px] text-slate-400 hidden md:inline truncate">
                {level.subtitle}
              </span>
            </div>

            <div className="h-5 w-px bg-slate-700/80 mx-0.5 hidden sm:block" />

            {/* 3-Star Goal Timer */}
            <div className="flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-mono font-bold text-slate-100">
                {formattedTime(stats.timeElapsed)}
              </span>
              <div className="flex gap-0.5 ml-0.5">
                <span className={`text-[11px] ${isStar3Valid ? 'text-amber-400' : 'text-slate-600'}`}>
                  ★
                </span>
                <span className={`text-[11px] ${isStar2Valid ? 'text-amber-400' : 'text-slate-600'}`}>
                  ★
                </span>
                <span className="text-[11px] text-amber-400">★</span>
              </div>
            </div>

            {/* Weather indicator */}
            {weatherEffect && (
              <div
                className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-[10px] font-bold"
                style={{ color: weatherEffect.color }}
                title={`Weather: ${weatherEffect.name} - ${weatherEffect.desc}`}
              >
                <span>{weatherEffect.name.split(' ')[0]}</span>
              </div>
            )}

            {/* Supply indicator */}
            <div
              className={`hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                isSupplySevered
                  ? 'bg-rose-950/80 border-rose-500/50 text-rose-300 animate-pulse'
                  : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300'
              }`}
              title={isSupplySevered ? 'Supply Line Cut!' : 'Supply Routes Active (+35% Speed)'}
            >
              <Share2 className="w-2.5 h-2.5" />
              <span>{isSupplySevered ? 'CUT' : '100%'}</span>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 flex-wrap max-w-full">
            {/* Live Gold Counter */}
            <button
              onClick={onOpenShop}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/50 text-amber-300 font-mono font-bold text-xs shadow-md transition-all active:scale-95"
              title="Gold Balance - Open Shop [B]"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{progress.gold.toLocaleString()}g</span>
            </button>

            {/* Extra Lives Pill */}
            <button
              onClick={onOpenShop}
              className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/50 text-rose-300 font-mono font-bold text-xs shadow-md transition-all active:scale-95"
              title={`Extra Lives Remaining: ${progress.extraLives}/3`}
            >
              <Heart className="w-3.5 h-3.5 fill-current text-rose-400 animate-pulse" />
              <span>x{progress.extraLives}</span>
            </button>

            {/* AdMob Rewards button */}
            <button
              onClick={onOpenAdMob}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold text-xs shadow-md transition-all active:scale-95"
              title="Google AdMob - Free Gold"
            >
              <Tv className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden xl:inline">+Free Gold</span>
            </button>

            {/* Shop button */}
            <button
              onClick={onOpenShop}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95"
              title="Tactical Armory & Shop [B]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Shop</span>
            </button>

            {/* Revenue Share Wallet button */}
            {onOpenWallet && (
              <button
                onClick={onOpenWallet}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-mono font-bold text-xs shadow-md transition-all active:scale-95"
                title="Player Revenue Share Wallet & Cash Balance"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                <span>${(progress.wallet?.availableBalanceUsd || 0).toFixed(2)}</span>
              </button>
            )}

            {/* Profile button */}
            <button
              onClick={onOpenProfile}
              className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all shadow-md"
              title="Commander Profile & Connected IDs"
            >
              <div className="relative">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                {hasLinkedId && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </div>
            </button>

            {/* Fullscreen Toggle Button */}
            <button
              onClick={onToggleFullscreen}
              className="flex items-center gap-1 p-1.5 sm:px-2 sm:py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all text-xs font-mono font-bold shadow-md active:scale-95"
              title={isFullscreen ? 'Exit Fullscreen [F]' : 'Enter Fullscreen [F]'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span className="hidden md:inline text-[10px] uppercase">
                {isFullscreen ? 'Window' : 'Full'}
              </span>
            </button>

            {/* Option A / Option B Camera Zoom toggle */}
            <button
              onClick={onToggleZoom}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg border transition-all text-xs font-mono font-bold ${
                zoomPreset === 'overview'
                  ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-sm shadow-cyan-500/20'
                  : 'bg-emerald-950/80 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-500/20'
              }`}
              title="Camera Zoom: Option A (Full Map) / Option B (Action View) [Z]"
            >
              {zoomPreset === 'overview' ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-[10px]">Opt A</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px]">Opt B</span>
                </>
              )}
            </button>

            {/* Fine Zoom In / Out Buttons */}
            <div className="hidden lg:flex items-center rounded-lg bg-slate-900/90 border border-slate-700/80 overflow-hidden">
              <button
                onClick={onZoomOut}
                className="px-1.5 py-1 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <div className="w-px h-3.5 bg-slate-700" />
              <button
                onClick={onZoomIn}
                className="px-1.5 py-1 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>

            {/* Camera View Angle toggle */}
            <button
              onClick={() => {
                const nextMode =
                  cameraMode === 'isometric'
                    ? 'tactical'
                    : cameraMode === 'tactical'
                    ? 'cinematic'
                    : 'isometric';
                setCameraMode(nextMode);
              }}
              className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all"
              title="Camera View Angle (Isometric / Tactical / Cinematic) [C]"
            >
              <Video className="w-3.5 h-3.5 text-cyan-400" />
            </button>

            {/* Speed toggle */}
            <button
              onClick={() => setGameSpeed(gameSpeed === 1 ? 1.5 : gameSpeed === 1.5 ? 2 : 1)}
              className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all text-xs font-mono font-bold"
              title="Game Speed"
            >
              <FastForward className="w-3 h-3 text-cyan-400" />
              <span>{gameSpeed}x</span>
            </button>

            {/* Sound toggle */}
            <button
              onClick={toggleSound}
              className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all"
              title={soundEnabled ? 'Mute' : 'Unmute'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            {/* Pause button */}
            <button
              onClick={onPause}
              className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all"
              title="Pause [Space]"
            >
              <Pause className="w-3.5 h-3.5 text-slate-300" />
            </button>

            {/* Home / Back button */}
            <button
              onClick={handleHomeClick}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all text-xs font-bold"
              title="Home"
            >
              <Home className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline text-[10px]">Home</span>
            </button>
          </div>
        </div>

        {/* Global Territorial Balance Bar */}
        <div className="pointer-events-auto w-full max-w-xl mx-auto rounded-full h-2 bg-slate-950/80 p-0.5 border border-slate-700/50 flex overflow-hidden backdrop-blur-sm shadow-md">
          {Object.entries(factionCounts).map(([facKey, data]) => {
            const fac = FACTIONS[facKey as keyof typeof FACTIONS];
            if (!fac) return null;
            const pct = totalUnits > 0 ? (data.units / totalUnits) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={facKey}
                style={{
                  width: `${pct}%`,
                  backgroundColor: fac.primaryColor,
                  boxShadow: `0 0 8px ${fac.glowColor}`,
                }}
                className="h-full transition-all duration-300"
                title={`${fac.name}: ${data.units} units (${data.towers} towers)`}
              />
            );
          })}
        </div>

        {/* Active Buff Timers Notification Pills */}
        <div className="pointer-events-auto flex items-center justify-center gap-1.5 flex-wrap">
          {powerUpTimers.haste > 0 && (
            <div className="px-2.5 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-400 text-cyan-300 text-[11px] font-mono font-bold flex items-center gap-1 shadow-lg animate-pulse">
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>SONIC HASTE: {powerUpTimers.haste.toFixed(1)}s</span>
            </div>
          )}

          {powerUpTimers.shield > 0 && (
            <div className="px-2.5 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-300 text-[11px] font-mono font-bold flex items-center gap-1 shadow-lg animate-pulse">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>IRON BASTION: {powerUpTimers.shield.toFixed(1)}s</span>
            </div>
          )}

          {powerUpTimers.freeze > 0 && (
            <div className="px-2.5 py-0.5 rounded-full bg-teal-950/90 border border-teal-400 text-teal-300 text-[11px] font-mono font-bold flex items-center gap-1 shadow-lg animate-pulse">
              <Snowflake className="w-3 h-3 text-teal-300" />
              <span>CRYO EMP: {powerUpTimers.freeze.toFixed(1)}s</span>
            </div>
          )}
        </div>

        {/* Hint banner */}
        {level.mechanicHint && stats.timeElapsed < 8 && (
          <div className="mx-auto max-w-md bg-cyan-950/80 text-cyan-200 border border-cyan-500/40 px-3 py-1 rounded-full text-xs flex items-center gap-1.5 shadow-lg backdrop-blur-md animate-pulse">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{level.mechanicHint}</span>
          </div>
        )}
      </div>

      {/* DOCKED TACTICAL CONSOLE & BASE NODE INSPECTOR */}
      <div className="flex flex-col gap-1.5 mx-auto w-full max-w-2xl min-w-0 pointer-events-auto">
        {selectedSingleTower && (
          <div className="w-full p-2.5 rounded-2xl bg-slate-900/95 border border-cyan-400/80 shadow-2xl backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div
                style={{
                  backgroundColor: `${FACTIONS[selectedSingleTower.owner]?.primaryColor || '#38bdf8'}22`,
                }}
                className="w-10 h-10 rounded-xl border border-cyan-400/60 flex items-center justify-center text-lg shrink-0 shadow-sm"
              >
                {FACTIONS[selectedSingleTower.owner]?.flagEmoji || '🏰'}
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-base sm:text-lg font-bold uppercase text-white tracking-wide">
                    Node {selectedSingleTower.id}
                  </span>
                  <span
                    style={{ color: FACTIONS[selectedSingleTower.owner]?.primaryColor || '#e2e8f0' }}
                    className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800"
                  >
                    {FACTIONS[selectedSingleTower.owner]?.name?.split(' ')[0] || selectedSingleTower.owner}
                  </span>
                  <span className="text-[10px] font-mono text-amber-300 font-bold">
                    Lvl {selectedSingleTower.level} ★
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300 mt-0.5 flex-wrap">
                  <span>
                    Troops:{' '}
                    <strong className="text-white">
                      {Math.floor(selectedSingleTower.units)}
                    </strong>
                    /{selectedSingleTower.maxUnits}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span>
                    {selectedSingleTower.specialization !== 'none'
                      ? SPECIALIZATION_CONFIGS[selectedSingleTower.specialization]?.name ||
                        selectedSingleTower.specialization
                      : selectedSingleTower.type.toUpperCase()}
                  </span>
                  {selectedSingleTower.elevation > 0 && (
                    <>
                      <span className="text-slate-600">•</span>
                      <span className="text-sky-300 flex items-center gap-0.5">
                        <Mountain className="w-2.5 h-2.5" />
                        {ELEVATION_CONFIGS[selectedSingleTower.elevation]?.label.split(' ')[0]}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
              {selectedSingleTower.owner === 'player' && onOpenSpecialize && (
                <button
                  onClick={() => onOpenSpecialize(selectedSingleTower)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-purple-500/20 active:scale-95 transition-all"
                  title="Commission Tower Specialization [S]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Specialize [S]</span>
                </button>
              )}

              {selectedSingleTower.owner === 'player' && selectedSingleTower.level < 4 && (
                <button
                  onClick={onUpgrade}
                  disabled={selectedSingleTower.units < selectedSingleTower.upgradeCost}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 ${
                    selectedSingleTower.units >= selectedSingleTower.upgradeCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20 animate-pulse'
                      : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  }`}
                  title={`Upgrade Node to Level ${selectedSingleTower.level + 1} (${selectedSingleTower.upgradeCost} units)`}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <span>Upgrade ({selectedSingleTower.upgradeCost}u)</span>
                </button>
              )}

              {onDeselectAll && (
                <button
                  onClick={onDeselectAll}
                  className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                  title="Deselect Node [Esc]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* COMMANDER POWERS BAR (Q, W, E, R) */}
        <div className="w-full flex items-center justify-between gap-1 p-1.5 rounded-xl bg-slate-950/90 border border-slate-700/80 shadow-lg backdrop-blur-md overflow-x-auto">
          <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-wider hidden sm:inline px-1 shrink-0">
            POWERS:
          </span>
          <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-around sm:justify-start shrink-0">
            {commanderPowerList.map((item) => {
              const Icon = item.icon;
              const power = item.power;
              const isReady = power.ready;
              const pctOnCooldown = !isReady
                ? (power.currentCooldown / power.maxCooldown) * 100
                : 0;

              return (
                <button
                  key={item.type}
                  onClick={() => onUseCommanderPower(item.type)}
                  className={`relative flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border text-xs font-bold transition-all active:scale-95 shrink-0 ${
                    isReady
                      ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-600 shadow-sm hover:border-cyan-400'
                      : 'bg-slate-950 text-slate-500 border-slate-800 opacity-60'
                  }`}
                  title={`${power.name} [Key ${power.key}] - ${power.shortDesc}`}
                >
                  {!isReady && (
                    <div
                      style={{ width: `${pctOnCooldown}%` }}
                      className="absolute inset-0 bg-slate-800/60 rounded-lg pointer-events-none"
                    />
                  )}
                  <Icon className={`w-3.5 h-3.5 ${isReady ? 'text-cyan-400' : 'text-slate-600'}`} />
                  <span className="text-[10px] hidden md:inline">{power.name.split(' ')[0]}</span>
                  <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
                    {isReady ? `[${power.key}]` : `${power.currentCooldown.toFixed(0)}s`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block shrink-0" />

          {/* Quick Arsenal Power-Ups */}
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            {quickPowerUps.slice(0, 3).map((p) => {
              const Icon = p.icon;
              const owned = progress.powerUpInventory[p.type] || 0;
              const isActive = (p.activeTimer || 0) > 0;
              return (
                <button
                  key={p.type}
                  onClick={() => onUsePowerUp(p.type)}
                  className={`flex items-center gap-1 px-1.5 py-1 rounded-lg text-[10px] font-bold border transition-all active:scale-95 shrink-0 ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-extrabold animate-pulse'
                      : owned > 0
                      ? 'bg-slate-800 text-white border-slate-600'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                  title={`${p.label} - ${owned > 0 ? `Owned: ${owned}` : `Buy & Deploy (${p.cost}g)`}`}
                >
                  <Icon className={`w-3 h-3 ${isActive ? 'text-slate-950' : p.color}`} />
                  <span>{p.label.split(' ')[0]}</span>
                  <span className="font-mono text-[9px] text-amber-300">
                    {owned > 0 ? `x${owned}` : `${p.cost}g`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM COMMAND CONSOLE: Troops % | All [A] | Upgrade All [U] */}
        <div className="w-full flex items-center justify-between gap-1 sm:gap-1.5 rounded-xl bg-slate-900/95 p-1.5 sm:p-2 backdrop-blur-md border border-slate-700/80 shadow-xl overflow-x-auto">
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-0.5 hidden sm:inline">
              Troops:
            </span>
            {([25, 50, 75, 100] as DispatchPercent[]).map((pct, idx) => {
              const isSelected = dispatchPercent === pct;
              return (
                <button
                  key={pct}
                  onClick={() => setDispatchPercent(pct)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all shrink-0 ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30 font-extrabold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {pct}%
                  <span className="ml-0.5 text-[8px] opacity-70 hidden md:inline">[{idx + 1}]</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              onClick={onSelectAll}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all active:scale-95 shrink-0"
              title="Select All Friendly Towers [A]"
            >
              <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
              <span>All [A]</span>
            </button>

            <button
              onClick={onUpgrade}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 shrink-0 ${
                canUpgradeAny
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/30 animate-pulse'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-slate-200'
              }`}
              title="Upgrade Tower [U]"
            >
              <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-300" />
              <span>Upgrade [U]</span>
              {selectedTowers.length > 1 && (
                <span className="text-[9px] px-1 py-0.5 rounded bg-slate-950/40 text-emerald-200 font-mono">
                  ({selectedTowers.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Google AdMob Smart Banner */}
        {progress.adMobConfig?.bannerEnabled && (
          <div
            onClick={onOpenAdMob}
            className="w-full h-7 px-2.5 rounded-lg bg-slate-950/90 border border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400 hover:border-slate-700 cursor-pointer shadow-md transition-colors"
            title="Google AdMob Smart Banner - Click to earn +250 Free Gold"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1 py-0.5 rounded bg-blue-600/30 text-blue-400 font-bold text-[8px] border border-blue-500/40 shrink-0">
                AdMob
              </span>
              <span className="truncate text-slate-300 font-sans text-[10px]">
                Dominate the 3D battlefield • Tap here to claim +250 Free Gold via Rewarded Video
              </span>
            </div>

            <div className="flex items-center gap-1 text-cyan-400 font-bold shrink-0 text-[10px] ml-2">
              <Tv className="w-3 h-3" />
              <span className="hidden sm:inline">Earn Reward</span>
              <ChevronRight className="w-3 h-3 text-slate-500" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

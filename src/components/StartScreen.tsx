import React from 'react';
import { PlayerProgress } from '../types/game';
import {
  Play,
  Swords,
  HelpCircle,
  Trophy,
  Volume2,
  VolumeX,
  Shield,
  ShieldCheck,
  Crosshair,
  Zap,
  User,
  Sparkles,
  Bot,
  Video,
  ShoppingBag,
  Tv,
  Maximize2,
  Minimize2,
  Lock,
  Wallet,
} from 'lucide-react';

interface StartScreenProps {
  progress: PlayerProgress;
  isAdmin?: boolean;
  onStartCampaign: () => void;
  onOpenLevelSelect: () => void;
  onOpenSkirmish: () => void;
  onOpenAILevelGenerator: () => void;
  onOpenPractice: () => void;
  onOpenReplays: () => void;
  onOpenTutorial: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  onOpenShop: () => void;
  onOpenAdMob: () => void;
  onOpenWallet?: () => void;
  onOpenFirebaseAuth?: () => void;
  onOpenContact?: () => void;
  onOpenAdmin?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  toggleSound: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  progress,
  isAdmin = false,
  onStartCampaign,
  onOpenLevelSelect,
  onOpenSkirmish,
  onOpenAILevelGenerator,
  onOpenPractice,
  onOpenReplays,
  onOpenTutorial,
  onOpenLeaderboard,
  onOpenProfile,
  onOpenShop,
  onOpenAdMob,
  onOpenWallet,
  onOpenFirebaseAuth,
  onOpenContact,
  onOpenAdmin,
  isFullscreen,
  onToggleFullscreen,
  toggleSound,
}) => {
  const totalStars = Object.values(progress.levelStars).reduce((sum, s) => sum + s, 0);
  const profile = progress.profile;
  const hasLinkedId = Boolean(
    profile?.connectedProviders &&
      (profile.connectedProviders.google ||
        profile.connectedProviders.apple ||
        profile.connectedProviders.facebook)
  );

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-y-auto px-4 py-5 sm:py-8 text-slate-100 tactical-grid">
      {/* Background radial glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-rose-500/10 blur-[120px]" />

      {/* Top Header / Profile & Audio & Armory Quick Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between z-10 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
            SYSTEM ONLINE // V3.0 TACTICAL DOMINION
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* AdMob Free Gold Button (Visible to Everyone) */}
          <button
            onClick={onOpenAdMob}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold text-xs shadow-md transition-all active:scale-95"
            title="Google AdMob - Free Gold"
          >
            <Tv className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono">+Free Gold</span>
          </button>

          {/* 10% Revenue Share Wallet button */}
          {onOpenWallet && (
            <button
              onClick={onOpenWallet}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-bold text-xs shadow-md transition-all active:scale-95"
              title="Player 10% Revenue Share Wallet"
            >
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono">${(progress.wallet?.availableBalanceUsd || 0).toFixed(2)}</span>
            </button>
          )}

          {/* Shop button */}
          <button
            onClick={onOpenShop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/50 text-amber-300 font-bold text-xs shadow-md transition-all active:scale-95"
            title="Armory & Shop"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono">{progress.gold}g</span>
          </button>

          {/* Commander Profile button */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-200 transition-all shadow-md group"
          >
            <div className="relative">
              <User className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              {hasLinkedId && (
                <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[11px] leading-tight text-white font-bold truncate max-w-[110px]">
                {profile?.callsign || 'Commander'}
              </span>
              <span className="text-[9px] font-mono text-cyan-400 leading-tight">
                {hasLinkedId ? 'ID Synced' : 'Connect ID'}
              </span>
            </div>
          </button>

          {/* Fullscreen button */}
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all active:scale-95 shadow-md"
              title={isFullscreen ? 'Exit Fullscreen [F]' : 'Enter Fullscreen [F]'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-cyan-400" />
              ) : (
                <Maximize2 className="w-4 h-4 text-cyan-400" />
              )}
              <span className="hidden sm:inline">{isFullscreen ? 'WINDOW' : 'FULL'}</span>
            </button>
          )}

          {/* Audio toggle */}
          <button
            onClick={toggleSound}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden sm:inline">{progress.soundEnabled ? 'ON' : 'MUTED'}</span>
          </button>
        </div>
      </div>

      {/* Main Title Banner */}
      <div className="flex flex-col items-center text-center my-auto py-4 z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold mb-2 shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>TRUE 3D ISOMETRIC WARFARE • EMBERHOLD VISUALS</span>
        </div>

        <h1 className="font-heading text-6xl sm:text-7xl md:text-8xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-cyan-500 drop-shadow-[0_0_35px_rgba(6,182,212,0.5)]">
          TOWER WAR
        </h1>
        <h2 className="text-lg sm:text-2xl font-bold tracking-[0.25em] text-slate-300 uppercase -mt-2 sm:-mt-4 mb-4">
          DOMINION
        </h2>

        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mb-6 leading-relaxed">
          Command frontline bases, establish supply routes, upgrade fortified citadels, and deploy active commander powers in fast-paced 3D node warfare.
        </p>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-md">
          <button
            onClick={onStartCampaign}
            className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-2xl font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>PLAY CAMPAIGN</span>
          </button>

          <button
            onClick={onOpenAILevelGenerator}
            className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-heading text-2xl font-bold uppercase tracking-wider shadow-lg shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Bot className="w-5 h-5 text-cyan-300 animate-pulse" />
            <span>AI GENERATOR</span>
          </button>
        </div>

        {/* Secondary Buttons Row 1 (Skirmish, Practice Lab, Replays) */}
        <div className="grid grid-cols-3 gap-2 mt-3 w-full max-w-md">
          <button
            onClick={onOpenSkirmish}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-heading text-lg font-bold uppercase tracking-wide transition-all active:scale-95"
          >
            <Swords className="w-4 h-4 text-rose-400" />
            <span>Skirmish</span>
          </button>

          <button
            onClick={onOpenPractice}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-heading text-lg font-bold uppercase tracking-wide transition-all active:scale-95"
          >
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Practice Lab</span>
          </button>

          <button
            onClick={onOpenReplays}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-heading text-lg font-bold uppercase tracking-wide transition-all active:scale-95"
          >
            <Video className="w-4 h-4 text-amber-400" />
            <span>Replays</span>
          </button>
        </div>

        {/* Secondary Buttons Row 2 (Levels, How to Play, Leaderboard, Account) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2 w-full max-w-md">
          <button
            onClick={onOpenLevelSelect}
            className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Levels ({totalStars}/48★)</span>
          </button>

          <button
            onClick={onOpenTutorial}
            className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all"
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span>How to Play</span>
          </button>

          <button
            onClick={onOpenLeaderboard}
            className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all"
          >
            <Trophy className="w-3.5 h-3.5 text-emerald-400" />
            <span>Hall of Fame</span>
          </button>

          {/* Firebase Login Button - ONLY FOR LOGGED IN ADMIN */}
          {isAdmin && hasLinkedId && (
            <button
              onClick={onOpenFirebaseAuth || onOpenProfile}
              className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/50 text-xs font-bold text-cyan-300 transition-all shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Firebase Login</span>
            </button>
          )}

          <button
            onClick={onOpenProfile}
            className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-all"
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile ({profile?.callsign?.split(' ')[0] || 'Cmdr'})</span>
          </button>

          {onOpenContact && (
            <button
              onClick={onOpenContact}
              className="flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/50 text-xs font-bold text-emerald-300 transition-all shadow-sm"
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Contact / Support</span>
            </button>
          )}

          {/* Master Admin Console Button - ONLY FOR LOGGED IN ADMIN */}
          {isAdmin && hasLinkedId && onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-amber-400 border border-slate-800 transition-colors"
              title="Master Admin Console (Restricted)"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feature Showcase Grid */}
      <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-2 z-10 pt-3 border-t border-slate-800/80">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
          <div className="p-1.5 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">Tower Specs</div>
            <div className="text-[10px] text-slate-400">Gatling, Sniper, Mortar</div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
          <div className="p-1.5 rounded-lg bg-blue-950/70 border border-blue-500/40 text-blue-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">Unit Synergy</div>
            <div className="text-[10px] text-slate-400">Infantry, Armor & Air</div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
          <div className="p-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-400">
            <Crosshair className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">High Ground</div>
            <div className="text-[10px] text-slate-400">+35% to +70% Range</div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
          <div className="p-1.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">Supply Lines</div>
            <div className="text-[10px] text-slate-400">+35% Throughput Speed</div>
          </div>
        </div>
      </div>
    </div>
  );
};

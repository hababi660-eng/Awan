import React from 'react';
import { Volume2, VolumeX, Play, RotateCcw, Grid, Home, ShoppingBag, User, Maximize2, Minimize2, HelpCircle, Lock } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onLevelSelect: () => void;
  onMainMenu: () => void;
  onOpenProfile?: () => void;
  onOpenShop?: () => void;
  onOpenContact?: () => void;
  onOpenAdmin?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  volume: number;
  setVolume: (vol: number) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onLevelSelect,
  onMainMenu,
  onOpenProfile,
  onOpenShop,
  onOpenContact,
  onOpenAdmin,
  isFullscreen,
  onToggleFullscreen,
  soundEnabled,
  toggleSound,
  volume,
  setVolume,
}) => {
  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onResume();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700/80 p-6 shadow-2xl flex flex-col gap-5 text-slate-100">
        <div className="text-center">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
            SIMULATION SUSPENDED
          </span>
          <h2 className="font-heading text-4xl font-bold uppercase tracking-wide text-white">
            GAME PAUSED
          </h2>
        </div>

        {/* Audio Controls */}
        <div className="flex flex-col gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">AUDIO VOLUME</span>
            <button
              onClick={toggleSound}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={soundEnabled ? volume : 0}
            onChange={e => setVolume(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-xl font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>RESUME [SPACE]</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm active:scale-95 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RESTART LEVEL [R]</span>
          </button>

          <button
            onClick={onLevelSelect}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm active:scale-95 transition-all"
          >
            <Grid className="w-4 h-4 text-amber-400" />
            <span>LEVEL SELECT</span>
          </button>

          {onOpenShop && (
            <button
              onClick={onOpenShop}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 border border-amber-500/50 text-amber-300 font-bold text-sm active:scale-95 transition-all"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span>WAR ARMORY & POWER-UP SHOP</span>
            </button>
          )}

          {onOpenProfile && (
            <button
              onClick={onOpenProfile}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/50 text-cyan-300 font-bold text-sm active:scale-95 transition-all"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span>COMMANDER PROFILE & CONNECT IDS</span>
            </button>
          )}

          {onOpenContact && (
            <button
              onClick={onOpenContact}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold text-sm active:scale-95 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>CONTACT & PLAYER SUPPORT</span>
            </button>
          )}

          {onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-amber-300 font-mono text-xs transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>ADMIN CONSOLE</span>
            </button>
          )}

          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm active:scale-95 transition-all"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-cyan-400" />
              ) : (
                <Maximize2 className="w-4 h-4 text-cyan-400" />
              )}
              <span>{isFullscreen ? 'WINDOWED VIEW' : 'FULLSCREEN VIEW [F]'}</span>
            </button>
          )}

          <button
            onClick={onMainMenu}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl hover:bg-slate-800/80 text-slate-400 hover:text-slate-200 text-xs font-semibold transition-all"
          >
            <Home className="w-3.5 h-3.5" />
            <span>MAIN MENU</span>
          </button>
        </div>
      </div>
    </div>
  );
};

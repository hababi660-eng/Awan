import React from 'react';
import { CAMPAIGN_LEVELS } from '../game/levels';
import { PlayerProgress } from '../types/game';
import { ArrowLeft, Lock, Trophy } from 'lucide-react';
import { NativeAdCard } from './NativeAdCard';

interface LevelSelectModalProps {
  progress: PlayerProgress;
  onSelectLevel: (levelIndex: number) => void;
  onBack: () => void;
  onNativeImpression?: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  progress,
  onSelectLevel,
  onBack,
  onNativeImpression,
}) => {
  const totalStars = Object.values(progress.levelStars).reduce((sum, s) => sum + s, 0);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-slate-950/95 backdrop-blur-lg p-3 sm:p-6 overflow-y-auto text-slate-100 tactical-grid">
      {/* Top Bar */}
      <div className="w-full max-w-5xl flex items-center justify-between pb-4 border-b border-slate-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>BACK</span>
        </button>

        <div className="flex flex-col items-center text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wider text-cyan-400">
            CAMPAIGN MISSIONS
          </h2>
          <span className="text-xs text-slate-400">SELECT YOUR SECTOR INVASION</span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-300 text-xs font-bold">
          <Trophy className="w-4 h-4 text-amber-400 fill-current" />
          <span>{totalStars} / 48 ★</span>
        </div>
      </div>

      {/* Levels Grid */}
      <div className="w-full max-w-5xl my-auto py-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {CAMPAIGN_LEVELS.map((lvl, idx) => {
          const isUnlocked = lvl.id <= progress.unlockedLevel;
          const stars = progress.levelStars[lvl.id] || 0;
          const bestScore = progress.levelScores[lvl.id] || 0;

          const diffColors = {
            easy: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40',
            medium: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40',
            hard: 'text-amber-400 border-amber-500/40 bg-amber-950/40',
            expert: 'text-rose-400 border-rose-500/40 bg-rose-950/40',
          };

          return (
            <button
              key={lvl.id}
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(idx)}
              className={`group relative flex flex-col justify-between p-3.5 sm:p-4 rounded-xl border text-left transition-all ${
                isUnlocked
                  ? 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 hover:border-cyan-400/80 hover:shadow-lg hover:shadow-cyan-500/15 cursor-pointer active:scale-95'
                  : 'bg-slate-950/40 border-slate-900 opacity-60 cursor-not-allowed'
              }`}
            >
              {/* Level Number & Difficulty Badge */}
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-xs font-bold text-slate-400">MISSION {lvl.id}</span>
                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${diffColors[lvl.difficulty]}`}>
                  {lvl.difficulty}
                </span>
              </div>

              {/* Title & Subtitle */}
              <div className="my-2">
                <div className="font-heading text-xl sm:text-2xl font-bold uppercase tracking-wide text-white group-hover:text-cyan-300 transition-colors">
                  {lvl.name}
                </div>
                <div className="text-[11px] text-slate-400 line-clamp-1">{lvl.subtitle}</div>
              </div>

              {/* Stars & Best Score or Lock */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 mt-1">
                {isUnlocked ? (
                  <>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map(s => (
                        <span
                          key={s}
                          className={`text-sm ${s <= stars ? 'text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]' : 'text-slate-700'}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    {bestScore > 0 ? (
                      <span className="text-[10px] font-mono text-cyan-400 font-bold">{bestScore.toLocaleString()} PTS</span>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-bold">READY</span>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 text-slate-600 text-xs font-bold">
                    <Lock className="w-3.5 h-3.5" />
                    <span>LOCKED</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Native Sponsored Slot */}
      {progress.adMobConfig?.nativeEnabled && (
        <div className="w-full max-w-xl my-2">
          <NativeAdCard variant="compact" onImpression={onNativeImpression} />
        </div>
      )}

      {/* Bottom Footer */}
      <div className="text-center text-xs text-slate-500 pb-2">
        Earn 3 stars by capturing all hostile towers before the speed target time!
      </div>
    </div>
  );
};

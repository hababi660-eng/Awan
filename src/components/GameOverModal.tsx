import React, { useEffect } from 'react';
import { GameStats, LevelConfig } from '../types/game';
import confetti from 'canvas-confetti';
import {
  Trophy,
  RotateCcw,
  ArrowRight,
  Grid,
  Crosshair,
  ShieldCheck,
  Send,
  Skull,
  ArrowUpCircle,
  Sparkles,
} from 'lucide-react';

interface GameOverModalProps {
  result: 'victory' | 'defeat';
  stats: GameStats;
  level: LevelConfig;
  hasNextLevel: boolean;
  previousBestScore?: number;
  onNextLevel: () => void;
  onRestart: () => void;
  onLevelSelect: () => void;
  onPromptMilestoneBonus?: () => void;
  milestoneBonusClaimed?: boolean;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  result,
  stats,
  level,
  hasNextLevel,
  previousBestScore = 0,
  onNextLevel,
  onRestart,
  onLevelSelect,
  onPromptMilestoneBonus,
  milestoneBonusClaimed = false,
}) => {
  const isVictory = result === 'victory';
  const isNewHighScore = isVictory && stats.score > previousBestScore;

  // Confetti on 3-star victory or new high score
  useEffect(() => {
    if (isVictory) {
      if (stats.starsEarned === 3 || isNewHighScore) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#fbbf24', '#38bdf8', '#f43f5e', '#ffffff'],
        });
      }
    }
  }, [isVictory, stats.starsEarned, isNewHighScore]);

  const formattedTime = (secs: number) => {
    const s = Math.max(0, secs);
    return `${s.toFixed(1)}s`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-4 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
      <div className="w-full max-w-lg my-auto rounded-2xl bg-slate-900 border border-slate-700/90 p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-slate-100">
        {/* Header Banner */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold mb-1.5">
            {isVictory ? (
              <span className="text-emerald-400 bg-emerald-950/70 border border-emerald-500/40 px-3 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                TACTICAL DOMINION SECURED
              </span>
            ) : (
              <span className="text-rose-400 bg-rose-950/70 border border-rose-500/40 px-3 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <Skull className="w-3.5 h-3.5" />
                SECTOR GARRISON OVERRUN
              </span>
            )}
          </div>

          <h2
            className={`font-heading text-5xl sm:text-6xl font-black uppercase tracking-tight leading-none ${
              isVictory
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 drop-shadow-[0_0_25px_rgba(52,211,153,0.4)]'
                : 'text-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.4)]'
            }`}
          >
            {isVictory ? 'VICTORY!' : 'DEFEAT'}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {isVictory
              ? `You liberated ${level.name} and eliminated all hostile invaders!`
              : 'Your command outpost was destroyed. Regroup and reinforce your frontline.'}
          </p>
        </div>

        {/* Stars Display (Victory) */}
        {isVictory && (
          <div className="flex flex-col items-center gap-1.5 py-1">
            <div className="flex items-center gap-3">
              {[1, 2, 3].map(starNum => {
                const earned = starNum <= stats.starsEarned;
                return (
                  <div
                    key={starNum}
                    className={`transition-all duration-500 ${
                      earned
                        ? 'text-amber-400 scale-110 drop-shadow-[0_0_14px_rgba(251,191,36,0.7)]'
                        : 'text-slate-700'
                    }`}
                  >
                    <Trophy className="w-8 h-8 sm:w-10 sm:h-10 fill-current" />
                  </div>
                );
              })}
            </div>
            <div className="text-xs font-mono text-amber-300 font-bold">
              {stats.starsEarned === 3
                ? `★ 3 STARS: GOLDEN BLITZ (${formattedTime(stats.timeElapsed)} <= ${level.targetTimeSeconds}s)`
                : stats.starsEarned === 2
                ? `★ 2 STARS: SOLID TRIUMPH (${formattedTime(stats.timeElapsed)} <= ${(level.targetTimeSeconds * 1.5).toFixed(0)}s)`
                : '★ 1 STAR: SECTOR CONQUERED'}
            </div>
            {isNewHighScore && (
              <div className="px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-bold font-mono animate-bounce">
                🏆 NEW PERSONAL RECORD!
              </div>
            )}
          </div>
        )}

        {/* Score Hero Banner */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-slate-950/90 to-slate-900 border border-slate-800 shadow-inner">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Final Total Score
            </span>
            <span className="font-heading text-3xl sm:text-4xl font-extrabold text-amber-400 tracking-wide drop-shadow-sm">
              {stats.score.toLocaleString()} <span className="text-lg text-slate-300 font-bold">PTS</span>
            </span>
          </div>

          <div className="flex flex-col text-right">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Mission Time
            </span>
            <span className="font-mono text-2xl font-bold text-cyan-300">
              {formattedTime(stats.timeElapsed)}
            </span>
          </div>
        </div>

        {/* Score Breakdown (if available) */}
        {isVictory && stats.baseScore && (
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
              Score Calculation Breakdown
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-slate-300">
              <div className="flex justify-between">
                <span>Base Conquest:</span>
                <span className="text-emerald-400 font-bold">+{stats.baseScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Speed Bonus:</span>
                <span className="text-cyan-400 font-bold">+{stats.timeBonus || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Territory Held:</span>
                <span className="text-teal-400 font-bold">+{stats.territoryBonus || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Combat Slain:</span>
                <span className="text-rose-400 font-bold">+{stats.combatBonus || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Upgrades Built:</span>
                <span className="text-amber-400 font-bold">+{stats.upgradeBonus || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Casualty Loss:</span>
                <span className="text-rose-500 font-bold">-{stats.casualtyPenalty || 0}</span>
              </div>
            </div>
          </div>
        )}

        {/* Battlefield Combat Statistics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60">
            <Crosshair className="w-4 h-4 text-rose-400 shrink-0" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-bold">Hostiles Slain</div>
              <div className="text-sm font-mono font-bold text-white">{stats.enemyUnitsKilled}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60">
            <Send className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-bold">Troops Sent</div>
              <div className="text-sm font-mono font-bold text-white">{stats.playerUnitsSent}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-bold">Bases Claimed</div>
              <div className="text-sm font-mono font-bold text-white">{stats.towersCaptured}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/60">
            <ArrowUpCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-bold">Upgrades</div>
              <div className="text-sm font-mono font-bold text-white">{stats.upgradesPerformed}</div>
            </div>
          </div>
        </div>

        {/* Tactical Advice on Defeat */}
        {!isVictory && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs">
            <span className="font-bold">Tactical Intel: </span>
            <span>
              {level.mechanicHint ||
                'Upgrade your starting base quickly (Press "U") to increase garrison capacity and troop spawn speed before marching on contested towers.'}
            </span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col gap-2 pt-1">
          {isVictory && onPromptMilestoneBonus && !milestoneBonusClaimed && (
            <button
              onClick={onPromptMilestoneBonus}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-heading text-lg font-bold uppercase tracking-wider shadow-lg shadow-amber-500/25 active:scale-95 transition-all"
            >
              <Sparkles className="w-4 h-4 fill-current" />
              <span>CLAIM +300g VICTORY MILESTONE BONUS</span>
            </button>
          )}

          {isVictory && milestoneBonusClaimed && (
            <div className="w-full py-2 px-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold text-center flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>✓ +300g Milestone Bonus & 10% Share Credited!</span>
            </div>
          )}

          {isVictory && hasNextLevel && (
            <button
              onClick={onNextLevel}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-heading text-xl font-bold uppercase tracking-wider shadow-lg shadow-emerald-500/25 active:scale-95 transition-all"
            >
              <span>NEXT MISSION</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={onRestart}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-heading text-lg font-bold uppercase tracking-wider active:scale-95 transition-all ${
              !isVictory
                ? 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white shadow-lg shadow-rose-500/30'
                : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>REPLAY MISSION [R]</span>
          </button>

          <button
            onClick={onLevelSelect}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl hover:bg-slate-800/80 text-slate-300 text-xs font-bold transition-all"
          >
            <Grid className="w-4 h-4 text-cyan-400" />
            <span>CAMPAIGN MAP</span>
          </button>
        </div>
      </div>
    </div>
  );
};

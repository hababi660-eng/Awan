import React from 'react';
import { PlayerProgress } from '../types/game';
import { ArrowLeft, Trophy, ShieldCheck, Crosshair, Award, Trash2 } from 'lucide-react';

interface LeaderboardModalProps {
  progress: PlayerProgress;
  onClearProgress: () => void;
  onBack: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ progress, onClearProgress, onBack }) => {
  const totalStars = Object.values(progress.levelStars).reduce((sum, s) => sum + s, 0);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-slate-950/95 backdrop-blur-lg p-3 sm:p-6 overflow-y-auto text-slate-100 tactical-grid">
      <div className="w-full max-w-3xl flex flex-col h-full my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>BACK</span>
          </button>
          <div className="text-center">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wider text-cyan-400">
              COMMAND RECORD
            </h2>
            <span className="text-xs text-slate-400">HIGH SCORES & COMBAT ACHIEVEMENTS</span>
          </div>
          <div className="w-16" />
        </div>

        {/* Career Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Stars Claimed</div>
              <div className="text-lg font-mono font-bold text-amber-400">{totalStars} / 48 ★</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Victories</div>
              <div className="text-lg font-mono font-bold text-cyan-400">{progress.totalVictories}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bases Captured</div>
              <div className="text-lg font-mono font-bold text-emerald-400">{progress.totalTowersCaptured}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
            <Crosshair className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Campaign Level</div>
              <div className="text-lg font-mono font-bold text-rose-400">Sector {progress.unlockedLevel}</div>
            </div>
          </div>
        </div>

        {/* High Scores List */}
        <div className="flex-1 overflow-y-auto p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <h3 className="font-heading text-xl font-bold uppercase tracking-wider text-slate-200 mb-3">
            TOP MISSION LOGS
          </h3>

          {progress.highScores.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No battle records logged yet. Complete campaign or skirmish missions to earn a spot in the archives!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {progress.highScores.map((entry, idx) => (
                <div
                  key={entry.id || idx}
                  className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-500 w-5">#{idx + 1}</span>
                    <div>
                      <div className="font-bold text-white text-sm">{entry.levelName}</div>
                      <div className="text-[10px] text-slate-400">
                        {entry.date} • {Math.floor(entry.timeSeconds)}s clear time
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex text-amber-400 text-xs">
                      {Array.from({ length: entry.stars }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                    <span className="font-mono font-bold text-sm text-cyan-400">
                      {entry.score.toLocaleString()} PTS
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Reset Data Option */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-800 mt-2">
          <span className="text-[10px] text-slate-500">SAVED LOCALLY IN CLIENT STORAGE</span>
          <button
            onClick={() => {
              if (window.confirm('Reset all campaign progress, stars, and records?')) {
                onClearProgress();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-950/40 text-slate-500 hover:text-rose-400 text-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};

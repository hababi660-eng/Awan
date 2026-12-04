import React, { useState } from 'react';
import { SkirmishOptions } from '../game/levels';
import { ArrowLeft, Swords, MapPin, Users, Gauge } from 'lucide-react';

interface SkirmishModalProps {
  onLaunch: (options: SkirmishOptions) => void;
  onBack: () => void;
}

export const SkirmishModal: React.FC<SkirmishModalProps> = ({ onLaunch, onBack }) => {
  const [size, setSize] = useState<SkirmishOptions['size']>('medium');
  const [aiCount, setAiCount] = useState<SkirmishOptions['aiCount']>(2);
  const [difficulty, setDifficulty] = useState<SkirmishOptions['difficulty']>('medium');

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onBack();
      }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-lg p-3 sm:p-4 overflow-y-auto text-slate-100 tactical-grid"
    >
      <div className="w-full max-w-lg my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-300 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>BACK</span>
          </button>
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold uppercase tracking-wider text-cyan-400">
              CUSTOM SKIRMISH
            </h2>
            <span className="text-[11px] text-slate-400">PROCEDURAL BATTLEFIELD GENERATOR</span>
          </div>
          <div className="w-16" />
        </div>

        {/* Setting 1: Map Size */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>SECTOR SIZE</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'small', label: 'SMALL', desc: '7 Towers (Fast)' },
                { id: 'medium', label: 'MEDIUM', desc: '10 Towers (Balanced)' },
                { id: 'large', label: 'LARGE', desc: '14 Towers (Epic)' },
              ] as const
            ).map(opt => (
              <button
                key={opt.id}
                onClick={() => setSize(opt.id)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  size === opt.id
                    ? 'bg-cyan-950/70 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-bold font-mono">{opt.label}</div>
                <div className="text-[10px] opacity-75">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Setting 2: Hostile AI Factions */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Users className="w-4 h-4 text-rose-400" />
            <span>HOSTILE FACTIONS</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { count: 1, label: '1 ENEMY', sub: 'Crimson' },
                { count: 2, label: '2 ENEMIES', sub: 'Crimson & Void' },
                { count: 3, label: '3 ENEMIES', sub: '4-Way Battle' },
              ] as const
            ).map(opt => (
              <button
                key={opt.count}
                onClick={() => setAiCount(opt.count)}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  aiCount === opt.count
                    ? 'bg-rose-950/70 border-rose-400 text-rose-300 shadow-md shadow-rose-500/20'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-bold font-mono">{opt.label}</div>
                <div className="text-[10px] opacity-75">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Setting 3: AI Difficulty */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Gauge className="w-4 h-4 text-amber-400" />
            <span>TACTICAL DIFFICULTY</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {(['easy', 'medium', 'hard', 'expert'] as const).map(diff => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`py-2 rounded-xl border text-center text-xs font-bold font-mono uppercase transition-all ${
                  difficulty === diff
                    ? 'bg-amber-950/70 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Launch Button */}
        <button
          onClick={() => onLaunch({ size, aiCount, difficulty })}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-2xl font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/30 hover:scale-[1.01] active:scale-95 transition-all mt-2"
        >
          <Swords className="w-6 h-6 fill-current" />
          <span>LAUNCH SKIRMISH</span>
        </button>
      </div>
    </div>
  );
};

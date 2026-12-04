import React, { useEffect, useRef } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { ADMOB_AD_UNITS } from '../config/admobConfig';

interface NativeAdCardProps {
  onImpression?: () => void;
  variant?: 'compact' | 'card' | 'banner_slot';
}

export const NativeAdCard: React.FC<NativeAdCardProps> = ({ onImpression, variant = 'card' }) => {
  const impressionRecorded = useRef<boolean>(false);

  useEffect(() => {
    if (!impressionRecorded.current && onImpression) {
      impressionRecorded.current = true;
      onImpression();
    }
  }, [onImpression]);

  if (variant === 'compact') {
    return (
      <div className="w-full p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="px-1 py-0.2 rounded bg-blue-600/30 text-blue-400 font-bold text-[8px] font-mono border border-blue-500/40">
            Ad
          </span>
          <span className="text-white font-bold truncate max-w-[200px]">Cloud Strategy Engine Pro</span>
          <span className="text-[10px] text-slate-400 hidden sm:inline">• Free for Commanders</span>
        </div>
        <button
          onClick={() => window.open('https://admob.google.com', '_blank')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-[10px] transition-colors"
        >
          <span>Install</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full p-3.5 rounded-2xl bg-gradient-to-br from-slate-950/90 to-slate-900 border border-slate-800 hover:border-cyan-500/30 transition-all flex flex-col gap-2.5 text-slate-100 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded bg-blue-600/30 text-blue-400 font-bold text-[9px] font-mono border border-blue-500/40">
            AdChoices
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            Native Advanced ({ADMOB_AD_UNITS.nativeAdvanced.slice(-10)})
          </span>
        </div>

        <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          10% Share Credited
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-indigo-700 flex items-center justify-center text-white font-bold text-lg shadow-md shrink-0">
          ⚡
        </div>

        <div className="flex flex-col">
          <h4 className="text-sm font-bold text-white leading-tight">Vanguard Hyper Tactical Hub</h4>
          <p className="text-xs text-slate-400 leading-snug mt-0.5">
            Optimize real-time node conquests and army management with automated tactical routing.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
        <div className="flex items-center gap-1 text-amber-400 text-xs">
          <span>★★★★★</span>
          <span className="text-[10px] text-slate-400 ml-1">4.9 (18k)</span>
        </div>

        <button
          onClick={() => window.open('https://admob.google.com', '_blank')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold font-heading uppercase tracking-wider transition-all shadow-md active:scale-95"
        >
          <span>Explore App</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

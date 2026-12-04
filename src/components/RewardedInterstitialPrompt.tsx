import React from 'react';
import { Sparkles, X, Tv } from 'lucide-react';
import { ADMOB_AD_UNITS } from '../config/admobConfig';

interface RewardedInterstitialPromptProps {
  bonusAmount: number;
  onAccept: () => void;
  onDecline: () => void;
}

export const RewardedInterstitialPrompt: React.FC<RewardedInterstitialPromptProps> = ({
  bonusAmount,
  onAccept,
  onDecline,
}) => {
  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
      <div className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-amber-500/50 p-5 shadow-2xl flex flex-col gap-4 text-slate-100">
        <button
          onClick={onDecline}
          className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center gap-2 pt-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30">
            <Sparkles className="w-8 h-8 fill-current animate-pulse" />
          </div>

          <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
            VICTORY MILESTONE BONUS
          </span>
          <h3 className="font-heading text-2xl font-bold uppercase text-white">
            DOUBLE YOUR REWARD!
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
            Watch a quick 5-second sponsor briefing to claim an extra{' '}
            <strong className="text-amber-300 font-mono font-bold">+{bonusAmount} Gold</strong> and earn a 10% cash share to your Player Wallet!
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-slate-400 text-center">
          Ad Unit: {ADMOB_AD_UNITS.rewardedInterstitial.slice(-10)} • Opt-in Rewarded Interstitial
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onAccept}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-heading text-lg font-bold uppercase tracking-wider shadow-lg shadow-amber-500/25 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Tv className="w-4 h-4" />
            <span>Watch Briefing (+{bonusAmount}g)</span>
          </button>

          <button
            onClick={onDecline}
            className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-bold transition-colors"
          >
            No Thanks, Continue
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { AdDisplayRequest } from '../services/adMobService';
import { X, Sparkles, CheckCircle2, Play, Volume2, ExternalLink } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface AdOverlayModalProps {
  request: AdDisplayRequest;
  onDismiss: () => void;
}

export const AdOverlayModal: React.FC<AdOverlayModalProps> = ({ request, onDismiss }) => {
  const [countdown, setCountdown] = useState<number>(request.countdownSeconds || 5);
  const [canSkip, setCanSkip] = useState<boolean>(false);
  const [rewardGranted, setRewardGranted] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    soundManager.playClick();
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);

          // If rewarded, grant the reward once countdown reaches 0
          if ((request.format === 'rewarded' || request.format === 'rewarded_interstitial') && !rewardGranted) {
            setRewardGranted(true);
            soundManager.playCoin();
            request.onReward?.({
              type: request.rewardType || 'gold',
              amount: request.rewardAmount || 100,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request, rewardGranted]);

  const handleClose = () => {
    request.onClosed?.();
    onDismiss();
  };

  const formatLabels = {
    app_open: 'Google AdMob App Open Ad',
    interstitial: 'Google AdMob Interstitial Ad',
    rewarded: 'Google AdMob Rewarded Video Ad',
    rewarded_interstitial: 'Google AdMob Rewarded Interstitial Ad',
    native: 'Google AdMob Native Ad',
    banner: 'Google AdMob Banner Ad',
  };

  const isRewardedType = request.format === 'rewarded' || request.format === 'rewarded_interstitial';

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-5 select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Top Ad Header Bar */}
        <div className="flex items-center justify-between p-3 bg-slate-950/90 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-blue-600/30 text-blue-400 font-bold text-[9px] font-mono border border-blue-500/40">
              AdChoices
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-300">
              {formatLabels[request.format]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Toggle */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>

            {/* Close / Skip button */}
            {canSkip || request.skippable ? (
              <button
                onClick={handleClose}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold font-mono transition-all border border-slate-600 active:scale-95"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono font-bold text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>Reward in {countdown}s</span>
              </div>
            )}
          </div>
        </div>

        {/* Video / Creative Viewport Simulation */}
        <div className="relative w-full h-64 sm:h-72 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/50 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          {/* Animated Background Pulse */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12)_0%,transparent_70%)] pointer-events-none" />

          {/* Ad Creative Badge */}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-xl shadow-cyan-500/20">
              {isRewardedType ? (
                <Sparkles className="w-8 h-8 fill-current" />
              ) : (
                <Play className="w-8 h-8 fill-current" />
              )}
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">
                OFFICIAL SPONSOR SPOTLIGHT
              </span>
              <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-wide mt-0.5">
                {request.title}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                {request.description}
              </p>
            </div>

            {/* Reward Confirmation status badge */}
            {rewardGranted && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-300 text-xs font-mono font-bold animate-in zoom-in-95">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  REWARD CONFIRMED: +{request.rewardAmount} {request.rewardType?.toUpperCase()}!
                </span>
              </div>
            )}
          </div>

          {/* Bottom Countdown Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-950">
            <div
              style={{
                width: `${((request.countdownSeconds - countdown) / request.countdownSeconds) * 100}%`,
              }}
              className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-1000"
            />
          </div>
        </div>

        {/* Ad Footer & Call-to-Action Bar */}
        <div className="p-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-400">
              Target Ad Unit: <strong className="text-slate-300">{request.adUnitId.split('/').pop()}</strong>
            </span>
            <span className="text-[10px] text-slate-500 font-sans">
              10% of revenue generated from this impression is credited to your Player Wallet.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.open('https://admob.google.com', '_blank')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-700 transition-colors"
            >
              <span>Learn More</span>
              <ExternalLink className="w-3 h-3 text-cyan-400" />
            </button>

            {canSkip && (
              <button
                onClick={handleClose}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold uppercase tracking-wider font-heading transition-all shadow-md active:scale-95"
              >
                Return to Game
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

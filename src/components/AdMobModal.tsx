import React, { useState } from 'react';
import { AdMobConfig, AdFormat } from '../types/game';
import {
  ADMOB_APP_NAME,
  ADMOB_APP_ID,
  ADMOB_AD_UNITS,
  REVENUE_SHARE_RATE,
} from '../config/admobConfig';
import {
  X,
  Tv,
  Coins,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  MousePointer,
  Wallet,
  Play,
} from 'lucide-react';

interface AdMobModalProps {
  config: AdMobConfig;
  onUpdateConfig: (newConfig: AdMobConfig) => void;
  onRewardClaimed: (amount: number, type: 'gold' | 'life') => void;
  onTestAdFormat?: (format: AdFormat) => void;
  onOpenWallet?: () => void;
  onClose: () => void;
}

export const AdMobModal: React.FC<AdMobModalProps> = ({
  config,
  onUpdateConfig,
  onRewardClaimed,
  onTestAdFormat,
  onOpenWallet,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'rewarded' | 'formats' | 'settings'>('rewarded');
  const [isWatchingAd, setIsWatchingAd] = useState<boolean>(false);
  const [adCountdown, setAdCountdown] = useState<number>(5);
  const [rewardClaimed, setRewardClaimed] = useState<boolean>(false);

  // Form states for settings
  const [publisherId, setPublisherId] = useState(config.publisherId || 'pub-6199828614841979');
  const [appOpenId, setAppOpenId] = useState(config.appOpenAdUnitId || ADMOB_AD_UNITS.appOpen);
  const [bannerId, setBannerId] = useState(config.bannerAdUnitId || ADMOB_AD_UNITS.banner);
  const [interstitialId, setInterstitialId] = useState(config.interstitialAdUnitId || ADMOB_AD_UNITS.interstitial);
  const [rewardedId, setRewardedId] = useState(config.rewardedAdUnitId || ADMOB_AD_UNITS.rewarded);
  const [rewardedInterstitialId, setRewardedInterstitialId] = useState(
    config.rewardedInterstitialAdUnitId || ADMOB_AD_UNITS.rewardedInterstitial
  );
  const [nativeId, setNativeId] = useState(config.nativeAdUnitId || ADMOB_AD_UNITS.nativeAdvanced);
  const [testMode, setTestMode] = useState(config.testMode);
  const [bannerEnabled, setBannerEnabled] = useState(config.bannerEnabled);

  // Watch Rewarded Video Ad simulation
  const handleStartRewarded = (rewardType: 'gold' | 'life') => {
    setIsWatchingAd(true);
    setAdCountdown(5);
    setRewardClaimed(false);

    const timer = setInterval(() => {
      setAdCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsWatchingAd(false);
          setRewardClaimed(true);

          const rewardAmount = rewardType === 'gold' ? 250 : 1;
          onRewardClaimed(rewardAmount, rewardType);

          onUpdateConfig({
            ...config,
            totalImpressions: config.totalImpressions + 1,
            totalClicks: config.totalClicks + 1,
            estimatedRevenue: Number((config.estimatedRevenue + 0.0285).toFixed(4)),
          });

          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSaveSettings = () => {
    onUpdateConfig({
      ...config,
      appName: ADMOB_APP_NAME,
      appId: ADMOB_APP_ID,
      publisherId,
      appOpenAdUnitId: appOpenId,
      bannerAdUnitId: bannerId,
      interstitialAdUnitId: interstitialId,
      rewardedAdUnitId: rewardedId,
      rewardedInterstitialAdUnitId: rewardedInterstitialId,
      nativeAdUnitId: nativeId,
      testMode,
      bannerEnabled,
    });
    onClose();
  };

  const adUnitsList = [
    {
      format: 'app_open' as AdFormat,
      name: '1. App Open Ads',
      id: ADMOB_AD_UNITS.appOpen,
      desc: 'Triggers when player launches or resumes app from background (respects 3-min cooldown)',
      badge: 'Launch / Resume',
      color: 'text-sky-400',
    },
    {
      format: 'banner' as AdFormat,
      name: '2. Banner Ads',
      id: ADMOB_AD_UNITS.banner,
      desc: 'Unobtrusive smart banner rendered at the bottom of non-blocking menus & consoles',
      badge: 'Unobtrusive Bottom',
      color: 'text-blue-400',
    },
    {
      format: 'interstitial' as AdFormat,
      name: '3. Interstitial Ads',
      id: ADMOB_AD_UNITS.interstitial,
      desc: 'Full-screen ads shown at natural breaks between missions or when returning to menu',
      badge: 'Natural Breaks',
      color: 'text-amber-400',
    },
    {
      format: 'rewarded' as AdFormat,
      name: '4. Rewarded Video Ads',
      id: ADMOB_AD_UNITS.rewarded,
      desc: 'Player opts in to watch full briefing in exchange for +250 Gold or +1 Extra Life',
      badge: 'Opt-in Reward',
      color: 'text-emerald-400',
    },
    {
      format: 'rewarded_interstitial' as AdFormat,
      name: '5. Rewarded Interstitial Ads',
      id: ADMOB_AD_UNITS.rewardedInterstitial,
      desc: 'Prompted at victory milestones to double gold rewards before loading',
      badge: 'Milestone Bonus',
      color: 'text-purple-400',
    },
    {
      format: 'native' as AdFormat,
      name: '6. Native Advanced Ads',
      id: ADMOB_AD_UNITS.nativeAdvanced,
      desc: 'Seamlessly styled tactical sponsor cards matching the 3D diorama aesthetic',
      badge: 'Native Cards',
      color: 'text-cyan-400',
    },
  ];

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-2xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-400">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  GOOGLE ADMOB MONETIZATION
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
                  {ADMOB_APP_NAME}
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                APP ID: {ADMOB_APP_ID} • {(REVENUE_SHARE_RATE * 100).toFixed(0)}% PLAYER REVENUE SHARE
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector & Wallet Shortcut */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-bold flex-1">
            <button
              onClick={() => setActiveTab('rewarded')}
              className={`py-1.5 px-2 rounded-lg transition-all ${
                activeTab === 'rewarded'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Rewarded Ads
            </button>
            <button
              onClick={() => setActiveTab('formats')}
              className={`py-1.5 px-2 rounded-lg transition-all ${
                activeTab === 'formats'
                  ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All 6 Ad Units
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-1.5 px-2 rounded-lg transition-all ${
                activeTab === 'settings'
                  ? 'bg-purple-500 text-white font-extrabold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              SDK Settings
            </button>
          </div>

          {onOpenWallet && (
            <button
              onClick={() => {
                onClose();
                onOpenWallet();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-bold transition-all shadow-sm shrink-0 active:scale-95"
            >
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span>10% Rev Share Wallet</span>
            </button>
          )}
        </div>

        {/* TAB 1: Rewarded Video Ads */}
        {activeTab === 'rewarded' && (
          <div className="flex flex-col gap-3">
            {isWatchingAd ? (
              <div className="p-6 rounded-2xl bg-slate-950 border border-amber-400/60 flex flex-col items-center justify-center text-center gap-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 font-bold font-mono text-lg">
                  {adCountdown}s
                </div>
                <h3 className="font-heading text-2xl font-bold uppercase text-white">
                  PLAYING SPONSORED TACTICAL BRIEFING...
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Google AdMob Rewarded Video Ad ({ADMOB_AD_UNITS.rewarded.slice(-10)}) in progress. Reward will be deposited in {adCountdown} seconds.
                </p>
                <div className="w-full max-w-xs h-2 rounded-full bg-slate-800 overflow-hidden mt-2">
                  <div
                    style={{ width: `${((5 - adCountdown) / 5) * 100}%` }}
                    className="h-full bg-amber-400 transition-all duration-1000"
                  />
                </div>
              </div>
            ) : (
              <>
                {rewardClaimed && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Reward successfully claimed! 10% ad revenue share deposited into your Player Wallet.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Option 1: Watch for +250 Gold */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/60 to-slate-950 border border-amber-500/40 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-amber-400 font-bold">
                        <Coins className="w-5 h-5" />
                        <span className="font-heading text-xl uppercase tracking-wide text-white">
                          WATCH AD FOR +250 GOLD
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Watch a short 5-second simulated rewarded video ad to receive an immediate grant of 250 Gold.
                      </p>
                    </div>

                    <button
                      onClick={() => handleStartRewarded('gold')}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-heading text-lg font-bold uppercase tracking-wider shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <Tv className="w-4 h-4" />
                      <span>Watch & Earn 250g</span>
                    </button>
                  </div>

                  {/* Option 2: Watch for +1 Extra Life */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/60 to-slate-950 border border-rose-500/40 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-rose-400 font-bold">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="font-heading text-xl uppercase tracking-wide text-white">
                          WATCH FOR +1 EXTRA LIFE
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Charge your emergency command shield. Prevents game over by resurrecting your base with 30 units.
                      </p>
                    </div>

                    <button
                      onClick={() => handleStartRewarded('life')}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-heading text-lg font-bold uppercase tracking-wider shadow-md shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <Tv className="w-4 h-4" />
                      <span>Watch & Earn 1 Life</span>
                    </button>
                  </div>
                </div>

                {/* Performance Metrics Card */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center font-mono text-xs mt-1">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase flex items-center justify-center gap-1">
                      <Tv className="w-3 h-3 text-cyan-400" /> Impressions
                    </span>
                    <span className="font-bold text-white text-sm">{config.totalImpressions}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase flex items-center justify-center gap-1">
                      <MousePointer className="w-3 h-3 text-emerald-400" /> Clicks
                    </span>
                    <span className="font-bold text-white text-sm">{config.totalClicks}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase flex items-center justify-center gap-1">
                      <DollarSign className="w-3 h-3 text-amber-400" /> Est. Gross
                    </span>
                    <span className="font-bold text-amber-400 text-sm">${config.estimatedRevenue.toFixed(4)}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: All 6 Ad Units Overview & Test Lab */}
        {activeTab === 'formats' && (
          <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1 text-xs">
            <div className="flex items-center justify-between text-slate-400 text-[11px] px-1">
              <span>REGISTERED AD UNITS FOR {ADMOB_APP_NAME.toUpperCase()}</span>
              <span className="text-cyan-400 font-mono">App ID: {ADMOB_APP_ID.slice(-10)}</span>
            </div>

            {adUnitsList.map(item => (
              <div
                key={item.format}
                className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm ${item.color}`}>{item.name}</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 text-[9px] font-mono text-slate-300">
                      {item.badge}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-cyan-300 mt-0.5">{item.id}</span>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{item.desc}</p>
                </div>

                {onTestAdFormat && (
                  <button
                    onClick={() => {
                      onClose();
                      onTestAdFormat(item.format);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shrink-0 self-end sm:self-auto transition-colors border border-slate-700"
                  >
                    <Play className="w-3 h-3 text-cyan-400 fill-current" />
                    <span>Test Ad</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Developer Settings & Ad Unit IDs */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">Google AdMob Test Mode</span>
                <p className="text-[11px] text-slate-400">Uses official test ad units without violating AdMob policies</p>
              </div>
              <input
                type="checkbox"
                checked={testMode}
                onChange={e => setTestMode(e.target.checked)}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">Display In-Game Smart Banner</span>
                <p className="text-[11px] text-slate-400">Shows responsive smart banner at bottom of game screen</p>
              </div>
              <input
                type="checkbox"
                checked={bannerEnabled}
                onChange={e => setBannerEnabled(e.target.checked)}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">AdMob App ID:</label>
              <input
                type="text"
                readOnly
                value={ADMOB_APP_ID}
                className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs cursor-default"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Publisher ID:</label>
              <input
                type="text"
                value={publisherId}
                onChange={e => setPublisherId(e.target.value)}
                className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">1. App Open Ad Unit:</label>
                <input
                  type="text"
                  value={appOpenId}
                  onChange={e => setAppOpenId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">2. Banner Ad Unit:</label>
                <input
                  type="text"
                  value={bannerId}
                  onChange={e => setBannerId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">3. Interstitial Unit:</label>
                <input
                  type="text"
                  value={interstitialId}
                  onChange={e => setInterstitialId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">4. Rewarded Video Unit:</label>
                <input
                  type="text"
                  value={rewardedId}
                  onChange={e => setRewardedId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">5. Rewarded Interstitial:</label>
                <input
                  type="text"
                  value={rewardedInterstitialId}
                  onChange={e => setRewardedInterstitialId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">6. Native Advanced Unit:</label>
                <input
                  type="text"
                  value={nativeId}
                  onChange={e => setNativeId(e.target.value)}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-[10px]"
                />
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors mt-2"
            >
              Save Configuration
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

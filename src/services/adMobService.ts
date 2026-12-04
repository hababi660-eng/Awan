import { AdFormat, PlayerProgress } from '../types/game';
import {
  ADMOB_APP_NAME,
  ADMOB_AD_UNITS,
  AD_COOLDOWNS,
} from '../config/admobConfig';
import { revenueShareService, AdWatchResult } from './revenueShareService';

export interface AdDisplayRequest {
  format: AdFormat;
  adUnitId: string;
  title: string;
  description: string;
  countdownSeconds: number;
  skippable: boolean;
  rewardType?: 'gold' | 'life' | 'booster' | 'bonus';
  rewardAmount?: number;
  onReward?: (reward: { type: string; amount: number }) => void;
  onClosed?: () => void;
  onError?: (error: string) => void;
}

export type AdModalTrigger = (request: AdDisplayRequest) => void;

class AdMobService {
  private isNativeAvailable: boolean = false;
  private adModalTrigger: AdModalTrigger | null = null;
  private lastAppOpenTime: number = 0;
  private lastInterstitialTime: number = 0;

  constructor() {
    this.detectNativePlatform();
    this.setupAppResumeListener();
  }

  private detectNativePlatform() {
    if (typeof window !== 'undefined') {
      const win = window as any;
      this.isNativeAvailable = Boolean(
        win.Capacitor?.isPluginAvailable?.('AdMob') ||
        win.admob ||
        win.AdMob
      );
    }
  }

  // Register UI trigger to show simulated ad overlay on web builds
  public registerAdModalTrigger(trigger: AdModalTrigger) {
    this.adModalTrigger = trigger;
  }

  /**
   * Listen for document visibility changes to show App Open ads when resuming
   */
  private setupAppResumeListener() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          const now = Date.now();
          if (now - this.lastAppOpenTime >= AD_COOLDOWNS.appOpenCooldownMs) {
            // Can trigger App Open Ad if in non-gameplay state
            const event = new CustomEvent('admob_app_open_eligible', { detail: { timestamp: now } });
            window.dispatchEvent(event);
          }
        }
      });
    }
  }

  /**
   * 1. Show App Open Ad
   * ca-app-pub-6199828614841979/2812375797
   * Shown on launch or background resume with cooldown
   */
  public showAppOpenAd(
    progress: PlayerProgress,
    onProgressUpdate: (updated: PlayerProgress) => void,
    onClosed?: () => void
  ): boolean {
    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_COOLDOWNS.appOpenCooldownMs) {
      onClosed?.();
      return false; // Under cooldown
    }

    this.lastAppOpenTime = now;

    const request: AdDisplayRequest = {
      format: 'app_open',
      adUnitId: ADMOB_AD_UNITS.appOpen,
      title: `${ADMOB_APP_NAME} - Welcome Back`,
      description: 'Sponsored tactical game partner briefing',
      countdownSeconds: 4,
      skippable: true,
      onClosed: () => {
        const { updatedWallet, result } = revenueShareService.recordAdImpression(
          progress.wallet,
          'app_open',
          ADMOB_AD_UNITS.appOpen
        );
        if (result.success) {
          onProgressUpdate({
            ...progress,
            wallet: updatedWallet,
            adMobConfig: {
              ...progress.adMobConfig,
              totalImpressions: progress.adMobConfig.totalImpressions + 1,
              estimatedRevenue: Number((progress.adMobConfig.estimatedRevenue + result.grossRevenueUsd).toFixed(4)),
            },
          });
        }
        onClosed?.();
      },
    };

    return this.dispatchAdDisplay(request);
  }

  /**
   * 2. Show Interstitial Ad
   * ca-app-pub-6199828614841979/3892301981
   * Shown between missions / when returning to menu
   */
  public showInterstitialAd(
    progress: PlayerProgress,
    onProgressUpdate: (updated: PlayerProgress) => void,
    onClosed?: () => void
  ): boolean {
    const now = Date.now();
    if (now - this.lastInterstitialTime < AD_COOLDOWNS.interstitialCooldownMs) {
      onClosed?.();
      return false;
    }

    this.lastInterstitialTime = now;

    const request: AdDisplayRequest = {
      format: 'interstitial',
      adUnitId: ADMOB_AD_UNITS.interstitial,
      title: 'Sector Debriefing - Sponsor Spotlight',
      description: 'Support Tower War dominion by viewing partner content',
      countdownSeconds: 5,
      skippable: true,
      onClosed: () => {
        const { updatedWallet, result } = revenueShareService.recordAdImpression(
          progress.wallet,
          'interstitial',
          ADMOB_AD_UNITS.interstitial
        );
        if (result.success) {
          onProgressUpdate({
            ...progress,
            wallet: updatedWallet,
            adMobConfig: {
              ...progress.adMobConfig,
              totalImpressions: progress.adMobConfig.totalImpressions + 1,
              estimatedRevenue: Number((progress.adMobConfig.estimatedRevenue + result.grossRevenueUsd).toFixed(4)),
            },
          });
        }
        onClosed?.();
      },
    };

    return this.dispatchAdDisplay(request);
  }

  /**
   * 3. Show Rewarded Video Ad
   * ca-app-pub-6199828614841979/5696338243
   * Grants gold, extra life, or booster only after completion
   */
  public showRewardedAd(
    progress: PlayerProgress,
    rewardType: 'gold' | 'life' | 'booster',
    rewardAmount: number,
    onProgressUpdate: (updated: PlayerProgress, adResult: AdWatchResult) => void,
    onRewardGranted?: (reward: { type: string; amount: number }) => void,
    onClosed?: () => void
  ): boolean {
    const request: AdDisplayRequest = {
      format: 'rewarded',
      adUnitId: ADMOB_AD_UNITS.rewarded,
      title: `Rewarded Tactical Transmission: Earn +${rewardAmount} ${rewardType.toUpperCase()}`,
      description: `Watch this video briefing to claim ${rewardAmount} ${rewardType}. Reward will be granted after completion.`,
      countdownSeconds: 5,
      skippable: false,
      rewardType,
      rewardAmount,
      onReward: (rw) => {
        const { updatedWallet, result } = revenueShareService.recordAdImpression(
          progress.wallet,
          'rewarded',
          ADMOB_AD_UNITS.rewarded,
          { rewardType: rw.type, rewardAmount: rw.amount }
        );

        let newGold = progress.gold;
        let newLives = progress.extraLives;

        if (rw.type === 'gold') {
          newGold += rw.amount;
        } else if (rw.type === 'life') {
          newLives = Math.min(3, newLives + rw.amount);
        }

        const updatedProgress: PlayerProgress = {
          ...progress,
          gold: newGold,
          extraLives: newLives,
          wallet: updatedWallet,
          adMobConfig: {
            ...progress.adMobConfig,
            totalImpressions: progress.adMobConfig.totalImpressions + 1,
            estimatedRevenue: Number((progress.adMobConfig.estimatedRevenue + result.grossRevenueUsd).toFixed(4)),
          },
        };

        onProgressUpdate(updatedProgress, result);
        onRewardGranted?.(rw);
      },
      onClosed,
    };

    return this.dispatchAdDisplay(request);
  }

  /**
   * 4. Show Rewarded Interstitial Ad
   * ca-app-pub-6199828614841979/7751655947
   * Milestone / Victory bonus ad with opt-in
   */
  public showRewardedInterstitialAd(
    progress: PlayerProgress,
    bonusAmount: number,
    onProgressUpdate: (updated: PlayerProgress, adResult: AdWatchResult) => void,
    onBonusClaimed?: (bonus: number) => void,
    onClosed?: () => void
  ): boolean {
    const request: AdDisplayRequest = {
      format: 'rewarded_interstitial',
      adUnitId: ADMOB_AD_UNITS.rewardedInterstitial,
      title: 'Milestone Victory Overdrive Bonus',
      description: `Double your mission rewards with a special sponsor transmission (+${bonusAmount} Gold)!`,
      countdownSeconds: 5,
      skippable: false,
      rewardType: 'bonus',
      rewardAmount: bonusAmount,
      onReward: (rw) => {
        const { updatedWallet, result } = revenueShareService.recordAdImpression(
          progress.wallet,
          'rewarded_interstitial',
          ADMOB_AD_UNITS.rewardedInterstitial,
          { rewardType: 'gold_bonus', rewardAmount: rw.amount }
        );

        const updatedProgress: PlayerProgress = {
          ...progress,
          gold: progress.gold + rw.amount,
          wallet: updatedWallet,
          adMobConfig: {
            ...progress.adMobConfig,
            totalImpressions: progress.adMobConfig.totalImpressions + 1,
            estimatedRevenue: Number((progress.adMobConfig.estimatedRevenue + result.grossRevenueUsd).toFixed(4)),
          },
        };

        onProgressUpdate(updatedProgress, result);
        onBonusClaimed?.(rw.amount);
      },
      onClosed,
    };

    return this.dispatchAdDisplay(request);
  }

  /**
   * 5. Record Native or Banner Impression
   */
  public recordPassiveAdImpression(
    format: 'banner' | 'native',
    progress: PlayerProgress,
    onProgressUpdate: (updated: PlayerProgress) => void
  ) {
    const adUnitId = format === 'banner' ? ADMOB_AD_UNITS.banner : ADMOB_AD_UNITS.nativeAdvanced;
    const { updatedWallet, result } = revenueShareService.recordAdImpression(
      progress.wallet,
      format,
      adUnitId
    );

    if (result.success) {
      onProgressUpdate({
        ...progress,
        wallet: updatedWallet,
        adMobConfig: {
          ...progress.adMobConfig,
          totalImpressions: progress.adMobConfig.totalImpressions + 1,
          estimatedRevenue: Number((progress.adMobConfig.estimatedRevenue + result.grossRevenueUsd).toFixed(4)),
        },
      });
    }
  }

  /**
   * Dispatches ad display to either native SDK bridge or web simulation modal
   */
  private dispatchAdDisplay(request: AdDisplayRequest): boolean {
    if (this.isNativeAvailable && typeof window !== 'undefined') {
      try {
        const win = window as any;
        if (win.Capacitor?.isPluginAvailable?.('AdMob')) {
          // Native Capacitor AdMob plugin execution
          return true;
        }
      } catch (err) {
        console.warn('Native AdMob bridge fallback:', err);
      }
    }

    // Web simulation overlay fallback (safe for all browser and desktop environments)
    if (this.adModalTrigger) {
      this.adModalTrigger(request);
      return true;
    }

    return false;
  }
}

export const adMobService = new AdMobService();

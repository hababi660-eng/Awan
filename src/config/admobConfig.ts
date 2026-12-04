import { AdMobConfig, PlayerWallet, AdFormat } from '../types/game';

// Centralized Google AdMob Configuration & Ad Unit Identifiers
// App: "Nee Tower Fight"
export const ADMOB_APP_NAME = 'Nee Tower Fight';
export const ADMOB_APP_ID = 'ca-app-pub-6199828614841979~8134799322';

export const ADMOB_AD_UNITS = {
  appOpen: 'ca-app-pub-6199828614841979/2812375797',
  banner: 'ca-app-pub-6199828614841979/7574902831',
  interstitial: 'ca-app-pub-6199828614841979/3892301981',
  rewarded: 'ca-app-pub-6199828614841979/5696338243',
  rewardedInterstitial: 'ca-app-pub-6199828614841979/7751655947',
  nativeAdvanced: 'ca-app-pub-6199828614841979/3070174908',
} as const;

// 10% Revenue Share Configuration
export const REVENUE_SHARE_RATE = 0.10; // Exactly 10% of gross generated ad revenue
export const MINIMUM_PAYOUT_USD = 25.00; // $25.00 minimum withdrawal threshold

// Estimated Gross eCPM benchmarks per format (used to calculate ad value per view)
// 1 eCPM = revenue per 1000 impressions. Value per impression = eCPM / 1000
export const ESTIMATED_ECPM_USD: Record<AdFormat, number> = {
  rewarded: 28.50,             // $0.0285 gross -> $0.00285 player 10% share
  rewarded_interstitial: 22.00, // $0.0220 gross -> $0.00220 player 10% share
  interstitial: 12.80,         // $0.0128 gross -> $0.00128 player 10% share
  app_open: 9.20,              // $0.0092 gross -> $0.00092 player 10% share
  native: 4.50,                // $0.0045 gross -> $0.00045 player 10% share
  banner: 1.60,                // $0.0016 gross -> $0.00016 player 10% share
};

// Anti-Cheat & Anti-Fraud Protection Constraints
export const AD_COOLDOWNS = {
  appOpenCooldownMs: 3 * 60 * 1000,     // Min 3 minutes between app-open ads
  interstitialCooldownMs: 60 * 1000,    // Min 60 seconds between interstitials
  rewardedCooldownMs: 15 * 1000,        // Min 15 seconds between rewarded video ads
  maxRewardedPerDay: 30,                // Max 30 rewarded ads per player per 24 hours
  verificationDelayMs: 60 * 1000,       // 60s simulated backend verification window from pending -> verified
};

// Default centralized AdMob config object
export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  appName: ADMOB_APP_NAME,
  appId: ADMOB_APP_ID,
  bannerEnabled: true,
  interstitialEnabled: true,
  rewardedEnabled: true,
  rewardedInterstitialEnabled: true,
  appOpenEnabled: true,
  nativeEnabled: true,
  testMode: false,
  publisherId: 'pub-6199828614841979',
  appOpenAdUnitId: ADMOB_AD_UNITS.appOpen,
  bannerAdUnitId: ADMOB_AD_UNITS.banner,
  interstitialAdUnitId: ADMOB_AD_UNITS.interstitial,
  rewardedAdUnitId: ADMOB_AD_UNITS.rewarded,
  rewardedInterstitialAdUnitId: ADMOB_AD_UNITS.rewardedInterstitial,
  nativeAdUnitId: ADMOB_AD_UNITS.nativeAdvanced,
  revenueShareRate: REVENUE_SHARE_RATE,
  minimumPayoutUsd: MINIMUM_PAYOUT_USD,
  totalImpressions: 0,
  totalClicks: 0,
  estimatedRevenue: 0,
};

// Create a clean default player wallet
export function createDefaultWallet(playerId: string = 'usr_guest'): PlayerWallet {
  return {
    playerId,
    totalAdsWatched: 0,
    totalGrossRevenueUsd: 0,
    totalEarnedShareUsd: 0,
    availableBalanceUsd: 0,
    pendingBalanceUsd: 0,
    totalWithdrawnUsd: 0,
    adCountByFormat: {
      app_open: 0,
      banner: 0,
      interstitial: 0,
      rewarded: 0,
      rewarded_interstitial: 0,
      native: 0,
    },
    earningsLedger: [],
    payoutRequests: [],
  };
}

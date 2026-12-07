import { useState, useEffect, useCallback, useRef } from 'react';
import { GameCanvas, ActivePowerUpTimers } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { StartScreen } from './components/StartScreen';
import { PauseModal } from './components/PauseModal';
import { GameOverModal } from './components/GameOverModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { SkirmishModal } from './components/SkirmishModal';
import { TutorialModal } from './components/TutorialModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ProfileModal } from './components/ProfileModal';
import { ShopModal } from './components/ShopModal';
import { AILevelGeneratorModal } from './components/AILevelGeneratorModal';
import { PracticeModeModal } from './components/PracticeModeModal';
import { ReplayModal } from './components/ReplayModal';
import { AdMobModal } from './components/AdMobModal';
import { TowerSpecializationModal } from './components/TowerSpecializationModal';
import { FirebaseAuthModal } from './components/FirebaseAuthModal';
import { PlayerWalletModal } from './components/PlayerWalletModal';
import { AdOverlayModal } from './components/AdOverlayModal';
import { RewardedInterstitialPrompt } from './components/RewardedInterstitialPrompt';
import { ContactSupportModal } from './components/ContactSupportModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CAMPAIGN_LEVELS, generateSkirmishLevel, SkirmishOptions } from './game/levels';
import {
  LevelConfig,
  GameScreen,
  DispatchPercent,
  GameStats,
  PlayerProgress,
  Tower,
  UserProfile,
  PowerUpType,
  PermanentUpgrades,
  CommanderPowerType,
  CommanderPowerConfig,
  WeatherType,
  TowerSpecialization,
  ElevationLevel,
  UnitClass,
  PlayerWallet,
  AdFormat,
  AdminAppConfig,
  SupportTicket,
  ActivityLogEntry,
  PayoutRequest,
} from './types/game';
import { CameraViewMode } from './game/threeRenderer';
import { COMMANDER_POWERS, DEFAULT_ADMOB_CONFIG } from './game/constants';
import { DEFAULT_ADMIN_CONFIG, getStoredAdminConfig, saveStoredAdminConfig } from './config/adminConfig';
import { createDefaultWallet } from './config/admobConfig';
import { adMobService, AdDisplayRequest } from './services/adMobService';
import { notificationService } from './services/notificationService';
import { soundManager } from './audio/soundManager';

const STORAGE_KEY = 'tower_war_progress_v2';

const DEFAULT_PROFILE: UserProfile = {
  id: 'usr_guest',
  callsign: 'Commander',
  avatar: 'shield',
  title: 'Vanguard Commander',
  connectedProviders: {},
  lastSyncedAt: 'Just now',
  cloudSyncEnabled: true,
};

const DEFAULT_PROGRESS: PlayerProgress = {
  unlockedLevel: 1,
  levelStars: {},
  levelScores: {},
  highScores: [],
  totalTowersCaptured: 0,
  totalVictories: 0,
  soundEnabled: true,
  musicEnabled: true,
  soundVolume: 0.5,
  profile: DEFAULT_PROFILE,
  gold: 350,
  extraLives: 1,
  powerUpInventory: {
    reinforce: 1,
    haste: 1,
    shield: 1,
    airstrike: 0,
    freeze: 0,
  },
  permanentUpgrades: {
    foundations: 0,
    vanguardTraining: 0,
    automatedAssembly: 0,
    targetingCores: 0,

  const [progress, setProgress] = useState<PlayerProgress>(() => {
    try {
    warTreasury: 0,
  },
  adMobConfig: DEFAULT_ADMOB_CONFIG,
  wallet: createDefaultWallet('usr_guest'),
  replays: [],
  adminConfig: DEFAULT_ADMIN_CONFIG,
  supportTickets: [],
  activityLogs: [],
};

export default function App() {const ADMIN_EMAILS = ['hababi660@gmail.com', 'okkhan200@gmail.com'];
  const activeUserEmail = progress.profile?.connectedProviders?.google?.email || progress.profile?.connectedProviders?.apple?.email || '';
  const isAdminUser = Boolean(activeUserEmail) && ADMIN_EMAILS.includes(activeUserEmail.toLowerCase());
  const currentAdminUser = {
    id: progress.profile?.id || 'usr_guest',
      email: activeUserEmail || undefined,
        role: (isAdminUser ? 'admin' : 'user') as 'admin' | 'user'
        };
        

        
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const rawId = parsed.profile?.id;
        const profileId = rawId && !rawId.startsWith('usr_vanguard_') ? rawId : 'usr_guest';
        const rawCallsign = parsed.profile?.callsign;
        const callsign = rawCallsign && rawCallsign !== 'Commander Arthur' ? rawCallsign : 'Commander';

        const sanitizedProfile: UserProfile = {
          ...DEFAULT_PROFILE,
          ...(parsed.profile || {}),
          id: profileId,
          callsign,
        };

        const sanitizedAdminConfig: AdminAppConfig = parsed.adminConfig
          ? {
              ...DEFAULT_ADMIN_CONFIG,
              ...parsed.adminConfig,
              socialLinks: {
                ...DEFAULT_ADMIN_CONFIG.socialLinks,
                ...(parsed.adminConfig.socialLinks || {}),
              },
            }
          : getStoredAdminConfig();

        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          gold: typeof parsed.gold === 'number' ? parsed.gold : DEFAULT_PROGRESS.gold,
          extraLives:
            typeof parsed.extraLives === 'number' ? parsed.extraLives : DEFAULT_PROGRESS.extraLives,
          powerUpInventory: {
            ...DEFAULT_PROGRESS.powerUpInventory,
            ...(parsed.powerUpInventory || {}),
          },
          permanentUpgrades: {
            ...DEFAULT_PROGRESS.permanentUpgrades,
            ...(parsed.permanentUpgrades || {}),
          },
          adMobConfig: {
            ...DEFAULT_ADMOB_CONFIG,
            ...(parsed.adMobConfig || {}),
          },
          wallet: parsed.wallet
            ? { ...createDefaultWallet(profileId), ...parsed.wallet, playerId: profileId }
            : createDefaultWallet(profileId),
          replays: Array.isArray(parsed.replays) ? parsed.replays : [],
          profile: sanitizedProfile,
          adminConfig: sanitizedAdminConfig,
          supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
          activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
        };
      }
    } catch {
      // LocalStorage error handled
    }
    return DEFAULT_PROGRESS;
  });

  const [screen, setScreen] = useState<GameScreen>('start');
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [customLevel, setCustomLevel] = useState<LevelConfig | null>(null);

  // Gameplay Settings & Camera State
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('isometric');
  const [zoomPreset, setZoomPreset] = useState<'overview' | 'action'>('overview');
  const [zoomFactor, setZoomFactor] = useState<number>(1.0);

  const [dispatchPercent, setDispatchPercent] = useState<DispatchPercent>(50);
  const [gameSpeed, setGameSpeed] = useState<number>(1.0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [gameKey, setGameKey] = useState<number>(0);
  const [gameOverResult, setGameOverResult] = useState<'victory' | 'defeat' | null>(null);

  // Active Modals state
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [isAILevelGenOpen, setIsAILevelGenOpen] = useState<boolean>(false);
  const [isPracticeOpen, setIsPracticeOpen] = useState<boolean>(false);
  const [isReplaysOpen, setIsReplaysOpen] = useState<boolean>(false);
  const [isAdMobOpen, setIsAdMobOpen] = useState<boolean>(false);
  const [isWalletOpen, setIsWalletOpen] = useState<boolean>(false);
  const [isFirebaseAuthOpen, setIsFirebaseAuthOpen] = useState<boolean>(false);
  const [selectedTowerForSpec, setSelectedTowerForSpec] = useState<Tower | null>(null);

  // New Admin Panel & Player Contact Modals
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);

  // Fullscreen State & Management
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => !!document.fullscreenElement);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }, []);

  // AdMob Active Simulation & Rewarded Interstitial Prompts
  const [activeAdDisplayRequest, setActiveAdDisplayRequest] = useState<AdDisplayRequest | null>(null);
  const [milestoneBonusPrompt, setMilestoneBonusPrompt] = useState<{ bonusAmount: number } | null>(null);
  const [milestoneBonusClaimed, setMilestoneBonusClaimed] = useState<boolean>(false);

  // Power-Up and Commander Powers Live State
  const [powerUpTimers, setPowerUpTimers] = useState<ActivePowerUpTimers>({
    haste: 0,
    shield: 0,
    freeze: 0,
  });

  const [commanderPowers, setCommanderPowers] = useState<Record<CommanderPowerType, CommanderPowerConfig>>({
    airstrike: { ...COMMANDER_POWERS.airstrike, currentCooldown: 0, ready: true },
    emp: { ...COMMANDER_POWERS.emp, currentCooldown: 0, ready: true },
    heal: { ...COMMANDER_POWERS.heal, currentCooldown: 0, ready: true },
    rally: { ...COMMANDER_POWERS.rally, currentCooldown: 0, ready: true },
  });

  const [currentWeather, setCurrentWeather] = useState<WeatherType>('clear');

  const [gameStats, setGameStats] = useState<GameStats>({
    timeElapsed: 0,
    playerUnitsSent: 0,
    enemyUnitsKilled: 0,
    playerUnitsLost: 0,
    towersCaptured: 0,
    towersLost: 0,
    upgradesPerformed: 0,
    score: 0,
    starsEarned: 0,
    infantryKills: 0,
    armorKills: 0,
    airKills: 0,
    powersUsed: 0,
    supplyEfficiency: 100,
  });

  const [towers, setTowers] = useState<Tower[]>([]);

  // Function triggers for keyboard shortcuts / external buttons
  const upgradeFnRef = useRef<(() => void) | null>(null);
  const selectAllFnRef = useRef<(() => void) | null>(null);
  const zoomTriggerRef = useRef<((action: 'toggle' | 'in' | 'out') => void) | null>(null);
  const powerUpTriggerRef = useRef<((type: PowerUpType, targetTowerId?: string) => boolean) | null>(null);

  // Save progress changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage save error handled
    }
  }, [progress]);

  // Sync sound settings with SoundManager
  useEffect(() => {
    soundManager.setSoundEnabled(progress.soundEnabled);
    soundManager.setVolume(progress.soundVolume);
  }, [progress.soundEnabled, progress.soundVolume]);

  const activeLevel: LevelConfig = customLevel || CAMPAIGN_LEVELS[currentLevelIndex] || CAMPAIGN_LEVELS[0];

  // Start campaign
  const handleStartCampaign = () => {
    setCustomLevel(null);
    setCurrentLevelIndex(Math.min(progress.unlockedLevel - 1, CAMPAIGN_LEVELS.length - 1));
    setGameOverResult(null);
    setMilestoneBonusClaimed(false);
    setIsPaused(false);
    setGameKey(prev => prev + 1);
    setScreen('playing');
    soundManager.playClick();
  };

  // Launch specific campaign mission
  const handleSelectLevel = (idx: number) => {
    setCustomLevel(null);
    setCurrentLevelIndex(idx);
    setGameOverResult(null);
    setMilestoneBonusClaimed(false);
    setIsPaused(false);
    setGameKey(prev => prev + 1);
    setScreen('playing');
    soundManager.playClick();
  };

  // Launch custom skirmish
  const handleLaunchSkirmish = (options: SkirmishOptions) => {
    const generated = generateSkirmishLevel(options);
    setCustomLevel(generated);
    setGameOverResult(null);
    setMilestoneBonusClaimed(false);
    setIsPaused(false);
    setGameKey(prev => prev + 1);
    setScreen('playing');
    soundManager.playClick();
  };

  // Launch AI Assisted Level
  const handleLaunchAILevel = (level: LevelConfig) => {
    setCustomLevel(level);
    setIsAILevelGenOpen(false);
    setGameOverResult(null);
    setMilestoneBonusClaimed(false);
    setIsPaused(false);
    setGameKey(prev => prev + 1);
    setScreen('playing');
    soundManager.playClick();
  };

  // Instant Restart
  const handleRestart = useCallback(() => {
    setGameOverResult(null);
    setMilestoneBonusClaimed(false);
    setIsPaused(false);
    setGameKey(prev => prev + 1);
    setScreen('playing');
    soundManager.playClick();
  }, []);

  // Advance to next mission (shows interstitial respecting cooldown)
  const handleNextLevel = () => {
    adMobService.showInterstitialAd(progress, setProgress);
    setMilestoneBonusClaimed(false);

    if (currentLevelIndex < CAMPAIGN_LEVELS.length - 1) {
      setCurrentLevelIndex(prev => prev + 1);
      setCustomLevel(null);
      setGameOverResult(null);
      setIsPaused(false);
      setGameKey(prev => prev + 1);
      setScreen('playing');
      soundManager.playClick();
    } else {
      setScreen('levelSelect');
    }
  };

  // Handle Game Over (Victory or Defeat) + Record Replay
  const handleGameOver = useCallback(
    (result: 'victory' | 'defeat', finalStats: GameStats) => {
      setGameOverResult(result);
      setGameStats(finalStats);

      const newReplayEntry = {
        id: `rep_${Date.now()}`,
        title: `${activeLevel.name} - ${result === 'victory' ? 'Victory' : 'Defeat'}`,
        levelId: activeLevel.id,
        levelName: activeLevel.name,
        date: new Date().toLocaleDateString(),
        duration: finalStats.timeElapsed,
        result,
        score: finalStats.score,
        stars: finalStats.starsEarned,
        initialTowers: activeLevel.towers,
        events: [],
      };

      if (result === 'victory') {
        setProgress(prev => {
          const isCampaign = !customLevel;
          const levelId = activeLevel.id;
          const newStars = Math.max(prev.levelStars[levelId] || 0, finalStats.starsEarned);
          const newScore = Math.max(prev.levelScores[levelId] || 0, finalStats.score);

          let newUnlocked = prev.unlockedLevel;
          if (isCampaign && levelId === prev.unlockedLevel && levelId < CAMPAIGN_LEVELS.length) {
            newUnlocked = prev.unlockedLevel + 1;
          }

          const victoryGold = Math.round(
            150 * finalStats.starsEarned * (1 + (prev.permanentUpgrades.warTreasury || 0) * 0.35)
          );

          const newHighScores = [
            {
              id: `hs_${Date.now()}`,
              score: finalStats.score,
              levelName: activeLevel.name,
              levelId: activeLevel.id,
              stars: finalStats.starsEarned,
              date: new Date().toLocaleDateString(),
              timeSeconds: finalStats.timeElapsed,
            },
            ...prev.highScores,
          ]
            .sort((a, b) => b.score - a.score)
            .slice(0, 20);

          return {
            ...prev,
            gold: prev.gold + victoryGold,
            unlockedLevel: newUnlocked,
            levelStars: {
              ...prev.levelStars,
              [levelId]: newStars,
            },
            levelScores: {
              ...prev.levelScores,
              [levelId]: newScore,
            },
            highScores: newHighScores,
            totalTowersCaptured: prev.totalTowersCaptured + finalStats.towersCaptured,
            totalVictories: prev.totalVictories + 1,
            replays: [newReplayEntry, ...(prev.replays || [])].slice(0, 15),
          };
        });
      } else {
        setProgress(prev => ({
          ...prev,
          replays: [newReplayEntry, ...(prev.replays || [])].slice(0, 15),
        }));
      }
    },
    [activeLevel, customLevel]
  );

  // Stats Throttled Update from engine
  const handleStatsUpdate = useCallback(
    (stats: GameStats, towerList: Tower[], timers?: ActivePowerUpTimers) => {
      if (!gameOverResult) {
        setGameStats({ ...stats });
      }
      setTowers([...towerList]);
      if (timers) {
        setPowerUpTimers({ ...timers });
      }
    },
    [gameOverResult]
  );

  // Profile update
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setProgress(prev => ({
      ...prev,
      profile: updatedProfile,
    }));
  };

  // Economy & Shop actions
  const handleBuyPowerUp = useCallback((type: PowerUpType, cost: number) => {
    let success = false;
    setProgress(prev => {
      if (prev.gold < cost) return prev;
      success = true;
      return {
        ...prev,
        gold: prev.gold - cost,
        powerUpInventory: {
          ...prev.powerUpInventory,
          [type]: (prev.powerUpInventory[type] || 0) + 1,
        },
      };
    });
    return success;
  }, []);

  const handleUsePowerUp = useCallback((type: PowerUpType) => {
    setProgress(prev => {
      const owned = prev.powerUpInventory[type] || 0;
      if (owned > 0) {
        if (powerUpTriggerRef.current) {
          const activated = powerUpTriggerRef.current(type);
          if (activated) {
            return {
              ...prev,
              powerUpInventory: {
                ...prev.powerUpInventory,
                [type]: Math.max(0, owned - 1),
              },
            };
          }
        }
      } else {
        const costs: Record<PowerUpType, number> = {
          reinforce: 80,
          haste: 100,
          shield: 100,
          airstrike: 120,
          freeze: 140,
        };
        const cost = costs[type] || 100;
        if (prev.gold >= cost && powerUpTriggerRef.current) {
          const activated = powerUpTriggerRef.current(type);
          if (activated) {
            soundManager.playPurchase();
            return {
              ...prev,
              gold: prev.gold - cost,
            };
          }
        }
      }
      return prev;
    });
  }, []);

  // Commander Powers Trigger
  const handleUseCommanderPower = useCallback(
    (type: CommanderPowerType) => {
      const power = commanderPowers[type];
      if (!power || !power.ready) return;

      if (powerUpTriggerRef.current) {
        const success = powerUpTriggerRef.current(type as any);
        if (success) {
          setCommanderPowers(prev => ({
            ...prev,
            [type]: {
              ...prev[type],
              currentCooldown: prev[type].maxCooldown,
              ready: false,
            },
          }));

          const timer = setInterval(() => {
            setCommanderPowers(p => {
              const curr = p[type];
              if (curr.currentCooldown <= 1) {
                clearInterval(timer);
                return {
                  ...p,
                  [type]: { ...curr, currentCooldown: 0, ready: true },
                };
              }
              return {
                ...p,
                [type]: { ...curr, currentCooldown: curr.currentCooldown - 1 },
              };
            });
          }, 1000);
        }
      }
    },
    [commanderPowers]
  );

  const handleBuyExtraLife = useCallback((cost: number) => {
    let success = false;
    setProgress(prev => {
      if (prev.gold < cost || prev.extraLives >= 3) return prev;
      success = true;
      return {
        ...prev,
        gold: prev.gold - cost,
        extraLives: Math.min(3, prev.extraLives + 1),
      };
    });
    return success;
  }, []);

  const handleUpgradePermanent = useCallback((tech: keyof PermanentUpgrades, cost: number) => {
    let success = false;
    setProgress(prev => {
      if (prev.gold < cost) return prev;
      success = true;
      return {
        ...prev,
        gold: prev.gold - cost,
        permanentUpgrades: {
          ...prev.permanentUpgrades,
          [tech]: Math.min(3, (prev.permanentUpgrades[tech] || 0) + 1),
        },
      };
    });
    return success;
  }, []);

  const handleEarnGold = useCallback((amount: number) => {
    setProgress(prev => ({
      ...prev,
      gold: prev.gold + amount,
    }));
  }, []);

  const handleConsumeExtraLife = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      extraLives: Math.max(0, prev.extraLives - 1),
    }));
  }, []);

  // AdMob Active Ad Modal Trigger & Session Listeners
  useEffect(() => {
    adMobService.registerAdModalTrigger((req: AdDisplayRequest) => {
      setActiveAdDisplayRequest(req);
    });

    const appOpenTimer = setTimeout(() => {
      adMobService.showAppOpenAd(progress, setProgress);
    }, 1500);

    const handleAppOpenResume = () => {
      if (screen !== 'playing') {
        adMobService.showAppOpenAd(progress, setProgress);
      }
    };
    window.addEventListener('admob_app_open_eligible', handleAppOpenResume);

    return () => {
      clearTimeout(appOpenTimer);
      window.removeEventListener('admob_app_open_eligible', handleAppOpenResume);
    };
  }, [screen]);

  // Handle Testing all 6 AdMob Formats from SDK Lab
  const handleTestAdFormat = useCallback(
    (format: AdFormat) => {
      if (format === 'app_open') {
        adMobService.showAppOpenAd(progress, setProgress);
      } else if (format === 'interstitial') {
        adMobService.showInterstitialAd(progress, setProgress);
      } else if (format === 'rewarded') {
        adMobService.showRewardedAd(progress, 'gold', 250, upd => setProgress(upd));
      } else if (format === 'rewarded_interstitial') {
        adMobService.showRewardedInterstitialAd(progress, 300, upd => setProgress(upd));
      } else if (format === 'native' || format === 'banner') {
        adMobService.recordPassiveAdImpression(format, progress, setProgress);
      }
    },
    [progress]
  );

  // Update Player Wallet
  const handleUpdateWallet = useCallback((updatedWallet: PlayerWallet) => {
    setProgress(prev => ({
      ...prev,
      wallet: updatedWallet,
    }));
  }, []);

  // AdMob Rewards Claim
  const handleAdMobReward = (amount: number, type: 'gold' | 'life') => {
    if (type === 'gold') {
      setProgress(prev => ({ ...prev, gold: prev.gold + amount }));
    } else {
      setProgress(prev => ({ ...prev, extraLives: Math.min(3, prev.extraLives + amount) }));
    }
  };

  // Zoom handlers
  const handleToggleZoom = useCallback(() => {
    if (zoomTriggerRef.current) {
      zoomTriggerRef.current('toggle');
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    if (zoomTriggerRef.current) {
      zoomTriggerRef.current('in');
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (zoomTriggerRef.current) {
      zoomTriggerRef.current('out');
    }
  }, []);

  // --- AUTOMATED NOTIFICATIONS & WITHDRAWAL MANAGEMENT ($25 MINIMUM) ---
  const handleSubmitPayoutRequest = useCallback(
    (request: PayoutRequest) => {
      // 1. Send automatic confirmation email to the player (processed within 7 days)
      if (request.playerEmail) {
        notificationService.sendPlayerWithdrawalConfirmation(request, request.playerEmail);
      }
      // 2. Send automatic admin notification to hababi660@gmail.com
      notificationService.notifyAdminNewWithdrawal(request, progress.adminConfig || DEFAULT_ADMIN_CONFIG);

      // 3. Record in Admin Activity Log
      const logEntry: ActivityLogEntry = {
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        type: 'withdrawal',
        title: `Withdrawal Request: $${request.amountUsd.toFixed(2)} USD`,
        details: `Player ${request.playerId} submitted $${request.amountUsd.toFixed(2)} payout via ${request.method} to ${request.destinationAccount}`,
        timestamp: Date.now(),
        dateStr: new Date().toLocaleDateString(),
        playerId: request.playerId,
        emailNotified: true,
      };

      setProgress(prev => ({
        ...prev,
        activityLogs: [logEntry, ...(prev.activityLogs || [])].slice(0, 100),
      }));
    },
    [progress.adminConfig]
  );

  const handleSubmitSupportTicket = useCallback(
    (ticket: SupportTicket) => {
      // 1. Notify admin at hababi660@gmail.com
      notificationService.notifyAdminNewSupportTicket(ticket, progress.adminConfig || DEFAULT_ADMIN_CONFIG);

      // 2. Record in Admin Activity Log
      const logEntry: ActivityLogEntry = {
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        type: 'support_ticket',
        title: `Support Ticket: [${ticket.category.toUpperCase()}] ${ticket.subject}`,
        details: `Inquiry from ${ticket.playerName} (${ticket.playerEmail}): "${ticket.message.slice(0, 80)}..."`,
        timestamp: Date.now(),
        dateStr: new Date().toLocaleDateString(),
        playerId: ticket.playerId,
        emailNotified: true,
      };

      setProgress(prev => ({
        ...prev,
        supportTickets: [ticket, ...(prev.supportTickets || [])].slice(0, 100),
        activityLogs: [logEntry, ...(prev.activityLogs || [])].slice(0, 100),
      }));
    },
    [progress.adminConfig]
  );

  const handleUpdatePayoutStatus = useCallback(
    (payoutId: string, status: PayoutRequest['status'], notes?: string, refCode?: string) => {
      setProgress(prev => {
        const existingReqs = prev.wallet.payoutRequests || [];
        const targetReq = existingReqs.find(p => p.id === payoutId);
        if (!targetReq) return prev;

        let refundAmount = 0;
        // If rejected, refund the locked balance back to player's available balance!
        if (status === 'rejected' && targetReq.status !== 'rejected') {
          refundAmount = targetReq.amountUsd;
        }

        const updatedReqs = existingReqs.map(p =>
          p.id === payoutId
            ? {
                ...p,
                status,
                completedAt: new Date().toLocaleDateString(),
                adminNotes: notes || p.adminNotes,
                transactionRef: refCode || p.transactionRef,
              }
            : p
        );

        const logEntry: ActivityLogEntry = {
          id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          type: 'admin_action',
          title: `Payout #${payoutId} Status -> ${status.toUpperCase()}`,
          details: `Amount: $${targetReq.amountUsd.toFixed(2)}, Destination: ${targetReq.destinationAccount}. Note: ${notes || 'Updated by Administrator'}`,
          timestamp: Date.now(),
          dateStr: new Date().toLocaleDateString(),
          playerId: targetReq.playerId,
          emailNotified: true,
        };

        return {
          ...prev,
          wallet: {
            ...prev.wallet,
            availableBalanceUsd: Number((prev.wallet.availableBalanceUsd + refundAmount).toFixed(4)),
            payoutRequests: updatedReqs,
          },
          activityLogs: [logEntry, ...(prev.activityLogs || [])].slice(0, 100),
        };
      });
    },
    []
  );

  const handleUpdateTicketStatus = useCallback((ticketId: string, status: SupportTicket['status']) => {
    setProgress(prev => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).map(t =>
        t.id === ticketId ? { ...t, status } : t
      ),
    }));
  }, []);

  const handleUpdateAdminConfig = useCallback((newAdminConfig: AdminAppConfig) => {
    saveStoredAdminConfig(newAdminConfig);
    setProgress(prev => ({
      ...prev,
      adminConfig: newAdminConfig,
    }));
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (screen === 'playing' && !gameOverResult && !isShopOpen && !isProfileOpen && !isPracticeOpen && !isAdminOpen) {
          setIsPaused(prev => !prev);
          soundManager.playClick();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (screen === 'playing' || gameOverResult) {
          handleRestart();
        }
      } else if (e.key === 'q' || e.key === 'Q') {
        handleUseCommanderPower('airstrike');
      } else if (e.key === 'w' || e.key === 'W') {
        handleUseCommanderPower('emp');
      } else if (e.key === 'e' || e.key === 'E') {
        handleUseCommanderPower('heal');
      } else if (e.key === 't' || e.key === 'T') {
        handleUseCommanderPower('rally');
      } else if (e.key === 's' || e.key === 'S') {
        const single = towers.find(t => t.owner === 'player' && t.selected);
        if (single) {
          setSelectedTowerForSpec(single);
          soundManager.playClick();
        } else {
          setIsShopOpen(prev => !prev);
        }
      } else if (e.key === 'b' || e.key === 'B') {
        setIsShopOpen(prev => !prev);
        soundManager.playClick();
      } else if (e.key === '1') {
        setDispatchPercent(25);
        soundManager.playClick();
      } else if (e.key === '2') {
        setDispatchPercent(50);
        soundManager.playClick();
      } else if (e.key === '3') {
        setDispatchPercent(75);
        soundManager.playClick();
      } else if (e.key === '4') {
        setDispatchPercent(100);
        soundManager.playClick();
      } else if (e.key === 'u' || e.key === 'U') {
        if (upgradeFnRef.current) upgradeFnRef.current();
      } else if (e.key === 'a' || e.key === 'A') {
        if (selectAllFnRef.current) selectAllFnRef.current();
      } else if (e.key === 'c' || e.key === 'C') {
        setCameraMode(prev => (prev === 'isometric' ? 'tactical' : prev === 'tactical' ? 'cinematic' : 'isometric'));
        soundManager.playClick();
      } else if (e.key === 'z' || e.key === 'Z') {
        handleToggleZoom();
        soundManager.playClick();
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
        soundManager.playClick();
      } else if (e.key === '=' || e.key === '+') {
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        handleZoomOut();
      } else if (e.key === 'Escape') {
        if (selectedTowerForSpec) setSelectedTowerForSpec(null);
        else if (isFirebaseAuthOpen) setIsFirebaseAuthOpen(false);
        else if (isAdminOpen) setIsAdminOpen(false);
        else if (isContactOpen) setIsContactOpen(false);
        else if (isShopOpen) setIsShopOpen(false);
        else if (isProfileOpen) setIsProfileOpen(false);
        else if (isPracticeOpen) setIsPracticeOpen(false);
        else if (isReplaysOpen) setIsReplaysOpen(false);
        else if (isAILevelGenOpen) setIsAILevelGenOpen(false);
        else if (isAdMobOpen) setIsAdMobOpen(false);
        else if (isWalletOpen) setIsWalletOpen(false);
        else if (screen === 'playing' && !gameOverResult) {
          setIsPaused(prev => !prev);
          soundManager.playClick();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    screen,
    gameOverResult,
    handleRestart,
    handleToggleZoom,
    handleToggleFullscreen,
    handleZoomIn,
    handleZoomOut,
    handleUseCommanderPower,
    towers,
    isProfileOpen,
    isShopOpen,
    isPracticeOpen,
    isReplaysOpen,
    isAILevelGenOpen,
    isAdMobOpen,
    isWalletOpen,
    isFirebaseAuthOpen,
    isAdminOpen,
    isContactOpen,
    selectedTowerForSpec,
  ]);

  const toggleSound = () => {
    setProgress(prev => {
      const next = !prev.soundEnabled;
      soundManager.setSoundEnabled(next);
      return { ...prev, soundEnabled: next };
    });
  };

  const setVolume = (vol: number) => {
    soundManager.setVolume(vol);
    setProgress(prev => ({ ...prev, soundVolume: vol }));
  };

  const handleClearProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProgress(DEFAULT_PROGRESS);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#090d16] font-sans text-slate-100 select-none">
      {/* 1. Start Screen */}
      {screen === 'start' && (
        <StartScreen
          progress={progress}
          onStartCampaign={handleStartCampaign}
          onOpenLevelSelect={() => setScreen('levelSelect')}
          onOpenSkirmish={() => setScreen('skirmishSetup')}
          onOpenAILevelGenerator={() => setIsAILevelGenOpen(true)}
          onOpenPractice={() => setIsPracticeOpen(true)}
          onOpenReplays={() => setIsReplaysOpen(true)}
          onOpenTutorial={() => setScreen('tutorial')}
          onOpenLeaderboard={() => setScreen('leaderboard')}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenAdMob={() => setIsAdMobOpen(true)}
          onOpenWallet={() => setIsWalletOpen(true)}
          onOpenFirebaseAuth={() => setIsFirebaseAuthOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          toggleSound={toggleSound}
        />
      )}

      {/* 2. Active Game Battlefield */}
      {screen === 'playing' && (
        <div className="relative w-full h-full">
          <GameCanvas
            key={`canvas_${activeLevel.id}_${gameKey}`}
            level={activeLevel}
            dispatchPercent={dispatchPercent}
            gameSpeed={gameSpeed}
            cameraMode={cameraMode}
            zoomPreset={zoomPreset}
            zoomFactor={zoomFactor}
            permanentUpgrades={progress.permanentUpgrades}
            extraLives={progress.extraLives}
            onConsumeExtraLife={handleConsumeExtraLife}
            onEarnGold={handleEarnGold}
            onZoomChange={(preset, factor) => {
              setZoomPreset(preset);
              setZoomFactor(factor);
            }}
            onZoomTrigger={fn => (zoomTriggerRef.current = fn)}
            onPowerUpTrigger={fn => (powerUpTriggerRef.current = fn)}
            isPaused={isPaused || !!gameOverResult}
            onGameOver={handleGameOver}
            onStatsUpdate={handleStatsUpdate}
            onUpgradeTrigger={fn => (upgradeFnRef.current = fn)}
            onSelectAllTrigger={fn => (selectAllFnRef.current = fn)}
          />

          <HUD
            level={activeLevel}
            stats={gameStats}
            towers={towers}
            dispatchPercent={dispatchPercent}
            setDispatchPercent={setDispatchPercent}
            gameSpeed={gameSpeed}
            setGameSpeed={setGameSpeed}
            cameraMode={cameraMode}
            setCameraMode={setCameraMode}
            zoomPreset={zoomPreset}
            onToggleZoom={handleToggleZoom}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenShop={() => setIsShopOpen(true)}
            onOpenAdMob={() => setIsAdMobOpen(true)}
            onOpenWallet={() => setIsWalletOpen(true)}
            onOpenSpecialize={tower => setSelectedTowerForSpec(tower)}
            onUsePowerUp={handleUsePowerUp}
            onUseCommanderPower={handleUseCommanderPower}
            commanderPowers={commanderPowers}
            currentWeather={currentWeather}
            powerUpTimers={powerUpTimers}
            progress={progress}
            soundEnabled={progress.soundEnabled}
            toggleSound={toggleSound}
            onPause={() => setIsPaused(true)}
            onUpgrade={() => {
              if (upgradeFnRef.current) upgradeFnRef.current();
            }}
            onSelectAll={() => {
              if (selectAllFnRef.current) selectAllFnRef.current();
            }}
            onDeselectAll={() => {
              setTowers(prev => prev.map(t => ({ ...t, selected: false })));
            }}
          />
        </div>
      )}

      {/* 3. Pause Modal */}
      {isPaused && !gameOverResult && (
        <PauseModal
          onResume={() => setIsPaused(false)}
          onRestart={handleRestart}
          onLevelSelect={() => {
            adMobService.showInterstitialAd(progress, setProgress);
            setIsPaused(false);
            setScreen('levelSelect');
          }}
          onMainMenu={() => {
            adMobService.showInterstitialAd(progress, setProgress);
            setIsPaused(false);
            setScreen('start');
          }}
          onOpenProfile={() => {
            setIsPaused(false);
            setIsProfileOpen(true);
          }}
          onOpenShop={() => {
            setIsPaused(false);
            setIsShopOpen(true);
          }}
          onOpenContact={() => {
            setIsPaused(false);
            setIsContactOpen(true);
          }}
          onOpenAdmin={() => {
            setIsPaused(false);
            setIsAdminOpen(true);
          }}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          soundEnabled={progress.soundEnabled}
          toggleSound={toggleSound}
          volume={progress.soundVolume}
          setVolume={setVolume}
        />
      )}

      {/* 4. Game Over Modal */}
      {gameOverResult && (
        <GameOverModal
          result={gameOverResult}
          stats={gameStats}
          level={activeLevel}
          hasNextLevel={!customLevel && currentLevelIndex < CAMPAIGN_LEVELS.length - 1}
          previousBestScore={progress.levelScores[activeLevel.id] || 0}
          onNextLevel={handleNextLevel}
          onRestart={handleRestart}
          onPromptMilestoneBonus={() => setMilestoneBonusPrompt({ bonusAmount: 300 })}
          milestoneBonusClaimed={milestoneBonusClaimed}
          onLevelSelect={() => {
            adMobService.showInterstitialAd(progress, setProgress);
            setGameOverResult(null);
            setScreen('levelSelect');
          }}
        />
      )}

      {/* 5. Level Select Modal */}
      {screen === 'levelSelect' && (
        <LevelSelectModal
          progress={progress}
          onSelectLevel={handleSelectLevel}
          onBack={() => setScreen('start')}
          onNativeImpression={() => adMobService.recordPassiveAdImpression('native', progress, setProgress)}
        />
      )}

      {/* 6. Custom Skirmish Setup Modal */}
      {screen === 'skirmishSetup' && (
        <SkirmishModal
          onLaunch={handleLaunchSkirmish}
          onBack={() => setScreen('start')}
        />
      )}

      {/* 7. Tutorial Field Manual Modal */}
      {screen === 'tutorial' && (
        <TutorialModal onBack={() => setScreen('start')} />
      )}

      {/* 8. Leaderboard & Stats Modal */}
      {screen === 'leaderboard' && (
        <LeaderboardModal
          progress={progress}
          onClearProgress={handleClearProgress}
          onBack={() => setScreen('start')}
        />
      )}

      {/* 9. Commander Profile & Connect IDs Modal */}
      {isProfileOpen && (
        <ProfileModal
          progress={progress}
          onUpdateProfile={handleUpdateProfile}
          onUpdateProgress={newProg => setProgress(newProg)}
          onOpenFirebaseAuth={() => {
            setIsProfileOpen(false);
            setIsFirebaseAuthOpen(true);
          }}
          onOpenWallet={() => {
            setIsProfileOpen(false);
            setIsWalletOpen(true);
          }}
          onClose={() => setIsProfileOpen(false)}
        />
      )}

      {/* 16. Firebase Multi-Provider Auth Modal */}
      {isFirebaseAuthOpen && (
        <FirebaseAuthModal
          progress={progress}
          onUpdateProgress={newProg => setProgress(newProg)}
          onClose={() => setIsFirebaseAuthOpen(false)}
        />
      )}

      {/* 17. Player 10% Revenue Share Wallet Modal ($25 Minimum) */}
      {isWalletOpen && (
        <PlayerWalletModal
          wallet={progress.wallet || createDefaultWallet(progress.profile?.id)}
          playerEmail={progress.profile?.connectedProviders?.google?.email || progress.profile?.connectedProviders?.apple?.email || ''}
          onUpdateWallet={handleUpdateWallet}
          onSubmitPayout={handleSubmitPayoutRequest}
          onClose={() => setIsWalletOpen(false)}
          onWatchAdPrompt={() => {
            setIsWalletOpen(false);
            adMobService.showRewardedAd(progress, 'gold', 250, upd => setProgress(upd));
          }}
        />
      )}

      {/* 10. War Armory & Tactical Power-Up Shop */}
      {isShopOpen && (
        <ShopModal
          progress={progress}
          isInGame={screen === 'playing'}
          onBuyPowerUp={handleBuyPowerUp}
          onUsePowerUp={handleUsePowerUp}
          onBuyExtraLife={handleBuyExtraLife}
          onUpgradePermanent={handleUpgradePermanent}
          onClose={() => setIsShopOpen(false)}
        />
      )}

      {/* 11. AI Assisted Level Generator Modal */}
      {isAILevelGenOpen && (
        <AILevelGeneratorModal
          onLaunchLevel={handleLaunchAILevel}
          onBack={() => setIsAILevelGenOpen(false)}
        />
      )}

      {/* 12. Practice Mode / Tactical Sandbox Modal */}
      {isPracticeOpen && (
        <PracticeModeModal
          towers={towers.length > 0 ? towers : activeLevel.towers.map(t => ({
            ...t,
            radius: 30,
            units: t.initialUnits,
            maxUnits: 60,
            level: t.level || 1,
            spawnRate: 1.5,
            defenseMultiplier: 1.0,
            upgradeCost: 20,
            isUpgrading: false,
            upgradeProgress: 0,
            elevation: (t.elevation || 0) as ElevationLevel,
            supplyConnected: true,
            supplyBoost: 1.0,
            producedUnitClass: 'infantry' as UnitClass,
            specialization: (t.specialization || 'none') as TowerSpecialization,
          }))}
          currentWeather={currentWeather}
          onSetTowerOwner={(tId, owner) => {
            setTowers(prev => prev.map(t => (t.id === tId ? { ...t, owner } : t)));
          }}
          onSetTowerElevation={(tId, elevation) => {
            setTowers(prev => prev.map(t => (t.id === tId ? { ...t, elevation } : t)));
          }}
          onSetTowerSpecialization={(tId, spec) => {
            setTowers(prev => prev.map(t => (t.id === tId ? { ...t, specialization: spec } : t)));
          }}
          onSetWeather={w => setCurrentWeather(w)}
          onSpawnWave={(sId, tId, uClass, count, fac) => {
            if (powerUpTriggerRef.current) {
              setIsPracticeOpen(false);
              setScreen('playing');
              setTimeout(() => {
                const eng = (window as any).__ACTIVE_ENGINE__;
                if (eng) eng.spawnTestWave(sId, tId, uClass, count, fac);
              }, 300);
            }
          }}
          onResetArena={() => {
            handleRestart();
            setIsPracticeOpen(false);
          }}
          onClose={() => setIsPracticeOpen(false)}
        />
      )}

      {/* 13. Replays Archive Modal */}
      {isReplaysOpen && (
        <ReplayModal
          replays={progress.replays}
          onPlayRechallenge={levelId => {
            setIsReplaysOpen(false);
            const foundIdx = CAMPAIGN_LEVELS.findIndex(lvl => lvl.id === levelId);
            if (foundIdx !== -1) handleSelectLevel(foundIdx);
          }}
          onBack={() => setIsReplaysOpen(false)}
        />
      )}

      {/* 14. Google AdMob Monetization Modal */}
      {isAdMobOpen && (
        <AdMobModal
          config={progress.adMobConfig || DEFAULT_ADMOB_CONFIG}
          onUpdateConfig={newConfig => {
            setProgress(prev => ({ ...prev, adMobConfig: newConfig }));
          }}
          onRewardClaimed={handleAdMobReward}
          onTestAdFormat={handleTestAdFormat}
          onOpenWallet={() => {
            setIsAdMobOpen(false);
            setIsWalletOpen(true);
          }}
          onClose={() => setIsAdMobOpen(false)}
        />
      )}

      {/* 15. Tower Specialization Branch Modal */}
      {selectedTowerForSpec && (
        <TowerSpecializationModal
          tower={towers.find(t => t.id === selectedTowerForSpec.id) || selectedTowerForSpec}
          onSelectSpecialization={(tId, spec) => {
            const eng = (window as any).__ACTIVE_ENGINE__;
            if (eng) eng.specializeTower(tId, spec);
            setSelectedTowerForSpec(null);
          }}
          onClose={() => setSelectedTowerForSpec(null)}
        />
      )}

      {/* 18. AdMob In-Game Ad Simulation Overlay */}
      {activeAdDisplayRequest && (
        <AdOverlayModal
          request={activeAdDisplayRequest}
          onDismiss={() => setActiveAdDisplayRequest(null)}
        />
      )}

      {/* 19. Rewarded Interstitial Milestone Prompt */}
      {milestoneBonusPrompt && (
        <RewardedInterstitialPrompt
          bonusAmount={milestoneBonusPrompt.bonusAmount}
          onAccept={() => {
            const bonus = milestoneBonusPrompt.bonusAmount;
            setMilestoneBonusPrompt(null);
            adMobService.showRewardedInterstitialAd(progress, bonus, upd => {
              setProgress(upd);
              setMilestoneBonusClaimed(true);
            });
          }}
          onDecline={() => setMilestoneBonusPrompt(null)}
        />
      )}

      {/* 20. Player Contact & Support Modal */}
      {isContactOpen && (
        <ContactSupportModal
          progress={progress}
          adminConfig={progress.adminConfig || DEFAULT_ADMIN_CONFIG}
          onSubmitTicket={handleSubmitSupportTicket}
          onClose={() => setIsContactOpen(false)}
        />
      )}

      {/* 21. Master Administrative Control Console Modal */}
      ​{isAdminOpen && currentProfile?.role === 'admin' && (
       <AdminPanelModal
         isOpen={isAdminOpen}
           onClose={() => setIsAdminOpen(false)}
             currentUser={currentAdminUser}
               progress={progress}
                 onUpdateProgress={(newProg) => setProgress(newProg)}
                   onUpdateAdMobConfig={(newAdMob) => setProgress((prev) => ({ ...prev, adMobConfig: newAdMob }))}
                     onUpdatePayoutStatus={handleUpdatePayoutStatus}
                       onUpdateTicketStatus={handleUpdateTicketStatus}
                       />
                       >

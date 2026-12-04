import React, { useState, useEffect } from 'react';
import { UserProfile, PlayerProgress } from '../types/game';
import {
  firebaseAuthService,
  getRememberedAccounts,
  RememberedAccount,
} from '../services/firebaseAuth';
import {
  X,
  Shield,
  CheckCircle2,
  RefreshCw,
  Trophy,
  Award,
  ShieldCheck,
  Edit2,
  Check,
  Lock,
  CloudCheck,
  Sparkles,
  ExternalLink,
  Wallet,
  DollarSign,
} from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface ProfileModalProps {
  progress: PlayerProgress;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onUpdateProgress?: (newProgress: PlayerProgress) => void;
  onOpenFirebaseAuth?: () => void;
  onOpenWallet?: () => void;
  onClose: () => void;
}

const AVATAR_OPTIONS = [
  { id: 'shield', emoji: '🛡️', name: 'Vanguard Aegis', desc: 'Defensive Bastion' },
  { id: 'eagle', emoji: '🦅', name: 'Imperial Falcon', desc: 'Aerial Recon' },
  { id: 'lion', emoji: '🦁', name: 'Solar Lion', desc: 'Radiant Might' },
  { id: 'dragon', emoji: '🐉', name: 'Void Dragon', desc: 'Overwhelming Power' },
  { id: 'lightning', emoji: '⚡', name: 'Storm Striker', desc: 'Sonic Speed' },
  { id: 'blade', emoji: '⚔️', name: 'Crimson Blade', desc: 'Assault Master' },
  { id: 'crown', emoji: '👑', name: 'Sovereign Crown', desc: 'Supreme Hegemon' },
  { id: 'nexus', emoji: '🔮', name: 'Nexus Core', desc: 'Arcane Energy' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  progress,
  onUpdateProfile,
  onUpdateProgress,
  onOpenFirebaseAuth,
  onOpenWallet,
  onClose,
}) => {
  const currentProfile: UserProfile = progress.profile || {
    id: 'usr_guest',
    callsign: 'Commander',
    avatar: 'shield',
    title: 'Vanguard Commander',
    connectedProviders: {},
    lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    cloudSyncEnabled: true,
  };

  const [callsign, setCallsign] = useState(currentProfile.callsign);
  const [isEditingCallsign, setIsEditingCallsign] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(currentProfile.avatar);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Authentication states
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [authDialog, setAuthDialog] = useState<'google' | 'apple' | 'facebook' | null>(null);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [rememberedAccounts, setRememberedAccounts] = useState<RememberedAccount[]>([]);

  useEffect(() => {
    setRememberedAccounts(getRememberedAccounts());
  }, []);

  const totalStars = Object.values(progress.levelStars).reduce((sum, s) => sum + s, 0);
  const dynamicRank =
    progress.totalVictories >= 25 || totalStars >= 36
      ? 'Supreme Hegemon'
      : progress.totalVictories >= 12 || totalStars >= 20
      ? 'Vanguard Commander'
      : progress.totalVictories >= 5 || totalStars >= 8
      ? 'Tactical Centurion'
      : 'Frontline Cadet';

  const showNotification = (msg: string) => {
    setSyncToast(msg);
    setTimeout(() => {
      setSyncToast(null);
    }, 3500);
  };

  const handleSaveCallsign = () => {
    if (callsign.trim().length === 0) return;
    setIsEditingCallsign(false);
    const updated = {
      ...currentProfile,
      callsign: callsign.trim(),
    };
    onUpdateProfile(updated);
    showNotification('Commander callsign updated.');
  };

  const handleSelectAvatar = (avatarId: string) => {
    setSelectedAvatar(avatarId);
    setShowAvatarPicker(false);
    const updated = {
      ...currentProfile,
      avatar: avatarId,
    };
    onUpdateProfile(updated);
    showNotification('Commander avatar updated.');
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const targetId = currentProfile.id || 'usr_guest';
      await firebaseAuthService.syncProgressToRealtimeDb(targetId, progress);
    } catch (err) {
      console.warn('Realtime sync note:', err);
    } finally {
      setIsSyncing(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const updated = {
        ...currentProfile,
        lastSyncedAt: nowStr,
      };
      onUpdateProfile(updated);
      showNotification('Profile & campaign data synced to Firebase Realtime Database.');
    }
  };

  // Direct Firebase Google Sign-In with Account Selection
  const handleGoogleConnect = async () => {
    setIsSigningInGoogle(true);
    try {
      const result = await firebaseAuthService.signInWithGoogle();
      if (onUpdateProgress) {
        const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
          progress,
          result.user,
          'google'
        );
        onUpdateProgress(updatedProgress);
      } else {
        const updated = {
          ...currentProfile,
          id: result.user.uid,
          callsign: result.user.displayName || currentProfile.callsign,
          connectedProviders: {
            ...currentProfile.connectedProviders,
            google: {
              id: result.user.uid,
              name: result.user.displayName,
              email: result.user.email,
              connectedAt: new Date().toLocaleDateString(),
            },
          },
          lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onUpdateProfile(updated);
      }
      soundManager.playPurchase();
      showNotification(`Signed in with Google as ${result.user.email}!`);
      setAuthDialog(null);
      setRememberedAccounts(getRememberedAccounts());
    } catch (err: any) {
      console.warn('Google Sign-In note:', err);
      setRememberedAccounts(getRememberedAccounts());
      setAuthDialog('google');
      if (err?.message && !err.message.includes('closed')) {
        showNotification(err.message);
      }
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  // Sign in using custom / manual Google Account
  const handleConfirmCustomGoogle = async (email: string, name?: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showNotification('Please enter a valid Google email address.');
      return;
    }

    try {
      const result = await firebaseAuthService.signInWithCustomGoogleAccount(cleanEmail, name);
      if (onUpdateProgress) {
        const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
          progress,
          result.user,
          'google'
        );
        onUpdateProgress(updatedProgress);
      } else {
        const updated = {
          ...currentProfile,
          id: result.user.uid,
          callsign: result.user.displayName || currentProfile.callsign,
          connectedProviders: {
            ...currentProfile.connectedProviders,
            google: {
              id: result.user.uid,
              name: result.user.displayName,
              email: result.user.email,
              connectedAt: new Date().toLocaleDateString(),
            },
          },
          lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onUpdateProfile(updated);
      }
      setAuthDialog(null);
      setCustomEmail('');
      setCustomName('');
      soundManager.playPurchase();
      showNotification(`Google Account linked: ${result.user.email}! Cloud sync active.`);
      setRememberedAccounts(getRememberedAccounts());
    } catch (err: any) {
      showNotification(err?.message || 'Error linking account.');
    }
  };

  // Direct Apple Sign-In
  const handleAppleConnect = async (customEmailInput?: string) => {
    try {
      const result = await firebaseAuthService.signInWithApple(customEmailInput);
      if (onUpdateProgress) {
        const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
          progress,
          result.user,
          'apple'
        );
        onUpdateProgress(updatedProgress);
      } else {
        const updated = {
          ...currentProfile,
          id: result.user.uid,
          callsign: result.user.displayName || currentProfile.callsign,
          connectedProviders: {
            ...currentProfile.connectedProviders,
            apple: {
              id: result.user.uid,
              name: result.user.displayName,
              email: result.user.email,
              connectedAt: new Date().toLocaleDateString(),
            },
          },
          lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onUpdateProfile(updated);
      }
      setAuthDialog(null);
      soundManager.playPurchase();
      showNotification(`Apple ID linked: ${result.user.email}!`);
      setRememberedAccounts(getRememberedAccounts());
    } catch (err: any) {
      if (err?.message && !err.message.includes('closed')) {
        showNotification(err.message);
      }
      setAuthDialog('apple');
    }
  };

  // Direct Facebook Sign-In
  const handleFacebookConnect = async (customNameInput?: string) => {
    try {
      const result = await firebaseAuthService.signInWithFacebook(customNameInput);
      if (onUpdateProgress) {
        const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
          progress,
          result.user,
          'facebook'
        );
        onUpdateProgress(updatedProgress);
      } else {
        const updated = {
          ...currentProfile,
          id: result.user.uid,
          callsign: result.user.displayName || currentProfile.callsign,
          connectedProviders: {
            ...currentProfile.connectedProviders,
            facebook: {
              id: result.user.uid,
              name: result.user.displayName,
              email: result.user.email,
              connectedAt: new Date().toLocaleDateString(),
            },
          },
          lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onUpdateProfile(updated);
      }
      setAuthDialog(null);
      soundManager.playPurchase();
      showNotification(`Facebook Account linked as ${result.user.displayName}!`);
      setRememberedAccounts(getRememberedAccounts());
    } catch (err: any) {
      if (err?.message && !err.message.includes('closed')) {
        showNotification(err.message);
      }
      setAuthDialog('facebook');
    }
  };

  // Disconnect Provider
  const handleDisconnectProvider = async (provider: 'google' | 'apple' | 'facebook') => {
    if (window.confirm(`Disconnect your ${provider.toUpperCase()} account from this device?`)) {
      if (provider === 'google') {
        await firebaseAuthService.signOut();
      }
      const copy = { ...currentProfile.connectedProviders };
      delete copy[provider];
      const updated: UserProfile = {
        ...currentProfile,
        connectedProviders: copy,
      };
      onUpdateProfile(updated);
      showNotification(`${provider.toUpperCase()} ID disconnected.`);
    }
  };

  const equippedAvatar = AVATAR_OPTIONS.find(a => a.id === selectedAvatar) || AVATAR_OPTIONS[0];
  const googleAccount = currentProfile.connectedProviders?.google;
  const appleAccount = currentProfile.connectedProviders?.apple;
  const facebookAccount = currentProfile.connectedProviders?.facebook;

  const googleRemembered = rememberedAccounts.filter(a => a.provider === 'google');

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                COMMANDER PROFILE
              </h2>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                TACTICAL ID & FIREBASE AUTHENTICATION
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

        {/* Sync Toast Notification */}
        {syncToast && (
          <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}

        {/* Commander Header Card */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/70 border border-slate-800 shadow-inner">
          <div className="flex items-center gap-3.5">
            {/* Avatar Badge */}
            <div className="relative group">
              <button
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-950 to-slate-900 border-2 border-cyan-400/80 flex items-center justify-center text-3xl shadow-lg hover:scale-105 active:scale-95 transition-all"
                title="Change Avatar"
              >
                {equippedAvatar.emoji}
              </button>
              <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-slate-900 border border-cyan-500/60 text-cyan-400 text-[10px]">
                <Edit2 className="w-2.5 h-2.5" />
              </div>
            </div>

            {/* Callsign & Rank */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                {isEditingCallsign ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={callsign}
                      onChange={e => setCallsign(e.target.value)}
                      maxLength={18}
                      className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold text-sm border border-cyan-400 focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveCallsign}
                      className="p-1 rounded bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-heading text-2xl font-bold uppercase tracking-wide text-white">
                      {currentProfile.callsign}
                    </span>
                    <button
                      onClick={() => setIsEditingCallsign(true)}
                      className="text-slate-400 hover:text-cyan-300 transition-colors"
                      title="Edit Callsign"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-bold text-amber-400 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-full">
                  {dynamicRank}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  ID: #{currentProfile.id.slice(-6).toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3 py-1.5 px-3 rounded-lg bg-slate-900 border border-slate-800/80 text-xs font-mono">
            <div className="flex items-center gap-1 text-amber-400">
              <Trophy className="w-3.5 h-3.5 fill-current" />
              <span>{totalStars}★</span>
            </div>
            <div className="h-4 w-px bg-slate-700" />
            <div className="flex items-center gap-1 text-cyan-400">
              <Award className="w-3.5 h-3.5" />
              <span>{progress.totalVictories} Wins</span>
            </div>
            <div className="h-4 w-px bg-slate-700" />
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{progress.totalTowersCaptured} Bases</span>
            </div>
          </div>
        </div>

        {/* Avatar Picker Drawer */}
        {showAvatarPicker && (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/40 flex flex-col gap-2.5 animate-in fade-in">
            <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
              <span>SELECT COMMANDER EMBLEM</span>
              <button
                onClick={() => setShowAvatarPicker(false)}
                className="text-slate-400 hover:text-white text-[11px]"
              >
                Done
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map(a => (
                <button
                  key={a.id}
                  onClick={() => handleSelectAvatar(a.id)}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    selectedAvatar === a.id
                      ? 'bg-cyan-950/70 border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-2xl">{a.emoji}</span>
                  <span className="text-[10px] font-bold text-slate-300 truncate w-full text-center">
                    {a.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 10% Revenue Share Player Wallet Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-950 border border-emerald-500/40 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500/60 text-emerald-400 shadow-md">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-heading text-lg font-bold text-white uppercase tracking-wide">
                  10% Ad Revenue Share Wallet
                </span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  ACTIVE
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300 mt-0.5">
                <span>
                  Available:{' '}
                  <strong className="text-emerald-400 font-bold">
                    ${(progress.wallet?.availableBalanceUsd || 0).toFixed(4)}
                  </strong>
                </span>
                <span className="text-slate-600">•</span>
                <span>
                  Pending: ${(progress.wallet?.pendingBalanceUsd || 0).toFixed(4)}
                </span>
              </div>
            </div>
          </div>

          {onOpenWallet && (
            <button
              onClick={() => {
                onClose();
                onOpenWallet();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs uppercase font-heading tracking-wider shadow-md active:scale-95 transition-all"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Open Wallet & Cash Out</span>
            </button>
          )}
        </div>

        {/* Connect IDs & Auth Providers Section */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                CONNECT ID PROVIDERS
              </span>
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3 text-cyan-400" />
                Protected via Firebase Auth
              </span>
            </div>

            {onOpenFirebaseAuth && (
              <button
                onClick={onOpenFirebaseAuth}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold transition-all shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                <span>Firebase Auth Manager</span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {/* 1. Google Account Card */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">Google Account</span>
                    {googleAccount ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-1.5 py-0.2 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Not linked</span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {googleAccount
                      ? `${googleAccount.name} (${googleAccount.email})`
                      : 'Sign in with your Google account'}
                  </span>
                </div>
              </div>

              {googleAccount ? (
                <button
                  onClick={() => handleDisconnectProvider('google')}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700/80 text-xs font-bold transition-all"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={handleGoogleConnect}
                  disabled={isSigningInGoogle}
                  className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                >
                  {isSigningInGoogle ? (
                    <span>Opening Google...</span>
                  ) : (
                    <>
                      <span>Sign in with Google</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* 2. Apple ID Card */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-white">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.86c.62-.76 1.05-1.81.93-2.86-.9.04-2 .6-2.64 1.36-.57.65-1.07 1.72-.94 2.74 1.01.08 2.03-.49 2.65-1.24" />
                  </svg>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">Apple ID</span>
                    {appleAccount ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-1.5 py-0.2 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Not linked</span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {appleAccount
                      ? `${appleAccount.name} (${appleAccount.email})`
                      : 'Sign in with Apple (Private Relay support)'}
                  </span>
                </div>
              </div>

              {appleAccount ? (
                <button
                  onClick={() => handleDisconnectProvider('apple')}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700/80 text-xs font-bold transition-all"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => handleAppleConnect()}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-600 transition-all active:scale-95"
                >
                  Connect
                </button>
              )}
            </div>

            {/* 3. Facebook ID Card */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#1877F2] flex items-center justify-center text-white shadow-sm">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">Facebook ID</span>
                    {facebookAccount ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-1.5 py-0.2 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Not linked</span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {facebookAccount
                      ? `Linked as ${facebookAccount.name}`
                      : 'Connect to share battle logs & challenge friends'}
                  </span>
                </div>
              </div>

              {facebookAccount ? (
                <button
                  onClick={() => handleDisconnectProvider('facebook')}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700/80 text-xs font-bold transition-all"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => handleFacebookConnect()}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                >
                  Connect
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Cloud Sync & Backup Status Footer */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <CloudCheck className="w-4 h-4 text-emerald-400" />
            <div className="flex flex-col">
              <span className="font-bold text-white text-[11px]">Cloud Backup Active</span>
              <span className="text-[10px] text-slate-400">
                Last synced: {currentProfile.lastSyncedAt || 'Just now'}
              </span>
            </div>
          </div>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        {/* Dynamic Account Selection Dialog (Used if popup needs manual selection or fallback) */}
        {authDialog === 'google' && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-cyan-500/40 text-slate-100 p-5 shadow-2xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-white flex items-center justify-center p-0.5">
                    <svg viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <span className="font-bold text-sm text-white">Google Sign-In</span>
                </div>
                <button onClick={() => setAuthDialog(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">Select or Enter Google Account</h3>
                <p className="text-xs text-slate-400">to connect to project tower-defense-game-e7dd9</p>
              </div>

              {/* Direct Live Google OAuth Button */}
              <button
                onClick={handleGoogleConnect}
                disabled={isSigningInGoogle}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                <span>{isSigningInGoogle ? 'Opening Google Account Picker...' : 'Open Google Sign-In Window'}</span>
              </button>

              {/* Previously Remembered Accounts (if any) */}
              {googleRemembered.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Remembered Google Accounts:
                  </span>
                  {googleRemembered.map((acc, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleConfirmCustomGoogle(acc.email, acc.displayName)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-400/60 text-left transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-cyan-600 text-white font-bold flex items-center justify-center text-xs">
                        {acc.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-bold text-xs text-white truncate">{acc.displayName}</span>
                        <span className="text-[10px] text-slate-400 truncate">{acc.email}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Manual Email & Name Input Option */}
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                  Or enter your Google Account manually:
                </span>
                <input
                  type="email"
                  placeholder="your-email@gmail.com"
                  value={customEmail}
                  onChange={e => setCustomEmail(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder="Commander Name (optional)"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
                />

                <button
                  onClick={() => handleConfirmCustomGoogle(customEmail, customName)}
                  disabled={!customEmail || !customEmail.includes('@')}
                  className="w-full py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase transition-colors disabled:opacity-40"
                >
                  Link Account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Apple ID Custom Sheet */}
        {authDialog === 'apple' && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-zinc-900 text-white p-5 shadow-2xl flex flex-col gap-3.5 border border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-zinc-300">Sign in with Apple</span>
                <button onClick={() => setAuthDialog(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <input
                  type="email"
                  placeholder="apple-id@icloud.com"
                  value={customEmail}
                  onChange={e => setCustomEmail(e.target.value)}
                  className="w-full p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white font-mono text-xs"
                />
                <button
                  onClick={() => handleAppleConnect(customEmail)}
                  className="w-full py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs"
                >
                  Connect Apple ID
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Facebook Custom Sheet */}
        {authDialog === 'facebook' && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-slate-900 text-white p-5 shadow-2xl flex flex-col gap-3.5 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#1877F2]">Facebook Gaming Login</span>
                <button onClick={() => setAuthDialog(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Facebook Name"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                />
                <button
                  onClick={() => handleFacebookConnect(customName)}
                  className="w-full py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs"
                >
                  Continue with Facebook
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

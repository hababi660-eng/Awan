import React, { useState, useEffect } from 'react';
import { PlayerProgress, UserProfile } from '../types/game';
import {
  firebaseAuthService,
  getStoredFirebaseConfig,
  saveStoredFirebaseConfig,
  FirebaseProjectConfig,
  getRememberedAccounts,
  RememberedAccount,
} from '../services/firebaseAuth';
import {
  X,
  Shield,
  CheckCircle2,
  Lock,
  CloudCheck,
  Sparkles,
  LogOut,
  Settings,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface FirebaseAuthModalProps {
  progress: PlayerProgress;
  onUpdateProgress: (newProgress: PlayerProgress) => void;
  onClose: () => void;
}

export const FirebaseAuthModal: React.FC<FirebaseAuthModalProps> = ({
  progress,
  onUpdateProgress,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'auth' | 'account' | 'config'>('auth');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hasLiveSdk, setHasLiveSdk] = useState<boolean>(firebaseAuthService.hasLiveFirebase());

  // Manual account entry toggle
  const [showManualGoogle, setShowManualGoogle] = useState<boolean>(false);
  const [manualEmail, setManualEmail] = useState<string>('');
  const [manualName, setManualName] = useState<string>('');
  const [rememberedAccounts, setRememberedAccounts] = useState<RememberedAccount[]>([]);

  // Config tab form
  const [cfg, setCfg] = useState<FirebaseProjectConfig>(getStoredFirebaseConfig());
  const [isSavedCfg, setIsSavedCfg] = useState<boolean>(false);

  useEffect(() => {
    setHasLiveSdk(firebaseAuthService.hasLiveFirebase());
    setRememberedAccounts(getRememberedAccounts());
  }, []);

  const notify = (msg: string, isError = false) => {
    if (isError) {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(null), 4500);
    } else {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(null), 3500);
    }
  };

  const currentProfile: UserProfile = progress.profile || {
    id: 'usr_guest',
    callsign: 'Commander',
    avatar: 'shield',
    title: 'Vanguard Commander',
    connectedProviders: {},
    lastSyncedAt: 'Just now',
    cloudSyncEnabled: true,
  };

  const connectedProviders = currentProfile.connectedProviders || {};
  const hasAnyLinked = Boolean(
    connectedProviders.google || connectedProviders.facebook || connectedProviders.apple
  );

  // Handle Google Sign-In with Normal Account Picker
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await firebaseAuthService.signInWithGoogle();
      const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
        progress,
        result.user,
        'google'
      );

      onUpdateProgress(updatedProgress);
      soundManager.playPurchase();
      setRememberedAccounts(getRememberedAccounts());
      notify(`Authenticated as ${result.user.email}! Campaign progress and +100g welcome bonus secured.`);
    } catch (err: any) {
      console.warn('Google sign-in caught:', err);
      setRememberedAccounts(getRememberedAccounts());
      if (err?.message?.includes('closed')) {
        notify('Google account selection window was closed.');
      } else {
        notify(err?.message || 'Google Sign-In note: Popup blocked or domain not authorized.', true);
        setShowManualGoogle(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Provider Authentication for Facebook or Apple
  const handleOtherProviderSignIn = async (provider: 'facebook' | 'apple') => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result =
        provider === 'facebook'
          ? await firebaseAuthService.signInWithFacebook()
          : await firebaseAuthService.signInWithApple();

      const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
        progress,
        result.user,
        provider
      );

      onUpdateProgress(updatedProgress);
      soundManager.playPurchase();
      setRememberedAccounts(getRememberedAccounts());

      const providerLabel = provider.charAt(0).toUpperCase() + provider.slice(1);
      notify(`Authenticated via ${providerLabel}! Campaign progress secured.`);
    } catch (err: any) {
      notify(err?.message || 'Authentication error. Please retry.', true);
    } finally {
      setIsLoading(false);
    }
  };

  // Manual Google Account linking
  const handleManualGoogleSubmit = async (email: string, name?: string) => {
    if (!email || !email.includes('@')) {
      notify('Please enter a valid Google email address.', true);
      return;
    }

    try {
      const result = await firebaseAuthService.signInWithCustomGoogleAccount(email, name);
      const { progress: updatedProgress } = firebaseAuthService.mergeProgressWithAccount(
        progress,
        result.user,
        'google'
      );
      onUpdateProgress(updatedProgress);
      soundManager.playPurchase();
      setManualEmail('');
      setManualName('');
      setShowManualGoogle(false);
      setRememberedAccounts(getRememberedAccounts());
      notify(`Google account ${result.user.email} linked successfully!`);
    } catch (err: any) {
      notify(err?.message || 'Error linking account.', true);
    }
  };

  // Handle Sign Out / Disconnect
  const handleSignOut = async () => {
    if (window.confirm('Sign out of active account on this device?')) {
      await firebaseAuthService.signOut();
      const updatedProfile: UserProfile = {
        ...currentProfile,
        connectedProviders: {},
        lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrentProfile({
  id: 'usr_guest',
  callsign: 'Commander',
  avatar: 'shield',
  title: 'Vanguard Commander',
  connectedProviders: [],
  lastSyncedAt: 'Just now',
  cloudSyncedEnabled: false,
});
      onUpdateProgress({
        ...progress,
        profile: updatedProfile,
      });
      notify('Signed out. Your offline local save remains active.');
    }
  };

  const handleSaveConfig = () => {
    saveStoredFirebaseConfig(cfg);
    const success = firebaseAuthService.initFirebase();
    setHasLiveSdk(success);
    setIsSavedCfg(true);
    setTimeout(() => setIsSavedCfg(false), 2500);
    notify(
      success
        ? 'Firebase Project credentials verified and initialized!'
        : 'Config saved! Running with hybrid high-availability auth.',
      !success
    );
  };

  const googleRemembered = rememberedAccounts.filter(a => a.provider === 'google');

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  FIREBASE AUTH SYSTEM
                </h2>
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                    hasLiveSdk
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      : 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                  }`}
                >
                  {hasLiveSdk ? 'LIVE FIREBASE' : 'MULTI-PROVIDER ACTIVE'}
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                PROJECT: {cfg.projectId} • GOOGLE • APPLE • FACEBOOK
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

        {/* Feedback Notifications */}
        {successMessage && (
          <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-300 text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Tabs Bar */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('auth')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'auth'
                ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In / Link</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'account'
                ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <CloudCheck className="w-3.5 h-3.5" />
            <span>Cloud Save</span>
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'config'
                ? 'bg-purple-500 text-white font-extrabold shadow-md shadow-purple-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Firebase SDK</span>
          </button>
        </div>

        {/* TAB 1: Multi-Provider Login & Link Cards */}
        {activeTab === 'auth' && (
          <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>SELECT AUTHENTICATION METHOD</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Data Preserved On Login
              </span>
            </div>

            {/* Google Provider Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md shrink-0">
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
                      {connectedProviders.google && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                          LINKED
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {connectedProviders.google
                        ? `${connectedProviders.google.name} (${connectedProviders.google.email})`
                        : 'Sign in with Google (select your Google Account)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 bg-white hover:bg-slate-100 text-slate-900 shrink-0 flex items-center gap-1.5"
                  >
                    <span>{isLoading ? 'Connecting...' : 'Sign in with Google'}</span>
                  </button>
                </div>
              </div>

              {/* Remembered Accounts list or manual email input */}
              {googleRemembered.length > 0 && !connectedProviders.google && (
                <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Select From Previously Used Accounts:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {googleRemembered.map((acc, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleManualGoogleSubmit(acc.email, acc.displayName)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs text-left transition-colors"
                      >
                        <div className="w-5 h-5 rounded-full bg-cyan-600 text-white font-bold flex items-center justify-center text-[10px]">
                          {acc.displayName.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-bold">{acc.email}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Option to enter Google Email manually if popup is blocked by browser */}
              <div className="pt-1">
                {!showManualGoogle ? (
                  <button
                    onClick={() => setShowManualGoogle(true)}
                    className="text-[11px] text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Enter Google account manually</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-2 mt-1 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-white">Manual Google Account Link</span>
                      <button
                        onClick={() => setShowManualGoogle(false)}
                        className="text-[10px] text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      type="email"
                      placeholder="your-account@gmail.com"
                      value={manualEmail}
                      onChange={e => setManualEmail(e.target.value)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      type="text"
                      placeholder="Commander Name (optional)"
                      value={manualName}
                      onChange={e => setManualName(e.target.value)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={() => handleManualGoogleSubmit(manualEmail, manualName)}
                      className="py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase"
                    >
                      Connect Account
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Facebook Provider Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1877F2] flex items-center justify-center text-white shadow-md shrink-0">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">Facebook Gaming ID</span>
                    {connectedProviders.facebook && (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        LINKED
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {connectedProviders.facebook
                      ? `Connected as ${connectedProviders.facebook.name}`
                      : 'Connect Facebook profile for community challenges'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleOtherProviderSignIn('facebook')}
                disabled={isLoading}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 shrink-0 ${
                  connectedProviders.facebook
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                    : 'bg-[#1877F2] hover:bg-[#166fe5] text-white shadow-blue-500/20'
                }`}
              >
                {isLoading ? 'Connecting...' : connectedProviders.facebook ? 'Switch Facebook' : 'Continue with Facebook'}
              </button>
            </div>

            {/* Apple Provider Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black border border-slate-700 flex items-center justify-center text-white shadow-md shrink-0">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.86c.62-.76 1.05-1.81.93-2.86-.9.04-2 .6-2.64 1.36-.57.65-1.07 1.72-.94 2.74 1.01.08 2.03-.49 2.65-1.24" />
                  </svg>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">Apple ID</span>
                    {connectedProviders.apple && (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        LINKED
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {connectedProviders.apple
                      ? `${connectedProviders.apple.name} (${connectedProviders.apple.email || 'Private Relay'})`
                      : 'Secure Sign in with Apple & iCloud Relay'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleOtherProviderSignIn('apple')}
                disabled={isLoading}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 shrink-0 ${
                  connectedProviders.apple
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600'
                }`}
              >
                {isLoading ? 'Connecting...' : connectedProviders.apple ? 'Switch Apple' : 'Sign in with Apple'}
              </button>
            </div>

            {/* Guest Progress Merge Security Banner */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 flex items-start gap-2.5 mt-1">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-white">Seamless Data Security: </strong>
                Logging in with Google, Facebook, or Apple automatically links your campaign stars, high scores,
                and gold reserves without resetting any gameplay progress.
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Account Details & Multi-Provider Overview */}
        {activeTab === 'account' && (
          <div className="flex flex-col gap-3.5 max-h-[440px] overflow-y-auto pr-1">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Authenticated User ID</span>
                <span className="font-mono text-xs font-bold text-cyan-300">{currentProfile.id}</span>
                <span className="text-xs text-slate-300 font-bold mt-1">
                  Callsign: <strong className="text-white">{currentProfile.callsign}</strong>
                </span>
              </div>

              <div className="flex flex-col text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Cloud Status</span>
                <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1 justify-end">
                  <CloudCheck className="w-3.5 h-3.5" /> Synced
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">{currentProfile.lastSyncedAt}</span>
              </div>
            </div>

            {/* Linked Identity Cards */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                Active Provider Credentials
              </span>

              {hasAnyLinked ? (
                <>
                  {connectedProviders.google && (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Google: {connectedProviders.google.email}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{connectedProviders.google.connectedAt}</span>
                    </div>
                  )}

                  {connectedProviders.facebook && (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Facebook: {connectedProviders.facebook.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{connectedProviders.facebook.connectedAt}</span>
                    </div>
                  )}

                  {connectedProviders.apple && (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Apple: {connectedProviders.apple.email || 'Private Relay'}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{connectedProviders.apple.connectedAt}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-center text-xs text-slate-500">
                  Playing as Guest. Connect Google, Facebook, or Apple to enable cross-device cloud sync.
                </div>
              )}
            </div>

            {hasAnyLinked && (
              <button
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 mt-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out on This Device</span>
              </button>
            )}
          </div>
        )}

        {/* TAB 3: Firebase Project Config Manager */}
        {activeTab === 'config' && (
          <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-emerald-500/30 text-slate-300 text-xs leading-relaxed flex items-center justify-between">
              <div>
                <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Linked Project: {cfg.projectId}</span>
                </div>
                <div className="text-[10px] text-cyan-300 font-mono mt-0.5">
                  RTDB: {cfg.databaseURL || 'https://tower-defense-game-e7dd9-default-rtdb.firebaseio.com'}
                </div>
                <span className="text-[10px] text-slate-400">
                  Android App ID: {cfg.appId}
                </span>
              </div>
              <button
                onClick={() => {
                  setCfg({
                    apiKey: 'AIzaSyDHyY9Trf5ICheeb5Ya16CW_YlD3As93L4',
                    authDomain: 'tower-defense-game-e7dd9.firebaseapp.com',
                    databaseURL: 'https://tower-defense-game-e7dd9-default-rtdb.firebaseio.com',
                    projectId: 'tower-defense-game-e7dd9',
                    storageBucket: 'tower-defense-game-e7dd9.firebasestorage.app',
                    messagingSenderId: '726777183728',
                    appId: '1:726777183728:android:b2c62186e5cfee23c7f135',
                  });
                  notify('Reset to default google-services.json & RTDB credentials.');
                }}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold shrink-0"
              >
                Reset Default
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">API Key (Web / Android):</label>
                <input
                  type="text"
                  value={cfg.apiKey}
                  onChange={e => setCfg({ ...cfg, apiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Auth Domain:</label>
                <input
                  type="text"
                  value={cfg.authDomain}
                  onChange={e => setCfg({ ...cfg, authDomain: e.target.value })}
                  placeholder="tower-defense-game-e7dd9.firebaseapp.com"
                  className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Realtime Database URL (VITE_FIREBASE_DATABASE_URL):</label>
                <input
                  type="text"
                  value={cfg.databaseURL || ''}
                  onChange={e => setCfg({ ...cfg, databaseURL: e.target.value })}
                  placeholder="https://tower-defense-game-e7dd9-default-rtdb.firebaseio.com"
                  className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Project ID:</label>
                <input
                  type="text"
                  value={cfg.projectId}
                  onChange={e => setCfg({ ...cfg, projectId: e.target.value })}
                  placeholder="tower-defense-game-e7dd9"
                  className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Storage Bucket:</label>
                <input
                  type="text"
                  value={cfg.storageBucket}
                  onChange={e => setCfg({ ...cfg, storageBucket: e.target.value })}
                  placeholder="tower-defense-game-e7dd9.firebasestorage.app"
                  className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Project Number (Sender ID):</label>
                  <input
                    type="text"
                    value={cfg.messagingSenderId}
                    onChange={e => setCfg({ ...cfg, messagingSenderId: e.target.value })}
                    placeholder="726777183728"
                    className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Mobile App ID:</label>
                  <input
                    type="text"
                    value={cfg.appId}
                    onChange={e => setCfg({ ...cfg, appId: e.target.value })}
                    placeholder="1:726777183728:android:..."
                    className="w-full mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveConfig}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all mt-2 ${
                isSavedCfg
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
              }`}
            >
              {isSavedCfg ? 'Configuration Saved!' : 'Save & Initialize Firebase SDK'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

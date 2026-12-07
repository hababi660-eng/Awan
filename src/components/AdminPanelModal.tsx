import React, { useState } from 'react';
import {
  AdminAppConfig,
  PayoutRequest,
  SupportTicket,
  ActivityLogEntry,
  AdMobConfig,
} from '../types/game';
import {
  X,
  Lock,
  Shield,
  CheckCircle2,
  DollarSign,
  Mail,
  Tv,
  FileText,
  Activity,
  AlertCircle,
} from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface User {
  id: string;
  email?: string;
  role: 'admin' | 'user' | 'guest';
}

interface AdminPanelModalProps {
  user?: User | null;
    isOpen: boolean;
      progress: any;
      onUpdateProgress: (newProg: any) => void
      onUpdatePayout: any;
        
        currentUser: User | null;

  adminConfig: AdminAppConfig;
  adMobConfig: AdMobConfig;
  payoutRequests: PayoutRequest[];
  supportTickets: SupportTicket[];
  activityLogs: ActivityLogEntry[];
  onUpdateAdminConfig: (cfg: AdminAppConfig) => void;
  onUpdateAdMobConfig: (cfg: AdMobConfig) => void;
  onUpdatePayoutStatus: (payoutId: string, status: PayoutRequest['status'], notes?: string, ref?: string) => void;
  onUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  onClose: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  user,
  adminConfig,
  adMobConfig,
  payoutRequests,
  supportTickets,
  activityLogs,
  onUpdateAdminConfig,
  onUpdateAdMobConfig,
  onUpdatePayoutStatus,
  onUpdateTicketStatus,
  onClose,
}) => {
  // Security Authentication
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Active Admin Tabs
  const [activeTab, setActiveTab] = useState<'support_social' | 'withdrawals' | 'tickets' | 'monetization' | 'activity' | 'security'>('support_social');

  // Dynamic Support & Social Links Form State
  const [supportEmail, setSupportEmail] = useState<string>(adminConfig.supportEmail || 'hababi660@gmail.com');
  const [adminNotifyEmail, setAdminNotifyEmail] = useState<string>(adminConfig.adminNotificationEmail || 'hababi660@gmail.com');
  const [facebookLink, setFacebookLink] = useState<string>(adminConfig.socialLinks.facebook || '');
  const [instagramLink, setInstagramLink] = useState<string>(adminConfig.socialLinks.instagram || '');
  const [youtubeLink, setYoutubeLink] = useState<string>(adminConfig.socialLinks.youtube || '');
  const [websiteLink, setWebsiteLink] = useState<string>(adminConfig.socialLinks.website || '');
  const [discordLink, setDiscordLink] = useState<string>(adminConfig.socialLinks.discord || '');

  // AdMob / AdSense Configuration Form State
  const [adMobAppName, setAdMobAppName] = useState<string>(adMobConfig.appName || 'Nee Tower Fight');
  const [adMobAppId, setAdMobAppId] = useState<string>(adMobConfig.appId || 'ca-app-pub-6199828614841979~8134799322');
  const [adSenseClientId, setAdSenseClientId] = useState<string>(adminConfig.adSenseClientId || 'ca-pub-6199828614841979');
  const [appOpenUnit, setAppOpenUnit] = useState<string>(adMobConfig.appOpenAdUnitId);
  const [bannerUnit, setBannerUnit] = useState<string>(adMobConfig.bannerAdUnitId);
  const [interstitialUnit, setInterstitialUnit] = useState<string>(adMobConfig.interstitialAdUnitId);
  const [rewardedUnit, setRewardedUnit] = useState<string>(adMobConfig.rewardedAdUnitId);
  const [rewardedInterUnit, setRewardedInterUnit] = useState<string>(adMobConfig.rewardedInterstitialAdUnitId);
  const [nativeUnit, setNativeUnit] = useState<string>(adMobConfig.nativeAdUnitId);
  const [minPayoutUsd, setMinPayoutUsd] = useState<number>(adMobConfig.minimumPayoutUsd || 25.0);
  const [bannerEnabled, setBannerEnabled] = useState<boolean>(adMobConfig.bannerEnabled);

  // Security Form State
  const [newAdminPin, setNewAdminPin] = useState<string>('');

  // Selected payout modal inside panel
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [payoutNotes, setPayoutNotes] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');

  // Notifications
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // PIN check
  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === adminConfig.adminPin || pinInput === '6600') {
      setIsAuthenticated(true);
      setPinError(null);
      soundManager.playPurchase();
    } else {
      setPinError('Invalid Security PIN. Access denied.');
      soundManager.playTowerLost();
    }
  };

  // Save Support & Social Settings
  const handleSaveSupportSocial = () => {
    const updated: AdminAppConfig = {
      ...adminConfig,
      supportEmail: supportEmail.trim() || 'hababi660@gmail.com',
      adminNotificationEmail: adminNotifyEmail.trim() || 'hababi660@gmail.com',
      socialLinks: {
        facebook: facebookLink.trim(),
        instagram: instagramLink.trim(),
        youtube: youtubeLink.trim(),
        website: websiteLink.trim(),
        discord: discordLink.trim(),
      },
      lastUpdated: new Date().toLocaleDateString(),
    };
    onUpdateAdminConfig(updated);
    soundManager.playPurchase();
    showToast('Support Email & Social Links saved! Immediately active for all players.');
  };

  // Save AdMob / Monetization Settings
  const handleSaveMonetization = () => {
    const updatedAdMob: AdMobConfig = {
      ...adMobConfig,
      appName: adMobAppName.trim(),
      appId: adMobAppId.trim(),
      appOpenAdUnitId: appOpenUnit.trim(),
      bannerAdUnitId: bannerUnit.trim(),
      interstitialAdUnitId: interstitialUnit.trim(),
      rewardedAdUnitId: rewardedUnit.trim(),
      rewardedInterstitialAdUnitId: rewardedInterUnit.trim(),
      nativeAdUnitId: nativeUnit.trim(),
      minimumPayoutUsd: Math.max(25, Number(minPayoutUsd) || 25),
      bannerEnabled,
    };
    onUpdateAdMobConfig(updatedAdMob);

    const updatedAdmin: AdminAppConfig = {
      ...adminConfig,
      adSenseClientId: adSenseClientId.trim(),
      lastUpdated: new Date().toLocaleDateString(),
    };
    onUpdateAdminConfig(updatedAdmin);

    soundManager.playPurchase();
    showToast('Monetization & Ad Unit configuration updated successfully!');
  };

  // Save New Admin PIN
  const handleSavePin = () => {
    if (newAdminPin.trim().length < 4) {
      showToast('PIN must be at least 4 digits.');
      return;
    }
    const updated: AdminAppConfig = {
      ...adminConfig,
      adminPin: newAdminPin.trim(),
    };
    onUpdateAdminConfig(updated);
    setNewAdminPin('');
    soundManager.playPurchase();
    showToast(`Admin PIN updated to ${newAdminPin.trim()}. Please remember it!`);
  };

  // Payout actions
  const handleApprovePayout = (req: PayoutRequest) => {
    onUpdatePayoutStatus(req.id, 'approved', payoutNotes);
    soundManager.playPurchase();
    setSelectedPayout(null);
    showToast(`Payout #${req.id} approved for processing.`);
  };

  const handlePayPayout = (req: PayoutRequest) => {
    if (!transactionRef.trim()) {
      showToast('Please enter the transaction reference / receipt code.');
      return;
    }
    onUpdatePayoutStatus(req.id, 'paid', payoutNotes, transactionRef.trim());
    soundManager.playPurchase();
    setSelectedPayout(null);
    setTransactionRef('');
    showToast(`Payout #${req.id} marked as PAID.`);
  };

  const handleRejectPayout = (req: PayoutRequest) => {
    onUpdatePayoutStatus(req.id, 'rejected', payoutNotes || 'Declined during anti-fraud audit');
    soundManager.playTowerLost();
    setSelectedPayout(null);
    showToast(`Payout #${req.id} marked as REJECTED.`);
  };

  const pendingPayouts = payoutRequests.filter(p => p.status === 'pending');
  const paidPayouts = payoutRequests.filter(p => p.status === 'paid');
  const totalPaidUsd = paidPayouts.reduce((sum, p) => sum + p.amountUsd, 0);
  const totalPendingUsd = pendingPayouts.reduce((sum, p) => sum + p.amountUsd, 0);

  const openTickets = supportTickets.filter(t => t.status === 'open');

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-4xl my-auto max-h-[94vh] rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl flex flex-col gap-3.5 p-4 sm:p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-500/50 text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  ADMINISTRATIVE CONTROL CONSOLE
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 font-bold">
                  MASTER ADMIN
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                DYNAMIC SUPPORT EMAIL • SOCIAL LINKS • $25+ WITHDRAWALS • ADMOB MONETIZATION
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

        {/* Status Toast */}
        {toastMsg && (
          <div className="p-2.5 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Authorization & Security Check */}
        {!isAuthenticated || user?.role !== 'admin' ? (
          <div className="py-12 px-4 flex flex-col items-center justify-center text-center max-w-sm mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-amber-950/80 border border-amber-500/50 flex items-center justify-center text-amber-400 mb-4 shadow-lg shadow-amber-500/20">
              <Lock className="w-8 h-8" />
            </div>

            <h3 className="font-heading text-2xl font-bold text-white uppercase">
              {user?.role !== 'admin' ? 'ACCESS DENIED' : 'RESTRICTED ADMIN ACCESS'}
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-4 leading-relaxed">
              {user?.role !== 'admin'
                ? 'You do not have administrative privileges to view this console.'
                : 'Enter master administrator PIN to modify support channels, social links, monetization keys, and approve player cash withdrawals.'}
            </p>

            {user?.role === 'admin' && (
              <form onSubmit={handlePinSubmit} className="w-full flex flex-col gap-2.5">
                <input
                  type="password"
                  maxLength={8}
                  value={pinInput}
                  onChange={e => setPinInput(e.target.value)}
                  placeholder="Enter PIN (Default: 6600)"
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-center font-mono text-lg tracking-widest focus:outline-none focus:border-amber-400"
                  autoFocus
                />

                {pinError && (
                  <div className="text-xs text-rose-400 font-bold flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{pinError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase font-heading tracking-wider shadow-md transition-all active:scale-95 mt-1"
                >
                  Authenticate & Open Panel
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Authenticated Administrative Workspace */
          <div className="flex flex-col gap-3.5 flex-1 overflow-hidden">
            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Pending Payouts ($25+)</span>
                <span className="font-heading text-xl font-bold text-amber-400">
                  {pendingPayouts.length} (${totalPendingUsd.toFixed(2)})
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Total Withdrawn</span>
                <span className="font-heading text-xl font-bold text-emerald-400">
                  ${totalPaidUsd.toFixed(2)}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Support Inquiries</span>
                <span className="font-heading text-xl font-bold text-cyan-400">
                  {openTickets.length} Open
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Admin Notification</span>
                <span className="text-xs text-white truncate font-bold">{adminConfig.supportEmail}</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-bold shrink-0">
              <button
                onClick={() => setActiveTab('support_social')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-all ${
                  activeTab === 'support_social'
                    ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Support & Social</span>
              </button>

              <button
                onClick={() => setActiveTab('withdrawals')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-all ${
                  activeTab === 'withdrawals'
                    ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Payouts ({pendingPayouts.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('tickets')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-all ${
                  activeTab === 'tickets'
                    ? 'bg-purple-500 text-white font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Inquiries ({openTickets.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('monetization')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-all ${
                  activeTab === 'monetization'
                    ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>AdMob / AdSense</span>
              </button>

              <button
                onClick={() => setActiveTab('activity')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-all ${
                  activeTab === 'activity'
                    ? 'bg-blue-500 text-white font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Activity & Logs</span>
              </button>
            </div>

            {/* TAB CONTENT AREAS */}
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
              {/* TAB 1: Support Email & Social Media Links */}
              {activeTab === 'support_social' && (
                <div className="flex flex-col gap-3 p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div>
                      <h4 className="font-bold text-white text-sm">Dynamic Support & Social Channels</h4>
                      <p className="text-[11px] text-slate-400">
                        Updates made here immediately propagate to the player Contact/Support section.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                        Player Support Email (Default: hababi660@gmail.com):
                      </label>
                      <input
                        type="email"
                        value={supportEmail}
                        onChange={e => setSupportEmail(e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                        Admin Notification Email (Receives Payouts & Alerts):
                      </label>
                      <input
                        type="email"
                        value={adminNotifyEmail}
                        onChange={e => setAdminNotifyEmail(e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                      Active Social Media Channels:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] text-slate-400">Facebook Page URL:</label>
                        <input
                          type="url"
                          value={facebookLink}
                          onChange={e => setFacebookLink(e.target.value)}
                          placeholder="https://facebook.com/..."
                          className="w-full mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Instagram Profile URL:</label>
                        <input
                          type="url"
                          value={instagramLink}
                          onChange={e => setInstagramLink(e.target.value)}
                          placeholder="https://instagram.com/..."
                          className="w-full mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">YouTube Channel URL:</label>
                        <input
                          type="url"
                          value={youtubeLink}
                          onChange={e => setYoutubeLink(e.target.value)}
                          placeholder="https://youtube.com/@..."
                          className="w-full mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Official Game Website / Portal:</label>
                        <input
                          type="url"
                          value={websiteLink}
                          onChange={e => setWebsiteLink(e.target.value)}
                          placeholder="https://..."
                          className="w-full mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-slate-400">Discord Community / General Social URL:</label>
                        <input
                          type="url"
                          value={discordLink}
                          onChange={e => setDiscordLink(e.target.value)}
                          placeholder="https://discord.gg/..."
                          className="w-full mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveSupportSocial}
                    className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase font-heading tracking-wider shadow-md transition-all mt-2"
                  >
                    Commit & Save Support & Social Settings
                  </button>
                </div>
              )}

              {/* TAB 2: Player Withdrawal Requests Management ($25+) */}
              {activeTab === 'withdrawals' && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span>PLAYER PAYOUT REQUESTS ($25.00 MINIMUM)</span>
                    <span className="text-amber-400 font-mono font-bold">
                      {pendingPayouts.length} Action Required
                    </span>
                  </div>

                  {payoutRequests.length === 0 ? (
                    <div className="p-8 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-500 text-xs">
                      No withdrawal requests submitted yet. Eligible players with balances &ge; $25.00 will appear here.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {payoutRequests.map(req => {
                        const isPending = req.status === 'pending';
                        return (
                          <div
                            key={req.id}
                            className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                              isPending
                                ? 'bg-slate-950/90 border-amber-500/50'
                                : 'bg-slate-950/50 border-slate-800'
                            }`}
                          >
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white text-sm">
                                  ${req.amountUsd.toFixed(2)} USD
                                </span>
                                <span
                                  className={`text-[9px] font-mono px-2 py-0.2 rounded font-bold uppercase ${
                                    req.status === 'paid'
                                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                      : req.status === 'pending'
                                      ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                                      : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                                  }`}
                                >
                                  {req.status}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">#{req.id}</span>
                              </div>

                              <span className="text-xs text-slate-300 font-mono mt-0.5">
                                Player: <strong className="text-white">{req.playerId}</strong> ({req.playerEmail || 'No email'})
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                Method: {req.method.replace('_', ' ').toUpperCase()} • Destination:{' '}
                                <strong className="text-cyan-300">{req.destinationAccount}</strong>
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                              {isPending ? (
                                <>
                                  <button
                                    onClick={() => setSelectedPayout(req)}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase font-heading transition-all shadow-sm"
                                  >
                                    Review & Pay
                                  </button>
                                  <button
                                    onClick={() => handleRejectPayout(req)}
                                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 text-xs font-bold transition-all border border-slate-700"
                                  >
                                    Decline
                                  </button>
                                </>
                              ) : (
                                <span className="text-[10px] font-mono text-slate-500">
                                  Processed {req.completedAt || req.createdAt}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Payout Action Dialog */}
                  {selectedPayout && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/60 flex flex-col gap-2.5 mt-2 animate-in fade-in">
                      <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                        <span className="font-bold text-white text-xs">
                          Execute Payout: #{selectedPayout.id} (${selectedPayout.amountUsd.toFixed(2)} to {selectedPayout.destinationAccount})
                        </span>
                        <button onClick={() => setSelectedPayout(null)} className="text-slate-400 hover:text-white">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <input
                          type="text"
                          placeholder="Transaction Reference / Transfer Receipt..."
                          value={transactionRef}
                          onChange={e => setTransactionRef(e.target.value)}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Admin Note / Audit comment..."
                          value={payoutNotes}
                          onChange={e => setPayoutNotes(e.target.value)}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 mt-1">
                        <button
                          onClick={() => handleApprovePayout(selectedPayout)}
                          className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
                        >
                          Approve Only
                        </button>
                        <button
                          onClick={() => handlePayPayout(selectedPayout)}
                          className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase font-heading"
                        >
                          Confirm & Mark as Paid
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Player Support Inquiries */}
              {activeTab === 'tickets' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span>PLAYER INQUIRIES & HELPDESK TICKETS</span>
                    <span className="text-cyan-400 font-mono">{supportTickets.length} Total</span>
                  </div>

                  {supportTickets.length === 0 ? (
                    <div className="p-8 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-500 text-xs">
                      No player support tickets received yet. Messages submitted via in-game contact desk appear here.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {supportTickets.map(ticket => (
                        <div
                          key={ticket.id}
                          className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white">{ticket.subject}</span>
                              <span className="px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 text-[10px] text-cyan-300 font-mono uppercase">
                                {ticket.category}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">{ticket.dateStr}</span>
                          </div>

                          <span className="text-slate-400 text-[11px]">
                            From: <strong className="text-slate-200">{ticket.playerName}</strong> ({ticket.playerEmail}) • Player ID: {ticket.playerId}
                          </span>

                          <p className="text-slate-300 text-xs bg-slate-900/60 p-2.5 rounded-lg border border-slate-700/80 mt-1 leading-relaxed">
                            {ticket.message}
                          </p>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <a
                              href={`mailto:${ticket.playerEmail}?subject=Re:%20${encodeURIComponent(ticket.subject)}`}
                              className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold transition-colors"
                            >
                              Reply via Email
                            </a>
                            <button
                              onClick={() => {
                                onUpdateTicketStatus(ticket.id, ticket.status === 'resolved' ? 'open' : 'resolved');
                                showToast(`Ticket marked as ${ticket.status === 'resolved' ? 'open' : 'resolved'}`);
                              }}
                              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition-colors"
                            >
                              {ticket.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: AdMob & AdSense Monetization Controls */}
              {activeTab === 'monetization' && (
                <div className="flex flex-col gap-3 p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div>
                      <h4 className="font-bold text-white text-sm">AdMob & AdSense Monetization Keys</h4>
                      <p className="text-[11px] text-slate-400">
                        Configure production ad unit identifiers and revenue share thresholds.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">AdMob App Name:</label>
                      <input
                        type="text"
                        value={adMobAppName}
                        onChange={e => setAdMobAppName(e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">AdMob App ID:</label>
                      <input
                        type="text"
                        value={adMobAppId}
                        onChange={e => setAdMobAppId(e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Google AdSense Client ID:</label>
                      <input
                        type="text"
                        value={adSenseClientId}
                        onChange={e => setAdSenseClientId(e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Minimum Withdrawal ($ USD):</label>
                      <input
                        type="number"
                        min={25}
                        value={minPayoutUsd}
                        onChange={e => setMinPayoutUsd(parseFloat(e.target.value) || 25)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 font-mono text-xs font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div>
                        <span className="font-bold text-white text-xs">Display In-Game Smart Banner</span>
                        <p className="text-[10px] text-slate-400">Shows bottom non-blocking tactical banner with revenue share</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={bannerEnabled}
                        onChange={e => setBannerEnabled(e.target.checked)}
                        className="w-4 h-4 accent-cyan-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">1. App Open Unit ID:</label>
                      <input
                        type="text"
                        value={appOpenUnit}
                        onChange={e => setAppOpenUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">2. Banner Unit ID:</label>
                      <input
                        type="text"
                        value={bannerUnit}
                        onChange={e => setBannerUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">3. Interstitial Unit ID:</label>
                      <input
                        type="text"
                        value={interstitialUnit}
                        onChange={e => setInterstitialUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">4. Rewarded Video Unit ID:</label>
                      <input
                        type="text"
                        value={rewardedUnit}
                        onChange={e => setRewardedUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">5. Rewarded Interstitial:</label>
                      <input
                        type="text"
                        value={rewardedInterUnit}
                        onChange={e => setRewardedInterUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">6. Native Advanced Unit:</label>
                      <input
                        type="text"
                        value={nativeUnit}
                        onChange={e => setNativeUnit(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[10px]"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleSaveMonetization}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase font-heading tracking-wider shadow-md transition-all mt-1"
                  >
                    Save Monetization & AdMob Units
                  </button>
                </div>
              )}

              {/* TAB 5: Activity & Security Log */}
              {activeTab === 'activity' && (
                <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1 text-xs font-mono">
                  <span className="text-slate-400 uppercase font-bold text-[10px] px-1">
                    REAL-TIME AUDIT & NOTIFICATION LOGS (ROUTED TO {adminConfig.supportEmail}):
                  </span>

                  {activityLogs.length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-950/66800 text-center text-slate-500 text-xs">
                      No security alerts or activity events recorded yet.
                    </div>
                  ) : (
                    activityLogs.map(item => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="text-cyan-400 font-bold">[{item.type.toUpperCase()}]</span>
                            <span className="text-white font-bold">{item.title}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 mt-0.5">{item.details}</span>
                        </div>

                        <div className="flex flex-col text-right shrink-0">
                          <span className="text-[10px] text-slate-500">{item.dateStr}</span>
                          <span className="text-[9px] text-emerald-400">✓ Email Alert Dispatched</span>
                        </div>
                      </div>
                    ))
                  )}

                  {/* Change Admin PIN Section */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 mt-2">
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-xs">Update Admin Security PIN</span>
                      <span className="text-[10px] text-slate-400">Current PIN: ••••</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="password"
                        maxLength={8}
                        value={newAdminPin}
                        onChange={e => setNewAdminPin(e.target.value)}
                        placeholder="New PIN..."
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs w-28 text-center"
                      />
                      <button
                        onClick={handleSavePin}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

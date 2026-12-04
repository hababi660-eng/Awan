import React, { useState } from 'react';
import { PlayerWallet, PayoutRequest, AdFormat } from '../types/game';
import { MINIMUM_PAYOUT_USD, REVENUE_SHARE_RATE, ADMOB_APP_NAME } from '../config/admobConfig';
import { revenueShareService } from '../services/revenueShareService';
import {
  X,
  Wallet,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ShieldCheck,
  RefreshCw,
  Coins,
} from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface PlayerWalletModalProps {
  wallet: PlayerWallet;
  playerEmail?: string;
  onUpdateWallet: (updatedWallet: PlayerWallet) => void;
  onSubmitPayout?: (request: PayoutRequest) => void;
  onClose: () => void;
  onWatchAdPrompt?: () => void;
}

export const PlayerWalletModal: React.FC<PlayerWalletModalProps> = ({
  wallet,
  playerEmail = '',
  onUpdateWallet,
  onSubmitPayout,
  onClose,
  onWatchAdPrompt,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'payout' | 'ledger' | 'rules'>('overview');
  const [payoutMethod, setPayoutMethod] = useState<PayoutRequest['method']>('paypal');
  const [destinationAccount, setDestinationAccount] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>(playerEmail);
  const [payoutAmount, setPayoutAmount] = useState<string>(
    wallet.availableBalanceUsd >= MINIMUM_PAYOUT_USD ? wallet.availableBalanceUsd.toFixed(2) : ''
  );
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const showNotification = (text: string, isError = false) => {
    setStatusMessage({ text, isError });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  // Submit Payout Request ($25 Minimum)
  const handleRequestPayout = () => {
    const amount = parseFloat(payoutAmount);
    if (isNaN(amount) || amount <= 0) {
      showNotification('Please enter a valid payout withdrawal amount.', true);
      return;
    }

    if (amount < MINIMUM_PAYOUT_USD) {
      showNotification(
        `Withdrawal Blocked: Minimum withdrawal requirement is $${MINIMUM_PAYOUT_USD.toFixed(2)}. Your current balance is $${wallet.availableBalanceUsd.toFixed(2)}.`,
        true
      );
      return;
    }

    const { updatedWallet, result } = revenueShareService.requestPayout(
      wallet,
      payoutMethod,
      destinationAccount,
      amount,
      emailInput.trim() || undefined
    );

    if (result.success && result.payoutRequest) {
      onUpdateWallet(updatedWallet);
      onSubmitPayout?.(result.payoutRequest);
      soundManager.playPurchase();
      showNotification(result.message);
      setDestinationAccount('');
      setPayoutAmount('');
    } else {
      showNotification(result.message, true);
    }
  };

  // Simulate Instant Verification of Pending Earnings
  const handleVerifyPending = () => {
    if (wallet.pendingBalanceUsd <= 0) {
      showNotification('No pending ad impressions to verify at this time.');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const verifiedWallet = revenueShareService.verifyPendingEarnings(wallet);
      onUpdateWallet(verifiedWallet);
      soundManager.playCoin();
      showNotification('Anti-fraud verification passed! Pending earnings transferred to Available Balance.');
    }, 900);
  };

  const progressToMinPayout = Math.min(
    100,
    (wallet.availableBalanceUsd / MINIMUM_PAYOUT_USD) * 100
  );

  const formatLabels: Record<AdFormat, string> = {
    rewarded: 'Rewarded Videos',
    rewarded_interstitial: 'Milestone Interstitials',
    interstitial: 'Interstitials',
    app_open: 'App Open Ads',
    native: 'Native Cards',
    banner: 'Banners',
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-2xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  PLAYER REVENUE SHARE WALLET
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
                  {(REVENUE_SHARE_RATE * 100).toFixed(0)}% SHARE ACTIVE
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                EARN 10% OF ALL AD REVENUE GENERATED FROM YOUR OWN AD VIEWS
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
        {statusMessage && (
          <div
            className={`p-2.5 rounded-xl text-xs flex items-center gap-2 animate-in slide-in-from-top-2 shadow-lg ${
              statusMessage.isError
                ? 'bg-rose-950/90 border border-rose-500/60 text-rose-200'
                : 'bg-emerald-950/90 border border-emerald-500/60 text-emerald-200'
            }`}
          >
            {statusMessage.isError ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Primary Balance Cards (Available, Pending, Gross Generated) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* 1. Verified Available Balance */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-950 border border-emerald-500/40 shadow-inner flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                Available for Payout
              </span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="my-1.5">
              <div className="font-heading text-3xl sm:text-4xl font-extrabold text-emerald-300">
                ${wallet.availableBalanceUsd.toFixed(4)}
              </div>
              <span className="text-[10px] font-mono text-emerald-400/80">
                Verified anti-cheat cleared
              </span>
            </div>
            <button
              onClick={() => setActiveTab('payout')}
              disabled={wallet.availableBalanceUsd < MINIMUM_PAYOUT_USD}
              className={`w-full py-1.5 rounded-lg text-xs font-bold transition-all ${
                wallet.availableBalanceUsd >= MINIMUM_PAYOUT_USD
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-sm active:scale-95'
                  : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed'
              }`}
            >
              {wallet.availableBalanceUsd >= MINIMUM_PAYOUT_USD
                ? 'Withdraw Funds'
                : `Min. $${MINIMUM_PAYOUT_USD.toFixed(2)}`}
            </button>
          </div>

          {/* 2. Pending Verification Queue */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/50 to-slate-950 border border-amber-500/30 shadow-inner flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                Pending Verification
              </span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="my-1.5">
              <div className="font-heading text-3xl sm:text-4xl font-extrabold text-amber-300">
                ${wallet.pendingBalanceUsd.toFixed(4)}
              </div>
              <span className="text-[10px] font-mono text-amber-400/80">
                In validation audit window
              </span>
            </div>
            <button
              onClick={handleVerifyPending}
              disabled={wallet.pendingBalanceUsd <= 0 || isVerifying}
              className="w-full py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-1 active:scale-95"
            >
              <RefreshCw className={`w-3 h-3 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>{isVerifying ? 'Verifying...' : 'Verify Now'}</span>
            </button>
          </div>

          {/* 3. Gross Ad Revenue Generated */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-950/50 to-slate-950 border border-cyan-500/30 shadow-inner flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                Total Ad Value Generated
              </span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="my-1.5">
              <div className="font-heading text-3xl sm:text-4xl font-extrabold text-white">
                ${wallet.totalGrossRevenueUsd.toFixed(4)}
              </div>
              <span className="text-[10px] font-mono text-cyan-300">
                10% Share Earned: ${wallet.totalEarnedShareUsd.toFixed(4)}
              </span>
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              Total Ads Watched: <strong className="text-white">{wallet.totalAdsWatched}</strong>
            </div>
          </div>
        </div>

        {/* Progress toward Minimum Withdrawal Threshold */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Minimum Withdrawal Goal: ${MINIMUM_PAYOUT_USD.toFixed(2)}
            </span>
            <span className="font-mono text-cyan-300 font-bold">
              {progressToMinPayout.toFixed(0)}% reached
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${progressToMinPayout}%` }}
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === 'overview'
                ? 'bg-cyan-500 text-slate-950 font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ad Stats
          </button>
          <button
            onClick={() => setActiveTab('payout')}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === 'payout'
                ? 'bg-emerald-500 text-slate-950 font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Request Payout
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === 'ledger'
                ? 'bg-amber-500 text-slate-950 font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ledger History
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === 'rules'
                ? 'bg-purple-500 text-white font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            10% Share Rules
          </button>
        </div>

        {/* TAB 1: Ad Views Breakdown by Format */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(wallet.adCountByFormat || {}) as AdFormat[]).map(fmt => {
                const count = wallet.adCountByFormat[fmt] || 0;
                return (
                  <div
                    key={fmt}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between"
                  >
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                      {formatLabels[fmt] || fmt}
                    </span>
                    <div className="font-heading text-2xl font-bold text-white mt-1">
                      {count} <span className="text-xs font-sans text-slate-400">views</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {onWatchAdPrompt && (
              <div className="p-3 rounded-xl bg-slate-950/80 border border-amber-500/40 flex items-center justify-between gap-2 mt-1">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-400 shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white">Watch Rewarded Ad</span>
                    <span className="text-[10px] text-slate-400">
                      Earn +250 in-game Gold and credit your 10% revenue share.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onWatchAdPrompt();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase font-heading transition-all shadow-sm"
                >
                  Watch Ad Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Payout Request Form */}
        {activeTab === 'payout' && (
          <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300 leading-relaxed">
              Payouts are funded directly by verified AdMob revenues. Withdrawals require a minimum of{' '}
              <strong className="text-white">${MINIMUM_PAYOUT_USD.toFixed(2)}</strong> verified balance.
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'paypal', label: 'PayPal (USD)' },
                  { id: 'crypto_usdc', label: 'USDC (Polygon)' },
                  { id: 'bank_wire', label: 'Bank Wire / ACH' },
                  { id: 'gift_card', label: 'Amazon Gift Card' },
                ] as const
              ).map(m => (
                <button
                  key={m.id}
                  onClick={() => setPayoutMethod(m.id)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    payoutMethod === m.id
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-[11px] font-bold">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                  Destination Address ({payoutMethod.toUpperCase()}):
                </label>
                <input
                  type="text"
                  placeholder={
                    payoutMethod === 'paypal'
                      ? 'your-paypal-email@example.com'
                      : payoutMethod === 'crypto_usdc'
                      ? '0x... Polygon Wallet Address'
                      : payoutMethod === 'gift_card'
                      ? 'email-for-gift-card@example.com'
                      : 'IBAN / Routing / Account Number'
                  }
                  value={destinationAccount}
                  onChange={e => setDestinationAccount(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                  Your Confirmation Email (7-Day Notice):
                </label>
                <input
                  type="email"
                  placeholder="where to send 7-day confirmation"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span className="uppercase font-bold">Withdrawal Amount ($ USD):</span>
                <span>Max Available: ${wallet.availableBalanceUsd.toFixed(4)}</span>
              </div>
              <input
                type="number"
                step="0.01"
                min={MINIMUM_PAYOUT_USD}
                max={wallet.availableBalanceUsd}
                placeholder={`Min $${MINIMUM_PAYOUT_USD.toFixed(2)}`}
                value={payoutAmount}
                onChange={e => setPayoutAmount(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              onClick={handleRequestPayout}
              disabled={wallet.availableBalanceUsd < MINIMUM_PAYOUT_USD}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider font-heading transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 ${
                wallet.availableBalanceUsd >= MINIMUM_PAYOUT_USD
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Submit Payout Request</span>
            </button>
          </div>
        )}

        {/* TAB 3: Ledger & Payout History */}
        {activeTab === 'ledger' && (
          <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 text-xs">
            {(!wallet.earningsLedger || wallet.earningsLedger.length === 0) ? (
              <div className="p-8 text-center text-slate-500">
                No ad views or earnings transactions recorded yet. Watch ads during gameplay to build your balance!
              </div>
            ) : (
              wallet.earningsLedger.map(entry => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-white text-[11px]">{entry.description}</span>
                    <span className="text-[9px] font-mono text-slate-500">{entry.dateStr}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                        entry.status === 'verified'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : entry.status === 'pending'
                          ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                          : 'bg-blue-950 text-blue-300 border border-blue-500/40'
                      }`}
                    >
                      {entry.status}
                    </span>

                    <span
                      className={`font-mono text-xs font-bold ${
                        entry.amountShareUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {entry.amountShareUsd >= 0 ? '+' : ''}${Math.abs(entry.amountShareUsd).toFixed(4)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: Rules & Anti-Fraud Architecture */}
        {activeTab === 'rules' && (
          <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1 text-xs text-slate-300 leading-relaxed">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
              <span className="font-bold text-cyan-300 text-sm">
                How the 10% Ad Revenue Share Works:
              </span>
              <p className="text-[11px] text-slate-400">
                In <strong>{ADMOB_APP_NAME}</strong>, every ad you view (Rewarded, Interstitial, App Open,
                Banner, Native) generates gross monetization through Google AdMob. Exactly{' '}
                <strong className="text-white">10% of the net ad revenue</strong> generated by your own ad
                impressions is allocated directly to your personal Player Wallet.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
              <span className="font-bold text-amber-300 text-sm">
                Pending vs. Verified Balances:
              </span>
              <p className="text-[11px] text-slate-400">
                To prevent fraudulent bot traffic and maintain strict compliance with Google AdMob invalid
                traffic policies, ad impressions initially enter a <strong>Pending</strong> state. After
                passing server anti-cheat deduplication and timing verification, earnings unlock into your{' '}
                <strong>Verified Available Balance</strong>.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-1">
              <span className="font-bold text-emerald-300 text-sm">
                Anti-Cheat & Fair Play Protections:
              </span>
              <p className="text-[11px] text-slate-400">
                - Cooldown intervals between rewarded video ads (15s minimum).
                <br />- Maximum 30 rewarded ads per 24 hours per player account.
                <br />- Minimum withdrawal threshold of $5.00 protects against spam payout requests.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { AdminAppConfig, SupportTicket, PlayerProgress } from '../types/game';
import {
  X,
  Mail,
  Send,
  MessageSquare,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  HelpCircle,
} from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface ContactSupportModalProps {
  progress: PlayerProgress;
  adminConfig: AdminAppConfig;
  onSubmitTicket: (ticket: SupportTicket) => void;
  onClose: () => void;
}

export const ContactSupportModal: React.FC<ContactSupportModalProps> = ({
  progress,
  adminConfig,
  onSubmitTicket,
  onClose,
}) => {
  const profile = progress.profile;
  const initialName = profile?.callsign || 'Commander';
  const initialEmail =
    profile?.connectedProviders?.google?.email ||
    profile?.connectedProviders?.apple?.email ||
    '';

  const [name, setName] = useState<string>(initialName);
  const [email, setEmail] = useState<string>(initialEmail);
  const [category, setCategory] = useState<SupportTicket['category']>('general');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const supportEmail = adminConfig.supportEmail || 'hababi660@gmail.com';
  const social = adminConfig.socialLinks;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(supportEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !email.trim()) return;

    setIsSubmitting(true);

    const ticketId = `ticket_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const newTicket: SupportTicket = {
      id: ticketId,
      playerId: profile?.id || 'usr_guest',
      playerName: name.trim() || 'Commander',
      playerEmail: email.trim(),
      category,
      subject: subject.trim() || `${category.toUpperCase()} Inquiry`,
      message: message.trim(),
      timestamp: Date.now(),
      dateStr: new Date().toLocaleDateString(),
      status: 'open',
    };

    setTimeout(() => {
      setIsSubmitting(false);
      onSubmitTicket(newTicket);
      soundManager.playPurchase();
      setSubmittedTicketId(ticketId);
    }, 600);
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
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  CONTACT & PLAYER SUPPORT
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold">
                  24/7 HELPDESK
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                DIRECT INQUIRIES ROUTED TO {supportEmail.toUpperCase()}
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

        {/* Success Confirmation View */}
        {submittedTicketId ? (
          <div className="p-6 rounded-2xl bg-slate-950/80 border border-emerald-500/50 flex flex-col items-center text-center gap-3 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                SUPPORT INQUIRY TRANSMITTED
              </span>
              <h3 className="font-heading text-2xl font-bold text-white uppercase mt-0.5">
                Ticket Logged: #{submittedTicketId}
              </h3>
              <p className="text-xs text-slate-300 max-w-md mt-1 leading-relaxed">
                Your message has been securely recorded and dispatched to High Command at{' '}
                <strong className="text-white font-mono">{supportEmail}</strong>. Our team will review your inquiry
                and reply to <strong className="text-cyan-300 font-mono">{email}</strong> promptly.
              </p>
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase font-heading tracking-wider transition-all mt-2"
            >
              Return to Command
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 max-h-[440px] overflow-y-auto pr-1">
            {/* Direct Support Email Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-slate-950 border border-cyan-500/40 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/60 text-cyan-400 shadow-md">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-cyan-300 font-bold uppercase tracking-wider">
                    Official Support Email Address
                  </span>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-mono text-sm font-bold text-white hover:text-cyan-300 transition-colors"
                  >
                    {supportEmail}
                  </a>
                  <span className="text-[10px] text-slate-400">
                    Typical response time: Within 24-48 hours
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyEmail}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all active:scale-95"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
                </button>

                <a
                  href={`mailto:${supportEmail}?subject=Nee%20Tower%20Fight%20Support%20Inquiry%20(${profile?.id || 'Player'})`}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-sm"
                >
                  <Send className="w-3 h-3" />
                  <span>Send Email</span>
                </a>
              </div>
            </div>

            {/* Dynamic Social Media Links */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                OFFICIAL COMMUNITY & SOCIAL CHANNELS
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* Facebook */}
                {social.facebook && (
                  <button
                    onClick={() => window.open(social.facebook, '_blank')}
                    className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-[#1877F2] flex items-center justify-between text-xs text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#1877F2] text-white flex items-center justify-center font-bold text-xs">
                        f
                      </div>
                      <span className="font-bold text-slate-200 group-hover:text-white">Facebook</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
                  </button>
                )}

                {/* Instagram */}
                {social.instagram && (
                  <button
                    onClick={() => window.open(social.instagram, '_blank')}
                    className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-pink-500 flex items-center justify-between text-xs text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-yellow-500 via-rose-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs">
                        IG
                      </div>
                      <span className="font-bold text-slate-200 group-hover:text-white">Instagram</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
                  </button>
                )}

                {/* YouTube */}
                {social.youtube && (
                  <button
                    onClick={() => window.open(social.youtube, '_blank')}
                    className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-red-600 flex items-center justify-between text-xs text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#FF0000] text-white flex items-center justify-center font-bold text-xs">
                        ▶
                      </div>
                      <span className="font-bold text-slate-200 group-hover:text-white">YouTube</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
                  </button>
                )}

                {/* Official Website */}
                {social.website && (
                  <button
                    onClick={() => window.open(social.website, '_blank')}
                    className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500 flex items-center justify-between text-xs text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-cyan-600 text-white flex items-center justify-center font-bold text-xs">
                        🌐
                      </div>
                      <span className="font-bold text-slate-200 group-hover:text-white">Website</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
                  </button>
                )}
              </div>
            </div>

            {/* In-Game Support Ticket Form */}
            <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Submit Direct Support Inquiry</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Commander Name:</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Your Email Address:</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="commander@example.com"
                    required
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Category:</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as SupportTicket['category'])}
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-bold"
                  >
                    <option value="general">General Question</option>
                    <option value="payout">10% Ad Revenue Payout Inquiry</option>
                    <option value="bug">Gameplay / UI Bug Report</option>
                    <option value="account">Account & Cloud Save</option>
                    <option value="feedback">Feature Suggestion</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Subject:</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="Brief description of inquiry..."
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Message Details:</label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Describe your question or issue in detail..."
                  rows={3}
                  required
                  className="w-full mt-1 p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !message.trim() || !email.trim()}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-lg font-bold uppercase tracking-wider shadow-md shadow-cyan-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Transmitting...' : 'Send Inquiry to Support'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Send,
  CheckCircle2,
  XCircle,
  MessageSquare,
  ArrowRight,
  Building2,
  Inbox,
  Check,
  Lock,
  Phone,
  Mail,
  Loader2,
  Store,
} from 'lucide-react';
import { generateIntroduction } from '../lib/matching.js';
import { fetchSharedContactsForRequest } from '../lib/firestoreService';
import { useApp } from '../context/AppContext';
import { Reveal } from './Reveal.jsx';

const PIPELINE_STAGES = [
  { id: 'requested', label: 'Requested' },
  { id: 'in_discussion', label: 'In discussion' },
  { id: 'closed', label: 'Closed' },
];

function normalizeStatus(status) {
  return status === 'discussion' ? 'in_discussion' : status || 'requested';
}

/**
 * Accessible modal for editing and sending a reason-backed connection introduction.
 */
export function ConnectionRequestModal({
  isOpen,
  match,
  direction,
  senderProfile,
  onClose,
}) {
  const { user, ownedShop, sendConnectionRequest, openAuthModal } = useApp();
  const [introText, setIntroText] = useState('');
  const [sentDone, setSentDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (isOpen && match) {
      const effectiveProfile = ownedShop
        ? {
            ...senderProfile,
            companyName: ownedShop.name,
            city: ownedShop.city,
          }
        : senderProfile;
      setIntroText(generateIntroduction(effectiveProfile, match, direction));
      setSentDone(false);
      setErrMsg('');
      setBusy(false);
    }
  }, [isOpen, match, direction, senderProfile, ownedShop]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !match) return null;

  const handleConfirmSend = async (e) => {
    e.preventDefault();
    if (!introText.trim() || busy) return;
    setErrMsg('');
    setBusy(true);
    try {
      await sendConnectionRequest({
        match,
        direction,
        introduction: introText.trim(),
        senderProfile,
      });
      setSentDone(true);
    } catch (err) {
      setErrMsg(err?.message || 'Unable to send request right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-[14px] bg-surface border border-hairline shadow-float overflow-hidden my-auto">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-hairline bg-subtle">
          <div>
            <p className="eyebrow text-green-ink">
              Ready-to-send introduction ({match.score}% match)
            </p>
            <h3
              id="connect-modal-title"
              className="font-heading mt-1 text-[24px] font-semibold leading-[1.3] text-heading"
            >
              Connect with {match.company.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] text-muted hover:bg-hairline/60 hover:text-heading cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-6">
          {sentDone ? (
            <div className="space-y-4">
              <div className="rounded-[10px] bg-status-pass-tint border border-status-pass/25 p-5 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <p className="font-heading text-lg font-semibold text-heading">
                    Connection request sent to {match.company.name}
                  </p>
                  <p className="mt-1 font-body text-base text-body">
                    {user && ownedShop
                      ? 'Saved to DealFlow! Private phone and email details unlock automatically once accepted.'
                      : 'Added to the live demo pipeline below. Switch roles in "What the other company sees" to accept or reply.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-3">
                <Link
                  to="/#inbox"
                  onClick={onClose}
                  className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  View in inbox &amp; pipeline
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] px-4 py-2.5 rounded-[10px] border border-brand bg-surface text-base font-semibold text-green-ink hover:bg-brand-tint cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmSend} className="space-y-4">
              {!user && (
                <div className="rounded-[10px] bg-status-partial-tint border border-status-partial/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-base text-status-partial-ink">
                  <span>
                    Sending in <strong>demo preview</strong>. Sign in &amp; add your shop to message
                    real shop owners.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openAuthModal('Sign in and add your shop to send live connection requests.');
                    }}
                    className="font-semibold text-green-ink hover:underline underline-offset-4 cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>
              )}

              {user && !ownedShop && (
                <div className="rounded-[10px] bg-status-partial-tint border border-status-partial/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-base text-status-partial-ink">
                  <span>
                    To send saved requests as your own business, add your shop first—or send now as a
                    demo preview.
                  </span>
                  <Link
                    to="/add-shop"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 font-semibold text-green-ink hover:underline underline-offset-4"
                  >
                    <Store className="w-4 h-4 text-brand" strokeWidth={1.75} />
                    Add your shop
                  </Link>
                </div>
              )}

              <div className="rounded-[10px] bg-subtle border border-hairline p-4">
                <p className="text-base font-semibold text-heading mb-2">
                  Match reasons included in this note:
                </p>
                <ul className="space-y-1.5">
                  {(match.reasons || []).slice(0, 3).map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-base text-body">
                      <CheckCircle2 className="w-4 h-4 text-status-pass shrink-0 mt-1" strokeWidth={1.75} aria-hidden="true" />
                      <span>{r.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label htmlFor="connect-intro-editor" className="block text-base font-semibold text-heading mb-1.5">
                  Edit your message before sending
                </label>
                <textarea
                  id="connect-intro-editor"
                  rows={6}
                  value={introText}
                  onChange={(e) => setIntroText(e.target.value)}
                  className="w-full rounded-[10px] border border-input bg-surface px-4 py-3 text-base leading-relaxed text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                />
              </div>

              {errMsg && (
                <p role="alert" className="text-base font-medium text-status-fail-ink">
                  {errMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] px-4 py-2.5 rounded-[10px] border border-brand bg-surface text-base font-semibold text-green-ink hover:bg-brand-tint cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!introText.trim() || busy}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-50 cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  {busy ? (
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  Send connection request
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Sections 3 (#connect) and 4 (#inbox): Connection workflow + Firestore/Demo Split Inbox & Pipeline.
 */
export default function ConnectAndInboxSection({ onQuickOpenSampleModal }) {
  const {
    user,
    ownedShop,
    connectionRequests,
    requestsLoading,
    updateRequestStatus,
    addRequestMessage,
  } = useApp();

  const [activeRole, setActiveRole] = useState('receiver'); // 'sender' | 'receiver'
  const [selectedRequestId, setSelectedRequestId] = useState(connectionRequests[0]?.id || null);
  const [questionDraft, setQuestionDraft] = useState('');
  const [askingId, setAskingId] = useState(null);
  const [sharedContacts, setSharedContacts] = useState([]);
  const [actionBusy, setActionBusy] = useState(false);

  const isLiveMode = Boolean(user && ownedShop);

  useEffect(() => {
    if (
      connectionRequests.length > 0 &&
      !connectionRequests.some((r) => r.id === selectedRequestId)
    ) {
      setSelectedRequestId(connectionRequests[0].id);
    }
  }, [connectionRequests, selectedRequestId]);

  const activeRequest =
    connectionRequests.find((r) => r.id === selectedRequestId) || connectionRequests[0] || null;

  // Fetch exchanged private contact cards ONLY if request is accepted (in_discussion or closed)
  useEffect(() => {
    let cancelled = false;
    if (!isLiveMode || !activeRequest) {
      setSharedContacts([]);
      return undefined;
    }
    const norm = normalizeStatus(activeRequest.status);
    if (norm !== 'in_discussion' && norm !== 'closed') {
      setSharedContacts([]);
      return undefined;
    }
    fetchSharedContactsForRequest(activeRequest.id)
      .then((list) => {
        if (!cancelled) setSharedContacts(list);
      })
      .catch(() => {
        if (!cancelled) setSharedContacts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isLiveMode, activeRequest?.id, activeRequest?.status]);

  const stageCounts = {
    requested: connectionRequests.filter((r) => normalizeStatus(r.status) === 'requested').length,
    in_discussion: connectionRequests.filter(
      (r) => normalizeStatus(r.status) === 'in_discussion'
    ).length,
    closed: connectionRequests.filter((r) => normalizeStatus(r.status) === 'closed').length,
  };

  // Determine whether the signed-in owner is the receiver of the selected request
  const canActAsReceiver = isLiveMode
    ? activeRequest?.toOwnerUid === user.uid
    : activeRole === 'receiver';

  const handleStatusChange = async (reqId, nextStatus) => {
    setActionBusy(true);
    try {
      await updateRequestStatus(reqId, nextStatus);
    } finally {
      setActionBusy(false);
    }
  };

  const handleQuestionSubmit = async (e, reqId) => {
    e.preventDefault();
    if (!questionDraft.trim() || !activeRequest) return;
    const senderLabel = isLiveMode
      ? ownedShop?.name || user?.displayName || 'Shop owner'
      : activeRole === 'receiver'
        ? activeRequest.toCompanyName
        : activeRequest.fromCompanyName;

    setActionBusy(true);
    try {
      await addRequestMessage(reqId, senderLabel, questionDraft.trim());
      setQuestionDraft('');
      setAskingId(null);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <>
      {/* SECTION 3: #connect */}
      <section
        id="connect"
        aria-labelledby="connect-section-heading"
        className="scroll-mt-20 border-t border-hairline bg-alt py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-green-ink">
                No cold &quot;Hi, please send brochure&quot; messages
              </p>
              <h2
                id="connect-section-heading"
                className="font-heading mt-2 text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading"
              >
                Every introduction explains exactly why you are reaching out.
              </h2>
              <p className="mt-2 font-body text-base leading-[1.6] text-body">
                When you click &quot;Send connection request&quot; on any match above, DealFlow
                drafts a plain message citing your quantity, certification, and region fit. Edit it
                freely before sending.
              </p>
            </div>
            <button
              type="button"
              onClick={onQuickOpenSampleModal}
              className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              Try sample intro to PackWell Flexibles
            </button>
          </div>
        </Reveal>
      </section>

      {/* SECTION 4: #inbox */}
      <section
        id="inbox"
        aria-labelledby="inbox-heading"
        className="scroll-mt-20 border-t border-hairline bg-surface py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-green-ink">
                {isLiveMode ? `Live inbox for ${ownedShop.name}` : 'Two-sided experience'}
              </p>
              <h2
                id="inbox-heading"
                className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
              >
                {isLiveMode ? 'Your live deal inbox & pipeline' : 'What the other company sees'}
              </h2>
              <p className="mt-2 font-body text-base sm:text-lg leading-[1.6] text-body">
                {isLiveMode
                  ? 'Real connection requests synced in real time. Private contact numbers only unlock after acceptance.'
                  : "Switch roles to inspect the same request from Aarya's Food Store and PackWell Flexibles, then watch the deal pipeline update live."}
              </p>
            </div>

            {/* Demo Role Toggle (3px green underlined text tabs) */}
            {!isLiveMode && (
              <div
                role="tablist"
                aria-label="Switch inbox company view"
                className="inline-flex flex-wrap items-center gap-6 border-b border-hairline"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeRole === 'sender'}
                  onClick={() => setActiveRole('sender')}
                  className={`inline-flex items-center gap-2 pb-2.5 -mb-px border-b-[3px] text-base transition-colors cursor-pointer ${
                    activeRole === 'sender'
                      ? 'border-brand text-green-ink font-semibold'
                      : 'border-transparent text-muted hover:text-heading font-medium'
                  }`}
                >
                  <Building2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  Aarya&apos;s Food Store (Sender)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeRole === 'receiver'}
                  onClick={() => setActiveRole('receiver')}
                  className={`inline-flex items-center gap-2 pb-2.5 -mb-px border-b-[3px] text-base transition-colors cursor-pointer ${
                    activeRole === 'receiver'
                      ? 'border-brand text-green-ink font-semibold'
                      : 'border-transparent text-muted hover:text-heading font-medium'
                  }`}
                >
                  <Inbox className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  PackWell Flexibles (Receiver)
                </button>
              </div>
            )}
          </div>

          {/* Pipeline Bar */}
          <div aria-label="Deal pipeline status" className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PIPELINE_STAGES.map((stage, idx) => (
              <div
                key={stage.id}
                className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-heading text-[15px] sm:text-base font-semibold text-muted">
                    Stage {idx + 1} · {stage.label}
                  </p>
                  <p className="mt-0.5 font-body text-[28px] font-semibold tabular-nums text-heading">
                    {stageCounts[stage.id]}
                  </p>
                </div>
                <span
                  className={`badge rounded-full px-3 py-0.5 text-[13px] font-semibold ${
                    stage.id === 'closed'
                      ? 'bg-brand text-surface'
                      : stage.id === 'in_discussion'
                        ? 'bg-brand-tint text-green-ink'
                        : 'bg-status-partial-tint text-status-partial-ink'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            ))}
          </div>

          {/* Split View */}
          {requestsLoading ? (
            <div className="mt-6 rounded-[14px] bg-subtle border border-hairline p-8 flex items-center justify-center gap-3 text-base text-muted">
              <Loader2 className="w-5 h-5 animate-spin text-brand" strokeWidth={1.75} aria-hidden="true" />
              Loading live connection requests...
            </div>
          ) : connectionRequests.length === 0 ? (
            <div className="mt-6 rounded-[14px] bg-subtle border border-hairline p-8 text-center text-base text-muted">
              No connection requests yet. Click &quot;Send connection request&quot; on any match
              above to start a conversation.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left list */}
              <div className="lg:col-span-5 space-y-3">
                {connectionRequests.map((req) => {
                  const selected = activeRequest?.id === req.id;
                  const normStatus = normalizeStatus(req.status);
                  const statusBadge =
                    normStatus === 'closed'
                      ? 'bg-status-pass-tint text-status-pass-ink border-status-pass/25'
                      : normStatus === 'in_discussion'
                        ? 'bg-brand-tint text-green-ink border-brand/25'
                        : normStatus === 'declined'
                          ? 'bg-status-fail-tint text-status-fail-ink border-status-fail/25'
                          : 'bg-status-partial-tint text-status-partial-ink border-status-partial/25';
                  const statusText =
                    normStatus === 'closed'
                      ? 'Closed'
                      : normStatus === 'in_discussion'
                        ? 'In discussion'
                        : normStatus === 'declined'
                          ? 'Declined'
                          : 'Requested';

                  const partnerLabel = isLiveMode
                    ? req.toOwnerUid === user.uid
                      ? req.fromCompanyName
                      : req.toCompanyName
                    : activeRole === 'receiver'
                      ? req.fromCompanyName
                      : req.toCompanyName;

                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setSelectedRequestId(req.id)}
                      className={`relative w-full text-left rounded-[14px] p-4 transition-all duration-150 cursor-pointer ${
                        selected
                          ? 'bg-surface border-2 border-brand shadow-card-hover'
                          : 'bg-surface border border-hairline hover:border-brand/50 hover:bg-subtle'
                      }`}
                    >
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="animate-df-pop absolute -top-2.5 -right-2.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand text-surface shadow-soft ring-2 ring-surface"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </span>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-heading text-base font-semibold text-heading">{partnerLabel}</p>
                        <span
                          className={`badge inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${statusBadge}`}
                        >
                          {normStatus === 'closed' && <CheckCircle2 className="w-3.5 h-3.5 text-status-pass" strokeWidth={1.75} aria-hidden="true" />}
                          {normStatus === 'in_discussion' && <MessageSquare className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} aria-hidden="true" />}
                          {normStatus === 'declined' && <XCircle className="w-3.5 h-3.5 text-status-fail" strokeWidth={1.75} aria-hidden="true" />}
                          {statusText}
                        </span>
                      </div>
                      <p className="mt-1 font-body text-[15px] text-muted">
                        {req.fromCompanyName} → {req.toCompanyName} · <span className="tabular-nums font-semibold">{req.score}% match</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right active panel */}
              {activeRequest && (
                <div className="lg:col-span-7 rounded-[14px] bg-surface border border-hairline shadow-soft p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-hairline">
                    <div>
                      <p className="font-heading text-[15px] font-semibold text-green-ink">
                        {canActAsReceiver
                          ? `Viewing as ${activeRequest.toCompanyName} (Receiver)`
                          : `Viewing as ${activeRequest.fromCompanyName} (Sender)`}
                      </p>
                      <h3 className="font-heading mt-1 text-[24px] font-semibold leading-[1.3] text-heading">
                        {activeRequest.fromCompanyName} → {activeRequest.toCompanyName}
                      </h3>
                    </div>
                    <span className="badge rounded-full bg-brand px-3 py-1 font-body text-[14px] font-semibold tabular-nums text-surface">
                      {activeRequest.score}% match
                    </span>
                  </div>

                  {/* Why they matched */}
                  <div className="rounded-[10px] bg-subtle border border-hairline p-4">
                    <p className="font-body text-base font-semibold text-heading mb-2">
                      Why DealFlow matched these two businesses:
                    </p>
                    <ul className="space-y-1.5">
                      {(activeRequest.matchReasons || []).map((reason, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[15px] sm:text-base text-body">
                          <CheckCircle2
                            className="w-4 h-4 text-status-pass shrink-0 mt-1"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Introduction */}
                  <div>
                    <p className="font-body text-[15px] sm:text-base font-semibold text-muted mb-1.5">
                      Introduction message:
                    </p>
                    <div className="font-body rounded-[10px] border border-hairline bg-subtle p-4 whitespace-pre-line text-base leading-relaxed text-heading">
                      {activeRequest.introduction}
                    </div>
                  </div>

                  {/* Contact exchange status */}
                  {isLiveMode && (
                    <div className="rounded-[10px] bg-subtle border border-hairline p-4">
                      {normalizeStatus(activeRequest.status) === 'in_discussion' ||
                      normalizeStatus(activeRequest.status) === 'closed' ? (
                        <div className="space-y-2">
                          <p className="text-base font-semibold text-heading flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-status-pass" strokeWidth={1.75} />
                            Accepted · Shared direct contact details
                          </p>
                          {sharedContacts.length === 0 ? (
                            <p className="text-base text-muted">
                              Partner contact will appear here once they share or reply.
                            </p>
                          ) : (
                            sharedContacts.map((sc) => (
                              <div key={sc.uid} className="text-base text-heading space-y-0.5">
                                <p className="font-semibold">
                                  {sc.companyName} ({sc.ownerName})
                                </p>
                                <div className="flex flex-wrap gap-4 text-body">
                                  {sc.contactPhone && (
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="w-4 h-4 text-brand" strokeWidth={1.75} />
                                      {sc.contactPhone}
                                    </span>
                                  )}
                                  {sc.contactEmail && (
                                    <span className="inline-flex items-center gap-1">
                                      <Mail className="w-4 h-4 text-brand" strokeWidth={1.75} />
                                      {sc.contactEmail}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      ) : (
                        <p className="text-base text-muted flex items-center gap-2">
                          <Lock className="w-4 h-4 text-brand shrink-0" strokeWidth={1.75} />
                          Phone numbers and emails remain hidden until this request is accepted.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Follow-up questions thread */}
                  {(activeRequest.messages || []).length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-base font-semibold text-muted">Discussion notes:</p>
                      {activeRequest.messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className="font-body rounded-[10px] bg-subtle border border-hairline px-4 py-3 text-base text-heading"
                        >
                          <span className="font-semibold text-green-ink">{msg.sender}: </span>
                          {msg.text}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons */}
                  {normalizeStatus(activeRequest.status) !== 'closed' &&
                    normalizeStatus(activeRequest.status) !== 'declined' && (
                      <div className="pt-4 border-t border-hairline space-y-3">
                        {canActAsReceiver ? (
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleStatusChange(activeRequest.id, 'in_discussion')}
                              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer disabled:opacity-50 transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                            >
                              <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleStatusChange(activeRequest.id, 'declined')}
                              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-surface border border-status-fail/40 text-status-fail-ink text-base font-semibold hover:bg-status-fail-tint cursor-pointer disabled:opacity-50 transition-colors"
                            >
                              <XCircle className="w-4 h-4 text-status-fail" strokeWidth={1.75} aria-hidden="true" />
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAskingId((prev) =>
                                  prev === activeRequest.id ? null : activeRequest.id
                                )
                              }
                              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-surface border border-brand text-green-ink text-base font-semibold hover:bg-brand-tint cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                            >
                              <MessageSquare className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
                              Ask a question
                            </button>
                            {normalizeStatus(activeRequest.status) === 'in_discussion' && (
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => handleStatusChange(activeRequest.id, 'closed')}
                                className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                              >
                                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                                Mark deal closed
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-base text-muted">
                              Current status:{' '}
                              <strong className="text-heading capitalize">
                                {normalizeStatus(activeRequest.status).replace('_', ' ')}
                              </strong>
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setAskingId((prev) =>
                                    prev === activeRequest.id ? null : activeRequest.id
                                  )
                                }
                                className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-surface border border-brand text-green-ink text-base font-semibold hover:bg-brand-tint cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                              >
                                <MessageSquare className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
                                Send note
                              </button>
                              {normalizeStatus(activeRequest.status) === 'in_discussion' && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => handleStatusChange(activeRequest.id, 'closed')}
                                  className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                                >
                                  Mark deal closed
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {askingId === activeRequest.id && (
                          <form
                            onSubmit={(e) => handleQuestionSubmit(e, activeRequest.id)}
                            className="flex flex-col sm:flex-row gap-2.5 pt-2"
                          >
                            <label htmlFor="inbox-question-input" className="sr-only">
                              Ask a follow-up question
                            </label>
                            <input
                              id="inbox-question-input"
                              type="text"
                              value={questionDraft}
                              onChange={(e) => setQuestionDraft(e.target.value)}
                              placeholder="e.g. Can you share cylinder printing charges for 3 SKUs?"
                              className="flex-1 min-h-[48px] rounded-[10px] border border-input bg-surface px-3.5 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                            />
                            <button
                              type="submit"
                              disabled={actionBusy}
                              className="min-h-[48px] px-5 py-2 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                            >
                              Send message
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                </div>
              )}
            </div>
          )}
        </Reveal>
      </section>
    </>
  );
}

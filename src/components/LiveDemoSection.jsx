import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  ChevronDown,
  Send,
  RotateCcw,
  SlidersHorizontal,
  ArrowLeftRight,
  Clock,
  ShieldCheck,
  Loader2,
  Ban,
  Pencil,
  Check,
  X,
  Flag,
  Store,
  Plus,
} from 'lucide-react';
import {
  ARYAS_DEMO_TEXT,
  INDUSTRIES,
  REGIONS,
  CERTIFICATIONS,
  BUDGET_RANGES,
} from '../data/companies.js';
import {
  SCORE_WEIGHTS,
  parseBriefToProfile,
  matchCompaniesForNeed,
  matchCompaniesForOffer,
} from '../lib/matching.js';
import { useApp } from '../context/AppContext';
import { Reveal, useCountUp } from './Reveal.jsx';

function ScoreRing({ score }) {
  const [ringAnimated, setRingAnimated] = useState(false);
  const animatedScore = useCountUp(score, 850);
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (score / 100) * circumference;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRingAnimated(true);
      return undefined;
    }

    setRingAnimated(false);
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setRingAnimated(true));
    });
    return () => window.cancelAnimationFrame(id);
  }, [score]);

  return (
    <div
      className="relative flex items-center justify-center w-16 h-16 shrink-0"
      aria-label={`Match score ${score} out of 100`}
    >
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r={radius} fill="none" stroke="var(--primary-tint)" strokeWidth="5" />
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={ringAnimated ? targetOffset : circumference}
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-[850ms] motion-safe:ease-out"
        />
      </svg>
      <span className="font-heading absolute text-base font-bold tabular-nums text-heading">{animatedScore}%</span>
    </div>
  );
}

function MatchCardSkeleton() {
  return (
    <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 space-y-4">
      <div className="flex justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <div className="df-skeleton-bar h-6 w-2/3" />
          <div className="df-skeleton-bar h-4 w-1/2" />
        </div>
        <div className="df-skeleton-bar w-16 h-16 !rounded-full shrink-0" />
      </div>
      <div className="df-skeleton-bar h-20 w-full" />
      <div className="df-skeleton-bar h-11 w-48" />
    </div>
  );
}

function EditableProfileChip({ label, value, type = 'text', onSave, delayMs = 0 }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = () => {
    onSave(draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-[10px] border border-brand bg-surface px-3 py-1.5 ring-3 ring-brand/15">
        <span className="font-body text-[15px] font-semibold text-muted">{label}:</span>
        <input
          type={type}
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
          }}
          className="font-body w-36 sm:w-52 text-base text-heading bg-transparent focus:outline-none"
          aria-label={`Edit ${label}`}
        />
        <button
          type="button"
          onClick={commit}
          aria-label={`Save ${label}`}
          className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-brand text-surface hover:bg-brand-hover cursor-pointer"
        >
          <Check className="w-4 h-4" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(value);
            setEditing(false);
          }}
          aria-label={`Cancel editing ${label}`}
          className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-muted hover:bg-subtle cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      style={{ animationDelay: `${delayMs}ms` }}
      className="font-heading animate-df-chip group inline-flex items-center gap-2 rounded-[10px] border border-hairline bg-subtle hover:border-brand hover:bg-surface px-3.5 py-2 text-[15px] text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      aria-label={`${label}: ${value || 'Not set'}. Click to edit.`}
    >
      <span className="font-semibold text-muted">{label}:</span>
      <span className="font-medium text-heading">{value || 'None'}</span>
      <Pencil
        className="w-4 h-4 text-muted group-hover:text-brand shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  );
}

function RankedMatchCard({
  match,
  rank,
  direction,
  onConnect,
  alreadyRequested,
  onReport,
  isMine,
  staggerMs = 0,
}) {
  const [whyOpen, setWhyOpen] = useState(false);
  const { company, score, trust, reasons, scoreBreakdown, twoSidedMatch } = match;
  const panelId = `why-rank-${direction}-${company.id}`;

  const isBestMatch = rank === 1;

  return (
    <article
      style={{ animationDelay: `${staggerMs}ms` }}
      className={`animate-df-fade-up relative rounded-[14px] bg-surface p-5 sm:p-6 flex flex-col justify-between transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 ${
        isBestMatch
          ? 'border-2 border-brand shadow-card-hover'
          : 'border border-hairline shadow-soft hover:shadow-card-hover'
      }`}
    >
      {isBestMatch && (
        <span
          aria-hidden="true"
          className="animate-df-pop absolute -top-3 -right-3 inline-flex items-center justify-center w-7 h-7 rounded-full bg-brand text-surface shadow-soft ring-4 ring-surface"
        >
          <Check className="w-4 h-4" strokeWidth={1.75} />
        </span>
      )}

      <div>
        {/* Top row: Rank + Company + Badges + Score Ring */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-[15px] font-semibold tabular-nums text-green-ink">#{rank}</span>
              <h4 className="font-heading text-[18px] sm:text-[20px] font-semibold text-heading leading-snug">
                <Link to={`/shop/${company.id}`} className="hover:text-green-ink hover:underline underline-offset-4">
                  {company.name}
                </Link>
              </h4>

              {isBestMatch && (
                <span className="badge rounded-full bg-brand px-2.5 py-0.5 text-[13px] font-semibold text-surface whitespace-nowrap">
                  Best match
                </span>
              )}

              {company.demo ? (
                <span className="badge rounded-full bg-subtle border border-hairline px-2.5 py-0.5 text-[13px] font-semibold text-body whitespace-nowrap">
                  Demo company
                </span>
              ) : company.verified ? (
                <span className="badge inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[13px] font-semibold text-surface whitespace-nowrap">
                  <BadgeCheck className="w-4 h-4 text-surface" strokeWidth={1.75} aria-hidden="true" />
                  Verified
                </span>
              ) : (
                <span className="badge inline-flex items-center gap-1 rounded-full bg-status-partial-tint border border-status-partial/30 px-2.5 py-0.5 text-[13px] font-semibold text-status-partial-ink whitespace-nowrap">
                  <AlertTriangle className="w-3.5 h-3.5 text-status-partial" strokeWidth={1.75} aria-hidden="true" />
                  Unverified
                </span>
              )}

              {twoSidedMatch && (
                <span className="badge inline-flex items-center gap-1 rounded-full bg-brand-tint border border-brand/25 px-2.5 py-0.5 text-[13px] font-semibold text-green-ink whitespace-nowrap">
                  <ArrowLeftRight className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
                  Two-sided match
                </span>
              )}
            </div>

            <p className="mt-1.5 font-body text-[15px] sm:text-base text-muted">
              {company.city}, {company.state} · {company.industry} · {company.yearsActive} yrs active
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[15px] sm:text-base text-heading">
              <ShieldCheck className="w-4 h-4 text-status-pass" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-heading font-semibold">Trust score:</span>{' '}
              <span className="font-body font-semibold tabular-nums">{trust.score}/100</span>
            </p>
          </div>

          <ScoreRing score={score} />
        </div>

        <div className="my-4 border-t border-hairline" />

        {/* Reasons list */}
        <ul className="space-y-2.5" aria-label={`Match reasons for ${company.name}`}>
          {reasons.map((reason, idx) => {
            const isPass = reason.status === 'pass';
            const isSoftFail = reason.status === 'soft-fail';
            const isInfo = reason.status === 'info';

            const rowClasses = isPass
              ? 'text-heading'
              : isSoftFail
                ? 'rounded-[10px] bg-status-partial-tint border border-status-partial/30 px-3 py-2 text-heading'
                : isInfo
                  ? 'rounded-[10px] bg-brand-tint border border-brand/25 px-3 py-2 text-green-ink'
                  : 'rounded-[10px] bg-status-fail-tint border border-status-fail/30 px-3 py-2 text-heading';

            const chipClasses = isPass
              ? 'bg-status-pass-tint text-status-pass'
              : isSoftFail
                ? 'bg-surface text-status-partial border border-status-partial/25'
                : isInfo
                  ? 'bg-surface text-brand border border-brand/25'
                  : 'bg-surface text-status-fail border border-status-fail/25';

            return (
              <li
                key={`${reason.requirement}-${idx}`}
                className={`flex items-start gap-2.5 text-base leading-snug ${rowClasses}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 mt-0.5 ${chipClasses}`}
                >
                  {isPass && (
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} aria-label="Met" />
                  )}
                  {isSoftFail && (
                    <AlertTriangle className="w-4 h-4" strokeWidth={1.75} aria-label="Partly met" />
                  )}
                  {isInfo && (
                    <Info className="w-4 h-4" strokeWidth={1.75} aria-label="Two-sided bonus" />
                  )}
                  {!isPass && !isSoftFail && !isInfo && (
                    <XCircle className="w-4 h-4" strokeWidth={1.75} aria-label="Failed" />
                  )}
                </span>
                <span>{reason.detail}</span>
              </li>
            );
          })}
        </ul>

        {/* Expandable "Why this rank?" panel */}
        <div className="mt-4 pt-3.5 border-t border-hairline">
          <button
            type="button"
            onClick={() => setWhyOpen((prev) => !prev)}
            aria-expanded={whyOpen}
            aria-controls={panelId}
            className="w-full flex items-center justify-between gap-2 py-1 text-base font-semibold text-green-ink hover:text-brand-hover hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-[8px]"
          >
            <span>Why this rank? (Show score math &amp; data)</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-200 ${whyOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>

          {whyOpen && (
            <div
              id={panelId}
              className="mt-3 rounded-[10px] bg-subtle border border-hairline p-4 space-y-3"
            >
              {scoreBreakdown.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[15px] sm:text-base">
                    <span className="font-medium text-heading">{item.label}</span>
                    <span className="font-body font-semibold tabular-nums text-green-ink whitespace-nowrap">
                      {item.points} / {item.maxPoints}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-brand-tint overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${Math.round((item.points / item.maxPoints) * 100)}%` }}
                    />
                  </div>
                  <p className="font-body text-[15px] text-muted">{item.dataUsed}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Card footer action */}
      <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={`/shop/${company.id}`}
            className="font-heading text-[15px] sm:text-base font-semibold text-green-ink hover:underline underline-offset-4 whitespace-nowrap"
          >
            View shop
          </Link>
          {!isMine && (
            <button
              type="button"
              onClick={() => onReport?.(company)}
              aria-label={`Report ${company.name}`}
              className="font-heading inline-flex items-center gap-1 text-[15px] font-medium text-muted hover:text-status-fail hover:underline underline-offset-4 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              Report
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onConnect(match, direction)}
          className={`font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] text-[15px] sm:text-base font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
            alreadyRequested
              ? 'bg-brand-tint border border-brand/25 text-green-ink hover:bg-brand-tint/80'
              : 'bg-brand text-surface hover:bg-brand-hover active:bg-brand-pressed motion-safe:hover:-translate-y-0.5'
          }`}
        >
          {alreadyRequested ? (
            <>
              <Check className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
              Request sent
            </>
          ) : (
            <>
              <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              Send connection request
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default function LiveDemoSection({
  incomingBriefText,
  onOpenConnectModal,
  requestedCompanyIds,
  onProfileChange,
}) {
  const {
    companies,
    companiesLoading,
    companiesError,
    enterDemoSession,
    openReportModal,
    user,
    demoBriefNonce,
    demoBriefText,
  } = useApp();

  const requestedIds = requestedCompanyIds || [];
  const [rawText, setRawText] = useState(ARYAS_DEMO_TEXT);
  const [profile, setProfile] = useState(() => parseBriefToProfile(ARYAS_DEMO_TEXT));
  const [filters, setFilters] = useState({
    location: '',
    industry: '',
    size: '',
    budget: '',
    certification: '',
  });
  const [isRunning, setIsRunning] = useState(false);
  const [runNonce, setRunNonce] = useState(0);
  const [chipsNonce, setChipsNonce] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [timeToFirstMatchSec, setTimeToFirstMatchSec] = useState('0.01');
  const [excludedOpen, setExcludedOpen] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  // Sync if user submits a brief from the Hero header above
  useEffect(() => {
    if (incomingBriefText && incomingBriefText.trim()) {
      setRawText(incomingBriefText.trim());
      const parsed = parseBriefToProfile(incomingBriefText.trim());
      setProfile(parsed);
      setChipsNonce((n) => n + 1);
      setRunNonce((n) => n + 1);
      onProfileChange?.(parsed);
    }
  }, [incomingBriefText]);

  // Sync if triggered globally via enterDemoSession or "Find matches for this shop"
  useEffect(() => {
    if (demoBriefNonce > 0 && demoBriefText.trim()) {
      setErrorMsg('');
      setRawText(demoBriefText.trim());
      const parsed = parseBriefToProfile(demoBriefText.trim());
      setProfile(parsed);
      setChipsNonce((n) => n + 1);
      setRunNonce((n) => n + 1);
      onProfileChange?.(parsed);
      setFilters({ location: '', industry: '', size: '', budget: '', certification: '' });
    }
  }, [demoBriefNonce, demoBriefText]);

  // Run live matching against all active Firestore + demo companies
  const { needResult, offerResult } = useMemo(() => {
    const nRes = matchCompaniesForNeed(profile, companies, filters);
    const oRes = matchCompaniesForOffer(profile, companies, filters);
    return { needResult: nRes, offerResult: oRes };
  }, [profile, companies, filters]);

  const handleAnalyzeAndRun = (event) => {
    event?.preventDefault();
    const trimmed = rawText.trim();
    if (!trimmed) {
      setErrorMsg('Please write what your business needs or offers before running matches.');
      return;
    }

    setErrorMsg('');
    setIsRunning(true);
    const clickStart = performance.now();

    window.setTimeout(() => {
      const parsed = parseBriefToProfile(trimmed);
      setProfile(parsed);
      setChipsNonce((n) => n + 1);
      setRunNonce((n) => n + 1);
      onProfileChange?.(parsed);
      const totalSec = Math.max(0.01, (performance.now() - clickStart) / 1000);
      setTimeToFirstMatchSec(totalSec.toFixed(2));
      setIsRunning(false);
    }, 360);
  };

  const handleContinueAsAryas = async () => {
    await enterDemoSession();
    setErrorMsg('');
    setRawText(ARYAS_DEMO_TEXT);
    const parsed = parseBriefToProfile(ARYAS_DEMO_TEXT);
    setProfile(parsed);
    setChipsNonce((n) => n + 1);
    setRunNonce((n) => n + 1);
    onProfileChange?.(parsed);
    setFilters({ location: '', industry: '', size: '', budget: '', certification: '' });
  };

  const handleFieldUpdate = (key, value) => {
    const clickStart = performance.now();
    setProfile((prev) => {
      const next = { ...prev };
      if (key === 'quantity') {
        const parsedQty = parseInt(String(value).replace(/,/g, ''), 10);
        next.quantity = Number.isNaN(parsedQty) ? 0 : parsedQty;
      } else if (key === 'certifications') {
        next.certifications = String(value)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
      } else {
        next[key] = String(value).trim();
      }
      onProfileChange?.(next);
      return next;
    });
    setTimeToFirstMatchSec(Math.max(0.01, (performance.now() - clickStart) / 1000).toFixed(2));
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);
  const realShopCount = useMemo(() => companies.filter((c) => !c.demo).length, [companies]);

  return (
    <section
      id="try-it"
      aria-labelledby="try-it-heading"
      className="scroll-mt-20 border-t border-hairline bg-surface py-16 lg:py-24"
    >
      <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header + demo session banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="eyebrow text-green-ink">
              Live matching on {companies.length} active companies
              {realShopCount > 0 ? ` (${realShopCount} shopkeeper-added)` : ''}
            </p>
            <h2
              id="try-it-heading"
              className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading [text-wrap:balance]"
            >
              Try DealFlow right now—every score runs live.
            </h2>
            <p className="mt-3 font-body text-base sm:text-lg leading-[1.6] text-body">
              Edit the Aarya&apos;s Food Store note below or paste your own business need. Hard rules
              exclude unfit companies and include newly added user shops automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleContinueAsAryas}
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              Continue as Aarya&apos;s Food Store (demo)
            </button>
            <Link
              to="/add-shop"
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint transition-all duration-150 motion-safe:hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
              Add your shop
            </Link>
          </div>
        </div>

        {companiesError && (
          <div
            role="alert"
            className="mt-6 rounded-[10px] bg-status-partial-tint border border-status-partial/30 px-4 py-3 text-base text-status-partial-ink flex items-center gap-2"
          >
            <AlertTriangle className="w-5 h-5 text-status-partial shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Live database sync warning: {companiesError}. Matching is running on available local data.
            </span>
          </div>
        )}

        {/* Input box */}
        <form
          onSubmit={handleAnalyzeAndRun}
          className="mt-8 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <label htmlFor="live-demo-brief" className="text-base font-semibold text-heading">
              Describe your business, what you need, and what you offer
            </label>
            <span className="inline-flex items-center gap-1.5 text-base font-medium text-green-ink tabular-nums">
              <Clock className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
              Time to first match: <strong>{timeToFirstMatchSec} seconds</strong>
            </span>
          </div>

          <textarea
            id="live-demo-brief"
            rows={3}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            className={`w-full rounded-[10px] border bg-surface px-4 py-3 text-base leading-relaxed text-heading focus:outline-none focus:ring-3 ${
              errorMsg
                ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                : 'border-input focus:border-brand focus:ring-brand/15'
            }`}
          />

          {errorMsg && (
            <p role="alert" className="mt-2 inline-flex items-center gap-1.5 text-base font-medium text-status-fail-ink">
              <XCircle className="w-4 h-4 text-status-fail shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {errorMsg}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-base text-muted">
                Checking <strong className="tabular-nums text-heading">{companies.length}</strong> active companies in real time.
              </p>
              <button
                type="button"
                onClick={() => setShowWeights((prev) => !prev)}
                aria-expanded={showWeights}
                className="text-base font-semibold text-green-ink hover:underline underline-offset-4 cursor-pointer"
              >
                {showWeights ? 'Hide score weights' : 'Show score weights'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isRunning}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  Matching companies...
                </>
              ) : (
                <>
                  Run live match
                  <ArrowRight className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {showWeights && (
            <div className="mt-4 rounded-[10px] bg-subtle border border-hairline p-4">
              <p className="text-base font-semibold text-heading">
                How every 0–100 match score is calculated (after hard rules exclude unfit companies):
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-base">
                <div className="rounded-[10px] bg-surface border border-hairline p-3">
                  <p className="font-body font-semibold tabular-nums text-green-ink">{SCORE_WEIGHTS.capability} pts</p>
                  <p className="font-body text-body">Item &amp; capability fit</p>
                </div>
                <div className="rounded-[10px] bg-surface border border-hairline p-3">
                  <p className="font-body font-semibold tabular-nums text-green-ink">{SCORE_WEIGHTS.commercial} pts</p>
                  <p className="font-body text-body">MOQ, capacity &amp; budget</p>
                </div>
                <div className="rounded-[10px] bg-surface border border-hairline p-3">
                  <p className="font-body font-semibold tabular-nums text-green-ink">{SCORE_WEIGHTS.location} pts</p>
                  <p className="font-body text-body">Location proximity</p>
                </div>
                <div className="rounded-[10px] bg-surface border border-hairline p-3">
                  <p className="font-body font-semibold tabular-nums text-green-ink">{SCORE_WEIGHTS.twoSided} pts</p>
                  <p className="font-body text-body">Two-sided mutual bonus</p>
                </div>
                <div className="rounded-[10px] bg-surface border border-hairline p-3">
                  <p className="font-body font-semibold tabular-nums text-green-ink">{SCORE_WEIGHTS.trust} pts</p>
                  <p className="font-body text-body">Company trust score</p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* STEP A: What we understood */}
        <div className="mt-8 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6">
          <div>
            <h3 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
              Step A. What we understood
            </h3>
            <p className="mt-1 text-base text-muted">
              Click any field to fix it—matches and exclusions update right away.
            </p>
          </div>

          <div key={chipsNonce} className="mt-4 flex flex-wrap gap-2.5">
            <EditableProfileChip
              label="Company"
              value={profile.companyName}
              delayMs={0}
              onSave={(val) => handleFieldUpdate('companyName', val)}
            />
            <EditableProfileChip
              label="City"
              value={profile.city}
              delayMs={45}
              onSave={(val) => handleFieldUpdate('city', val)}
            />
            <EditableProfileChip
              label="Needs"
              value={profile.needItem}
              delayMs={90}
              onSave={(val) => handleFieldUpdate('needItem', val)}
            />
            <EditableProfileChip
              label="Quantity"
              value={profile.quantity ? `${profile.quantity.toLocaleString('en-IN')}` : ''}
              delayMs={135}
              onSave={(val) => handleFieldUpdate('quantity', val)}
            />
            <EditableProfileChip
              label="Region"
              value={profile.region}
              delayMs={180}
              onSave={(val) => handleFieldUpdate('region', val)}
            />
            <EditableProfileChip
              label="Certification"
              value={(profile.certifications || []).join(', ')}
              delayMs={225}
              onSave={(val) => handleFieldUpdate('certifications', val)}
            />
            <EditableProfileChip
              label="Offers"
              value={profile.offerItem}
              delayMs={270}
              onSave={(val) => handleFieldUpdate('offerItem', val)}
            />
          </div>
        </div>

        {/* Live Filters Panel */}
        <div className="mt-6 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-brand" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="font-heading text-[20px] sm:text-[24px] font-semibold leading-[1.3] text-heading">Filter matches live</h3>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    location: '',
                    industry: '',
                    size: '',
                    budget: '',
                    certification: '',
                  })
                }
                className="text-base font-semibold text-green-ink underline underline-offset-4 cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div>
              <label htmlFor="demo-filter-location" className="block text-base font-medium text-muted mb-1">
                Location
              </label>
              <select
                id="demo-filter-location"
                value={filters.location}
                onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="">Any region</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="demo-filter-industry" className="block text-base font-medium text-muted mb-1">
                Industry
              </label>
              <select
                id="demo-filter-industry"
                value={filters.industry}
                onChange={(e) => setFilters((f) => ({ ...f, industry: e.target.value }))}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="">Any industry</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="demo-filter-size" className="block text-base font-medium text-muted mb-1">
                Company size
              </label>
              <select
                id="demo-filter-size"
                value={filters.size}
                onChange={(e) => setFilters((f) => ({ ...f, size: e.target.value }))}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="">Any size</option>
                <option value="micro">Micro</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
              </select>
            </div>

            <div>
              <label htmlFor="demo-filter-budget" className="block text-base font-medium text-muted mb-1">
                Budget
              </label>
              <select
                id="demo-filter-budget"
                value={filters.budget}
                onChange={(e) => setFilters((f) => ({ ...f, budget: e.target.value }))}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="">Any budget</option>
                {BUDGET_RANGES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="demo-filter-cert" className="block text-base font-medium text-muted mb-1">
                Certification
              </label>
              <select
                id="demo-filter-cert"
                value={filters.certification}
                onChange={(e) => setFilters((f) => ({ ...f, certification: e.target.value }))}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="">Any certification</option>
                {CERTIFICATIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* STEP B: Top matches for your need */}
        <div className="mt-10">
          <div className="mb-5">
            <h3 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
              Step B. Top matches for your need
            </h3>
            <p className="mt-1 font-body text-base text-muted">
              Showing{' '}
              <strong className="tabular-nums text-heading">{needResult.matches.length}</strong>{' '}
              companies that passed every hard rule for &quot;{profile.needItem}&quot;.
            </p>
          </div>

          {(companiesLoading && companies.length === 0) || isRunning ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-busy="true" aria-label="Matching companies">
              <MatchCardSkeleton />
              <MatchCardSkeleton />
            </div>
          ) : needResult.matches.length === 0 ? (
            <div className="rounded-[14px] bg-subtle border border-hairline p-8 text-center space-y-3">
              <Store className="w-9 h-9 text-brand mx-auto" strokeWidth={1.75} aria-hidden="true" />
              <p className="font-heading text-[20px] font-semibold text-heading">
                No shops match yet, add yours
              </p>
              <p className="font-body text-base text-muted">
                Check &quot;Excluded and why&quot; below, clear a filter, or add your own shop so
                other buyers and suppliers can connect.
              </p>
              <div className="flex justify-center gap-3 pt-1">
                <Link
                  to="/add-shop"
                  className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  Add your shop
                </Link>
              </div>
            </div>
          ) : (
            <div key={`need-${runNonce}`} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {needResult.matches.slice(0, 6).map((match, idx) => (
                <RankedMatchCard
                  key={match.company.id}
                  match={match}
                  rank={idx + 1}
                  direction="need"
                  staggerMs={idx * 60}
                  onConnect={(m, dir) => onOpenConnectModal(m, dir, profile)}
                  alreadyRequested={requestedIds.includes(match.company.id)}
                  onReport={openReportModal}
                  isMine={Boolean(
                    user?.uid && match.company.ownerUid === user.uid && !match.company.demo
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* STEP C: Companies that need what you offer */}
        <div className="mt-12">
          <div className="mb-5">
            <h3 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
              Step C. Companies that need what you offer
            </h3>
            <p className="mt-1 text-base text-muted">
              {profile.offerItem
                ? `Found ${offerResult.matches.length} businesses looking for "${profile.offerItem}".`
                : 'Add what you offer in Step A to see companies looking to buy from you.'}
            </p>
          </div>

          {!profile.offerItem ? (
            <div className="rounded-[14px] bg-subtle border border-hairline p-6 text-base text-muted">
              Your &quot;Offers&quot; field is empty. Click the <strong>Offers</strong> chip in Step
              A to add spare capacity or services you sell.
            </div>
          ) : isRunning ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-busy="true">
              <MatchCardSkeleton />
              <MatchCardSkeleton />
            </div>
          ) : offerResult.matches.length === 0 ? (
            <div className="rounded-[14px] bg-subtle border border-hairline p-6 text-base text-muted">
              No active buyers currently match &quot;{profile.offerItem}&quot; under these filters.
              Try resetting to Aarya&apos;s Food Store or clearing a filter.
            </div>
          ) : (
            <div key={`offer-${runNonce}`} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {offerResult.matches.slice(0, 4).map((match, idx) => (
                <RankedMatchCard
                  key={match.company.id}
                  match={match}
                  rank={idx + 1}
                  direction="offer"
                  staggerMs={idx * 60}
                  onConnect={(m, dir) => onOpenConnectModal(m, dir, profile)}
                  alreadyRequested={requestedIds.includes(match.company.id)}
                  onReport={openReportModal}
                  isMine={Boolean(
                    user?.uid && match.company.ownerUid === user.uid && !match.company.demo
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* STEP D: Excluded and why */}
        <div className="mt-12 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6">
          <button
            type="button"
            onClick={() => setExcludedOpen((prev) => !prev)}
            aria-expanded={excludedOpen}
            aria-controls="excluded-companies-list"
            className="w-full flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-[8px]"
          >
            <div className="flex items-start gap-3">
              <div
                className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] bg-status-fail-tint border border-status-fail/25 text-status-fail shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <Ban className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
                  Step D. Excluded and why ({needResult.excluded.length} removed)
                </h3>
                <p className="mt-0.5 font-body text-base text-muted">
                  These suppliers matched the product category but failed a hard rule—so they were
                  kept out of your results.
                </p>
              </div>
            </div>
            <span className="font-heading inline-flex items-center gap-1.5 text-[15px] sm:text-base font-semibold text-green-ink hover:underline underline-offset-4 whitespace-nowrap">
              {excludedOpen ? 'Hide excluded list' : 'Show excluded companies'}
              <ChevronDown
                className={`w-5 h-5 transition-transform duration-200 ${excludedOpen ? 'rotate-180' : ''}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
          </button>

          {excludedOpen && (
            <div id="excluded-companies-list" className="mt-5 pt-4 border-t border-hairline">
              {needResult.excluded.length === 0 ? (
                <p className="font-body text-base text-muted">
                  No category-relevant companies failed hard rules for this search.
                </p>
              ) : (
                <ul className="space-y-3">
                  {needResult.excluded.map((item) => (
                    <li
                      key={item.company.id}
                      className="rounded-[14px] bg-excluded border border-excluded-border p-4 flex flex-col md:flex-row md:items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-body text-base font-semibold text-heading">
                            <Link to={`/shop/${item.company.id}`} className="hover:text-green-ink hover:underline underline-offset-4">
                              {item.company.name}
                            </Link>{' '}
                            <span className="font-normal text-muted">
                              ({item.company.city}, {item.company.state})
                            </span>
                          </p>
                          <span className="badge inline-flex items-center rounded-full bg-status-fail px-2.5 py-0.5 text-[13px] font-semibold text-surface whitespace-nowrap">
                            Excluded
                          </span>
                        </div>
                        <p className="mt-1 font-body text-[15px] sm:text-base text-body">
                          Offers: {item.capability.item}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 md:items-end">
                        {item.failedConstraints.map((reason) => (
                          <span
                            key={reason}
                            className="badge inline-flex items-center gap-1.5 rounded-full bg-status-fail-tint border border-status-fail/30 px-3 py-1 text-[13px] sm:text-[14px] font-semibold text-status-fail-ink"
                          >
                            <XCircle className="w-4 h-4 text-status-fail shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span>Failed: {reason}</span>
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}

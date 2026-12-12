import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  ShieldCheck,
  MapPin,
  Factory,
  Send,
  Flag,
  ArrowRight,
  Lock,
  Loader2,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchCompanyById } from '../lib/firestoreService';
import { computeTrustScore } from '../lib/matching.js';

export default function ShopDetailPage({ onOpenConnectModal }) {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const { companies, user, openReportModal, triggerDemoBriefJump } = useApp();

  const [company, setCompany] = useState(() =>
    companies.find((c) => c.id === companyId) || null
  );
  const [loading, setLoading] = useState(!company);

  useEffect(() => {
    let cancelled = false;
    const liveMatch = companies.find((c) => c.id === companyId);
    if (liveMatch) {
      setCompany(liveMatch);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    fetchCompanyById(companyId)
      .then((res) => {
        if (!cancelled) {
          setCompany(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [companyId, companies]);

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Loader2 strokeWidth={1.75} className="w-8 h-8 animate-spin text-brand mx-auto" />
        <p className="mt-3 text-base text-muted">Loading shop details...</p>
      </main>
    );
  }

  if (!company) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-10 space-y-4">
          <Store strokeWidth={1.75} className="w-12 h-12 text-muted mx-auto" aria-hidden="true" />
          <h1 className="font-heading text-[34px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
            Shop not found
          </h1>
          <p className="text-base text-muted">
            This shop may have been removed or is currently paused.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/directory"
              className="font-heading inline-flex items-center min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Browse directory
            </Link>
            <Link
              to="/"
              className="font-heading inline-flex items-center min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const trust = computeTrustScore(company);
  const cap = company.capabilities?.[0];
  const need = company.needs?.[0];
  const isOwner = user?.uid && company.ownerUid === user.uid && !company.demo;

  const syntheticMatchForConnect = {
    company,
    matchedCapability: cap || null,
    matchedNeed: need || null,
    score: Math.max(72, trust.score),
    trust,
    reasons: [
      cap
        ? { detail: `Offers ${cap.item}` }
        : { detail: `${company.industry} partner in ${company.city}` },
      { detail: `Delivers across ${(company.regionsServed || [company.state]).join(', ')}` },
      { detail: `Trust score ${trust.score}/100` },
    ],
  };

  const handleFindMatchesForShop = () => {
    const brief = `We are ${company.name} in ${company.city}, ${company.state}. ${
      need
        ? `We need ${need.item}, ${need.qtyPerMonth} units/month, delivery in ${need.regionRequired}. `
        : ''
    }${cap ? `We offer ${cap.item}.` : ''}`;
    triggerDemoBriefJump(brief);
    navigate('/#try-it');
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div>
        <Link
          to="/directory"
          className="font-heading inline-flex items-center gap-1.5 text-[15px] sm:text-base font-semibold text-green-ink hover:underline underline-offset-4"
        >
          <ArrowLeft strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
          Back to directory
        </Link>
      </div>

      {/* Main Profile Header */}
      <section className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
                {company.name}
              </h1>
              {company.demo ? (
                <span className="badge rounded-full bg-subtle border border-hairline px-3 py-0.5 text-[12px] sm:text-[13px] font-medium text-muted">
                  Demo company
                </span>
              ) : company.verified ? (
                <span className="badge inline-flex items-center gap-1 rounded-full bg-brand px-3 py-0.5 text-[12px] sm:text-[13px] font-semibold text-surface">
                  <BadgeCheck strokeWidth={1.75} className="w-4 h-4 text-surface" aria-hidden="true" />
                  Verified
                </span>
              ) : (
                <span className="badge inline-flex items-center gap-1 rounded-full bg-status-partial-tint border border-status-partial/25 px-3 py-0.5 text-[12px] sm:text-[13px] font-semibold text-status-partial-ink">
                  <ShieldCheck strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink" aria-hidden="true" />
                  Unverified
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-base text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
                {company.city}, {company.state}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Factory strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
                {company.industry} ({company.size})
              </span>
              <span className="tabular-nums">{company.yearsActive} yrs active</span>
            </div>

            {company.description && (
              <p className="pt-2 text-base sm:text-lg text-body max-w-2xl leading-[1.6]">
                {company.description}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            {!isOwner && (
              <button
                type="button"
                onClick={() => onOpenConnectModal?.(syntheticMatchForConnect, cap ? 'need' : 'offer')}
                className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                <Send strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                Send connection request
              </button>
            )}
            <button
              type="button"
              onClick={handleFindMatchesForShop}
              className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Find matches for this shop
              <ArrowRight strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
            </button>
            {isOwner ? (
              <Link
                to="/my-shop"
                className="font-heading inline-flex items-center justify-center min-h-[48px] px-4 py-2 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                Manage in My shop
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openReportModal(company)}
                className="font-heading inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-[10px] border border-input bg-surface text-muted hover:text-status-fail hover:border-status-fail/40 hover:bg-status-fail-tint text-[15px] sm:text-base font-semibold cursor-pointer transition-colors"
              >
                <Flag strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                Report this shop
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-[10px] bg-subtle border border-hairline px-4 py-3 flex items-center gap-2.5 text-base text-body">
          <Lock strokeWidth={1.75} className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <span>
            Direct phone and email are kept private and unlocked automatically when a connection
            request is accepted.
          </span>
        </div>
      </section>

      {/* Capabilities + Needs + Trust */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-4">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              What this business offers
            </h2>
            {company.capabilities?.length > 0 ? (
              <div className="space-y-4">
                {company.capabilities.map((c, idx) => (
                  <div key={idx} className="rounded-[10px] bg-subtle border border-hairline p-4 space-y-1.5">
                    <p className="font-heading text-lg font-semibold text-heading">{c.item}</p>
                    <p className="font-body text-base text-body tabular-nums">
                      MOQ: <strong className="font-semibold">{Number(c.minOrderQty || 0).toLocaleString('en-IN')}</strong> ·
                      Capacity: <strong className="font-semibold">{Number(c.maxMonthlyCapacity || 0).toLocaleString('en-IN')}/month</strong>
                    </p>
                    <p className="text-base text-muted">
                      Regions: {(c.regionsServed || []).join(', ') || company.state} · Certs:{' '}
                      {(c.certifications || []).join(', ') || 'None listed'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-base text-muted">No seller capabilities listed yet.</p>
            )}
          </section>

          <section className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-4">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              What this business needs to buy
            </h2>
            {company.needs?.length > 0 ? (
              <div className="space-y-4">
                {company.needs.map((n, idx) => (
                  <div key={idx} className="rounded-[10px] bg-subtle border border-hairline p-4 space-y-1.5">
                    <p className="font-heading text-lg font-semibold text-heading">{n.item}</p>
                    <p className="font-body text-base text-body tabular-nums">
                      Quantity: <strong className="font-semibold">{Number(n.qtyPerMonth || 0).toLocaleString('en-IN')}/month</strong> ·
                      Delivery in: <strong className="font-semibold">{n.regionRequired}</strong>
                    </p>
                    <p className="text-base text-muted">
                      Budget: {n.budgetRange || 'Flexible'} · Required certs:{' '}
                      {(n.certificationsRequired || []).join(', ') || 'None specified'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-base text-muted">No active buying needs listed.</p>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              Trust breakdown
            </h2>
            <span className="font-body inline-flex items-center gap-1.5 text-xl font-semibold tabular-nums text-heading">
              <ShieldCheck strokeWidth={1.75} className="w-5 h-5 text-status-pass" aria-hidden="true" />
              {trust.score}/100
            </span>
          </div>

          <div className="space-y-4">
            {trust.breakdown.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex justify-between text-base">
                  <span className="font-semibold text-heading">{row.label}</span>
                  <span className="font-body font-semibold tabular-nums text-green-ink">
                    {row.points}/{row.maxPoints}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-brand-tint overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${Math.round((row.points / row.maxPoints) * 100)}%` }}
                  />
                </div>
                <p className="text-base text-muted">{row.valueText}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}

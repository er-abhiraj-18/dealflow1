import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  BadgeCheck,
  Flag,
  Store,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDUSTRIES, REGIONS } from '../data/companies.js';
import { computeTrustScore } from '../lib/matching.js';

function ShopSkeleton() {
  return (
    <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 space-y-4">
      <div className="df-skeleton-bar h-6 rounded-[8px] w-2/3" />
      <div className="df-skeleton-bar h-4 rounded-[8px] w-1/2" />
      <div className="df-skeleton-bar h-16 rounded-[12px]" />
      <div className="df-skeleton-bar h-10 rounded-[12px] w-40" />
    </div>
  );
}

export default function DirectoryPage() {
  const { companies, companiesLoading, companiesError, openReportModal, user } = useApp();
  const [searchText, setSearchText] = useState('');
  const [industry, setIndustry] = useState('');
  const [region, setRegion] = useState('');
  const [listingType, setListingType] = useState('all'); // all | real | demo

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return companies.filter((c) => {
      if (listingType === 'real' && c.demo) return false;
      if (listingType === 'demo' && !c.demo) return false;
      if (industry && c.industry !== industry) return false;
      if (
        region &&
        c.state !== region &&
        !(c.regionsServed || []).some((r) => r.toLowerCase() === region.toLowerCase() || r.toLowerCase() === 'pan-india')
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        c.name,
        c.city,
        c.state,
        c.industry,
        c.description,
        ...(c.capabilities || []).map((cap) => cap.item),
        ...(c.needs || []).map((n) => n.item),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [companies, searchText, industry, region, listingType]);

  // Show real user shops first so newly registered shops are immediately prominent
  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        if (a.demo !== b.demo) return a.demo ? 1 : -1;
        return a.name.localeCompare(b.name);
      }),
    [filtered]
  );

  const realCount = useMemo(() => companies.filter((c) => !c.demo).length, [companies]);

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="eyebrow text-green-ink">
            Shared business directory
          </p>
          <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
            Browse active shops &amp; factories on DealFlow
          </h1>
          <p className="mt-3 text-base sm:text-lg text-body leading-[1.6]">
            Includes <strong className="font-semibold tabular-nums text-heading">{realCount}</strong> shopkeeper-added business
            {realCount === 1 ? '' : 'es'} and{' '}
            <strong className="font-semibold tabular-nums text-heading">{companies.length - realCount}</strong> clearly marked demo companies.
          </p>
        </div>

        <Link
          to="/add-shop"
          className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap shrink-0"
        >
          <Plus strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
          Add your shop
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-8 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5">
        <div className="md:col-span-5 relative">
          <label htmlFor="dir-search" className="sr-only">
            Filter by shop name, item, or city
          </label>
          <Search
            strokeWidth={1.75}
            className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="dir-search"
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Filter by product, shop name, or city..."
            className="w-full min-h-[48px] pl-11 pr-4 rounded-[10px] border border-input bg-surface text-base text-heading placeholder:text-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="dir-industry" className="sr-only">
            Industry
          </label>
          <select
            id="dir-industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
          >
            <option value="">All industries</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="dir-region" className="sr-only">
            Region
          </label>
          <select
            id="dir-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
          >
            <option value="">All regions</option>
            {REGIONS.map((reg) => (
              <option key={reg} value={reg}>{reg}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="dir-type" className="sr-only">
            Listing source
          </label>
          <select
            id="dir-type"
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
            className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
          >
            <option value="all">All listings</option>
            <option value="real">Added shops</option>
            <option value="demo">Demo companies</option>
          </select>
        </div>
      </div>

      {companiesError && (
        <div
          role="alert"
          className="mt-6 rounded-[10px] bg-status-fail-tint border border-status-fail/25 p-5 flex items-start gap-3 text-base text-status-fail-ink"
        >
          <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
          <span>Could not refresh live listings ({companiesError}). Showing available catalog.</span>
        </div>
      )}

      {/* Results grid */}
      <div className="mt-8">
        {companiesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <ShopSkeleton key={i} />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-10 text-center space-y-4">
            <Store strokeWidth={1.75} className="w-10 h-10 text-brand mx-auto" aria-hidden="true" />
            <h2 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
              No shops match yet, add yours
            </h2>
            <p className="text-base text-muted max-w-md mx-auto">
              Try clearing a filter above, or add your own shop so other Indian businesses can find
              you right away.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setIndustry('');
                  setRegion('');
                  setListingType('all');
                }}
                className="font-heading min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                Reset filters
              </button>
              <Link
                to="/add-shop"
                className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                Add your shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((company) => {
              const trust = computeTrustScore(company);
              const cap = company.capabilities?.[0];
              const need = company.needs?.[0];
              const isMine = user?.uid && company.ownerUid === user.uid && !company.demo;

              return (
                <article
                  key={company.id}
                  className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 flex flex-col justify-between transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">
                        <Link to={`/shop/${company.id}`} className="hover:text-green-ink transition-colors">
                          {company.name}
                        </Link>
                      </h2>
                      {company.demo ? (
                        <span className="badge rounded-full bg-subtle border border-hairline px-2.5 py-0.5 text-[12px] sm:text-[13px] font-medium text-muted">
                          Demo company
                        </span>
                      ) : company.verified ? (
                        <span className="badge inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[12px] sm:text-[13px] font-semibold text-surface">
                          <BadgeCheck strokeWidth={1.75} className="w-4 h-4 text-surface" aria-hidden="true" />
                          Verified
                        </span>
                      ) : (
                        <span className="badge inline-flex items-center gap-1 rounded-full bg-status-partial-tint border border-status-partial/25 px-2.5 py-0.5 text-[12px] sm:text-[13px] font-semibold text-status-partial-ink">
                          <AlertCircle strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink" aria-hidden="true" />
                          Unverified
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-base text-muted">
                      {company.city}, {company.state} · {company.industry}
                    </p>

                    <div className="mt-4 space-y-2 text-base">
                      {cap && (
                        <p className="text-body">
                          <strong className="font-semibold text-green-ink">Offers:</strong> {cap.item}
                        </p>
                      )}
                      {need && (
                        <p className="text-body">
                          <strong className="font-semibold text-heading">Needs:</strong> {need.item}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-body text-[15px] font-semibold tabular-nums text-body">
                      <ShieldCheck strokeWidth={1.75} className="w-4 h-4 text-status-pass" aria-hidden="true" />
                      <span className="font-heading text-heading">Trust</span> {trust.score}/100
                    </span>

                    <div className="flex items-center gap-2">
                      {!isMine && (
                        <button
                          type="button"
                          onClick={() => openReportModal(company)}
                          title="Report this shop"
                          aria-label={`Report ${company.name}`}
                          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[10px] border border-input bg-surface text-muted hover:text-status-fail hover:border-status-fail/40 hover:bg-status-fail-tint cursor-pointer transition-colors"
                        >
                          <Flag strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                      <Link
                        to={`/shop/${company.id}`}
                        className="font-heading inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-1.5 rounded-[10px] bg-surface border border-brand text-green-ink text-[15px] font-semibold hover:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
                      >
                        View shop
                        <ArrowRight strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

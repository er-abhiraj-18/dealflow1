import React, { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  Loader2,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runEvaluationSuite } from '../data/testQueries.js';
import { computeTrustScore, TRUST_WEIGHTS } from '../lib/matching.js';
import { Reveal } from './Reveal.jsx';

/**
 * Sections 5 (#proof — live 20-query evaluation) and 6 (#trust — transparent trust score formula).
 */
export default function ProofAndTrustSection() {
  const { companies, companiesLoading } = useApp();
  const [evalReport, setEvalReport] = useState(null);
  const [runningTest, setRunningTest] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const [selectedCompanyId, setSelectedCompanyId] = useState('packwell-flexibles');
  const [showFormula, setShowFormula] = useState(false);

  // Run the 20-query suite live whenever Firestore companies list updates
  useEffect(() => {
    if (companies.length > 0) {
      setEvalReport(runEvaluationSuite(companies));
    }
  }, [companies]);

  const handleRunTest = () => {
    setRunningTest(true);
    window.setTimeout(() => {
      const report = runEvaluationSuite(companies);
      setEvalReport(report);
      setShowTable(true);
      setRunningTest(false);
    }, 180);
  };

  const realShops = companies.filter((c) => !c.demo);
  const demoSample = companies.filter((c) => c.demo).slice(0, 8);
  const sampleCompanies = [...realShops, ...demoSample];
  const selectedCompany =
    companies.find((c) => c.id === selectedCompanyId) || sampleCompanies[0] || companies[0];
  const trustResult = selectedCompany
    ? computeTrustScore(selectedCompany)
    : { score: 0, breakdown: [] };

  return (
    <>
      {/* SECTION 5: #proof — Check our numbers */}
      <section
        id="proof"
        aria-labelledby="proof-heading"
        className="scroll-mt-20 border-t border-hairline bg-alt py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-green-ink">
                Verifiable accuracy
              </p>
              <h2
                id="proof-heading"
                className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
              >
                Check our numbers yourself
              </h2>
              <p className="mt-2 font-body text-base sm:text-lg leading-[1.6] text-body">
                Nothing here is hard-coded. Click the button to run all 20 hand-labelled test
                queries in your browser against the live dataset ({companies.length} active profiles)
                right now.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunTest}
              disabled={runningTest}
              className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {runningTest ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  Running 20 queries...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" strokeWidth={1.75} aria-hidden="true" />
                  Run the test yourself
                </>
              )}
            </button>
          </div>

          {/* Measured live metrics */}
          {!evalReport ? (
            <div className="mt-8 rounded-[14px] bg-surface border border-hairline p-8 text-base text-muted">
              Computing live metrics...
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6">
                  <p className="font-heading text-base font-semibold text-muted">Constraint accuracy</p>
                  <p className="mt-2 font-body text-[36px] font-semibold tabular-nums text-green-ink">
                    {evalReport.constraintAccuracy}%
                  </p>
                  <p className="mt-2 font-body text-base leading-[1.6] text-body">
                    Every returned match ({evalReport.totalReturnedMatches} checked) passed all
                    hard region, certification, MOQ, and capacity rules.
                  </p>
                </div>

                <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6">
                  <p className="font-heading text-base font-semibold text-muted">
                    Match precision at 5 ({evalReport.queryCount} queries)
                  </p>
                  <p className="mt-2 font-body text-[36px] font-semibold tabular-nums text-green-ink">
                    {evalReport.meanPrecisionAt5}%
                  </p>
                  <p className="mt-2 font-body text-base leading-[1.6] text-body">
                    Measured live across {evalReport.queryCount} hand-labelled B2B queries (
                    {evalReport.passedCount}/{evalReport.queryCount} passed threshold).
                  </p>
                </div>

                <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6">
                  <p className="font-heading text-base font-semibold text-muted">
                    Time to first qualified match
                  </p>
                  <p className="mt-2 font-body text-[36px] font-semibold tabular-nums text-heading">
                    {(evalReport.avgTimeMs / 1000).toFixed(3)}s
                  </p>
                  <p className="mt-2 font-body text-base leading-[1.6] text-body">
                    Average {evalReport.avgTimeMs} ms per query in your browser (last run at{' '}
                    {evalReport.runAt}).
                  </p>
                </div>
              </div>

              {/* Show details toggle for the 20-query pass/fail table */}
              <div className="mt-6 rounded-[14px] border border-hairline bg-surface shadow-soft overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowTable((prev) => !prev)}
                  aria-expanded={showTable}
                  aria-controls="proof-query-table"
                  className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left text-base font-semibold text-green-ink hover:bg-subtle cursor-pointer transition-colors"
                >
                  <span>
                    {showTable
                      ? 'Hide 20-query pass/fail table'
                      : 'Show details: view all 20 hand-labelled test queries'}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform duration-200 ${showTable ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                {showTable && (
                  <div id="proof-query-table" className="max-h-[520px] overflow-auto border-t border-hairline bg-surface">
                    <table className="font-body w-full text-left border-collapse text-[15px] sm:text-base">
                      <thead className="sticky top-0 z-10 bg-table-head border-b border-hairline text-muted">
                        <tr>
                          <th className="py-3 px-4 font-semibold">ID</th>
                          <th className="py-3 px-4 font-semibold">Test query</th>
                          <th className="py-3 px-4 font-semibold">Top match</th>
                          <th className="py-3 px-4 font-semibold">Excluded</th>
                          <th className="py-3 px-4 font-semibold">Hard rules</th>
                          <th className="py-3 px-4 font-semibold">Precision@5</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {evalReport.rows.map((row) => (
                          <tr key={row.id} className="hover:bg-canvas transition-colors">
                            <td className="py-3 px-4 font-semibold tabular-nums text-muted">
                              {row.id}
                            </td>
                            <td className="py-3 px-4 text-heading">{row.label}</td>
                            <td className="py-3 px-4 text-body">
                              {row.topMatchName}{' '}
                              <span className="tabular-nums font-semibold text-green-ink">
                                ({row.topMatchScore}%)
                              </span>
                            </td>
                            <td className="py-3 px-4 font-semibold tabular-nums text-muted">
                              {row.excludedCount}
                            </td>
                            <td className="py-3 px-4">
                              {row.constraintsValid ? (
                                <span className="inline-flex items-center gap-1 text-status-pass-ink font-semibold">
                                  <CheckCircle2 className="w-4 h-4 text-status-pass" strokeWidth={1.75} aria-hidden="true" />
                                  100% pass
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-status-fail-ink font-semibold">
                                  <XCircle className="w-4 h-4 text-status-fail" strokeWidth={1.75} aria-hidden="true" />
                                  Fail
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 tabular-nums font-semibold text-heading">
                              {row.precisionAt5}%
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                                  row.passed
                                    ? 'bg-brand text-surface'
                                    : 'bg-status-partial-tint text-status-partial-ink border border-status-partial/30'
                                }`}
                              >
                                {row.passed ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-surface" strokeWidth={1.75} aria-hidden="true" />
                                    Pass
                                  </>
                                ) : (
                                  <>
                                    <AlertTriangle className="w-3.5 h-3.5 text-status-partial" strokeWidth={1.75} aria-hidden="true" />
                                    Review
                                  </>
                                )}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </Reveal>
      </section>

      {/* SECTION 6: #trust — How we check a company is real */}
      <section
        id="trust"
        aria-labelledby="trust-heading"
        className="scroll-mt-20 border-t border-hairline bg-surface py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="eyebrow text-green-ink">
                Transparent trust score
              </p>
              <h2
                id="trust-heading"
                className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
              >
                How we check a company is real
              </h2>
              <p className="mt-3 font-body text-base sm:text-lg text-body leading-[1.6]">
                Every business gets a plain 0–100 trust score built from four observable facts:
                verified registration, years operating, complete profile details, and reply rate.
              </p>

              <button
                type="button"
                onClick={() => setShowFormula((prev) => !prev)}
                aria-expanded={showFormula}
                className="mt-4 inline-flex items-center gap-1.5 text-base font-semibold text-green-ink hover:underline underline-offset-4 cursor-pointer"
              >
                {showFormula ? 'Hide exact formula' : 'Show details: exact trust score formula'}
              </button>

              {showFormula && (
                <div className="mt-4 rounded-[10px] bg-subtle border border-hairline p-4 text-base text-heading space-y-1.5">
                  <p className="font-semibold">Trust Score (max 100) =</p>
                  <p className="tabular-nums">
                    • Registration verified: <strong>{TRUST_WEIGHTS.registrationVerified} pts</strong>
                  </p>
                  <p className="tabular-nums">
                    • Years active (capped at 10 yrs): up to <strong>{TRUST_WEIGHTS.yearsActive} pts</strong>
                  </p>
                  <p className="tabular-nums">
                    • Profile completeness: up to <strong>{TRUST_WEIGHTS.profileCompleteness} pts</strong>
                  </p>
                  <p className="tabular-nums">
                    • Enquiry response rate: up to <strong>{TRUST_WEIGHTS.responseRate} pts</strong>
                  </p>
                </div>
              )}

              <div className="mt-5 rounded-[10px] bg-subtle border border-hairline p-4 flex items-start gap-2.5 text-base text-body">
                <Info className="w-5 h-5 text-brand shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  Note: Community shops appear alongside 120 fictional sample profiles (labeled
                  &quot;Demo company&quot;). Newly added user shops show as &quot;Unverified&quot;
                  until verified.
                </span>
              </div>
            </div>

            {/* Interactive live trust breakdown */}
            <div className="lg:col-span-7 rounded-[14px] bg-surface border border-hairline shadow-soft p-6">
              {companiesLoading && !selectedCompany ? (
                <div className="py-10 text-center text-base text-muted">
                  Loading live company trust scores...
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-hairline">
                    <div>
                      <label htmlFor="trust-company-select" className="block text-base font-semibold text-muted">
                        Inspect trust breakdown for a live or demo company
                      </label>
                      <select
                        id="trust-company-select"
                        value={selectedCompany?.id || ''}
                        onChange={(e) => setSelectedCompanyId(e.target.value)}
                        className="mt-1.5 min-h-[48px] rounded-[10px] border border-input bg-surface px-3.5 py-2 text-base font-semibold text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                      >
                        {sampleCompanies.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.city}) — {c.demo ? 'Demo company' : c.verified ? 'Verified' : 'Unverified'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-3 rounded-[10px] bg-subtle border border-hairline px-4 py-3">
                      <ShieldCheck className="w-7 h-7 text-status-pass" strokeWidth={1.75} aria-hidden="true" />
                      <div>
                        <p className="font-heading text-[15px] font-semibold text-muted">Trust score</p>
                        <p className="font-body text-[24px] font-semibold tabular-nums text-heading">
                          {trustResult.score} / 100
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    {trustResult.breakdown.map((row) => (
                      <div key={row.key} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                          <span className="font-semibold text-heading">{row.label}</span>
                          <span className="font-body tabular-nums font-semibold text-green-ink">
                            {row.points} / {row.maxPoints} pts{' '}
                            <span className="font-normal text-muted">({row.valueText})</span>
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-brand-tint overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${Math.round((row.points / row.maxPoints) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

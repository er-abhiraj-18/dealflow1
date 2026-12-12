import React, { useState, useEffect } from 'react';
import { X, Flag, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const REPORT_REASONS = [
  'Fake or spam business listing',
  'Misleading capabilities or certifications',
  'Wrong contact or location details',
  'Suspicious or abusive messages',
];

export default function ReportShopModal() {
  const { reportTargetCompany, closeReportModal, submitShopReport, user } = useApp();
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    setSelectedReason(REPORT_REASONS[0]);
    setNotes('');
    setErrMsg('');
    setBusy(false);
  }, [reportTargetCompany?.id]);

  if (!reportTargetCompany) return null;

  const isOwnRecord = user?.uid && reportTargetCompany.ownerUid === user.uid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const combinedReason = notes.trim()
      ? `${selectedReason}: ${notes.trim()}`
      : selectedReason;

    if (combinedReason.trim().length < 3) {
      setErrMsg('Please choose or write a reason for reporting this shop.');
      return;
    }

    setErrMsg('');
    setBusy(true);
    try {
      await submitShopReport(reportTargetCompany, combinedReason);
    } catch (err) {
      setErrMsg(err?.message || 'Unable to submit report right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-shop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-[14px] bg-surface border border-hairline shadow-float overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-hairline bg-subtle">
          <div>
            <p className="eyebrow text-status-fail-ink flex items-center gap-1.5">
              <Flag strokeWidth={1.75} className="w-4 h-4 text-status-fail" aria-hidden="true" />
              Report listing
            </p>
            <h2
              id="report-shop-title"
              className="font-heading mt-1 text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading"
            >
              Report {reportTargetCompany.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeReportModal}
            aria-label="Close report dialog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] text-muted hover:bg-hairline/60 hover:text-heading cursor-pointer transition-colors"
          >
            <X strokeWidth={1.75} className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-base text-body">
            Reports help keep DealFlow clean for genuine Indian businesses. If 3 separate users
            report a shop, it is automatically paused (&quot;pending&quot;) for review.
          </p>

          {isOwnRecord && (
            <div className="rounded-[10px] bg-status-partial-tint border border-status-partial/25 px-4 py-3 flex items-start gap-2.5 text-base text-status-partial-ink">
              <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-partial-ink shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                This demo/shop record is currently associated with your account session. You can only
                report shops owned by other accounts; to remove your own shop, use &quot;My shop&quot;.
              </span>
            </div>
          )}

          {errMsg && (
            <div
              role="alert"
              className="rounded-[10px] bg-status-fail-tint border border-status-fail/25 px-4 py-3 flex items-start gap-2.5 text-base text-status-fail-ink"
            >
              <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errMsg}</span>
            </div>
          )}

          <fieldset className="space-y-2">
            <legend className="text-base font-semibold text-heading mb-1.5">
              Why are you reporting this shop?
            </legend>
            {REPORT_REASONS.map((reason) => {
              const selected = selectedReason === reason;
              return (
                <label
                  key={reason}
                  className={`flex items-center gap-3 rounded-[10px] border px-4 py-3 text-base text-heading cursor-pointer transition-colors ${
                    selected
                      ? 'border-brand bg-brand-tint/50 font-medium'
                      : 'border-input bg-surface hover:bg-subtle hover:border-brand/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    checked={selected}
                    onChange={() => setSelectedReason(reason)}
                    className="w-4 h-4 accent-brand"
                  />
                  <span>{reason}</span>
                </label>
              );
            })}
          </fieldset>

          <div>
            <label htmlFor="report-notes" className="block text-base font-semibold text-heading mb-1">
              Extra details (optional)
            </label>
            <textarea
              id="report-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share what looked wrong or misleading..."
              className={`w-full rounded-[10px] border bg-surface px-3.5 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                errMsg
                  ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                  : 'border-input focus:border-brand focus:ring-brand/15'
              }`}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeReportModal}
              className="font-heading min-h-[48px] px-4 py-2 rounded-[10px] border border-brand bg-surface text-[15px] sm:text-base font-semibold text-green-ink hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || isOwnRecord}
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2 rounded-[10px] bg-status-fail text-surface text-[15px] sm:text-base font-semibold hover:bg-status-fail-ink disabled:opacity-50 cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {busy ? (
                <>
                  <Loader2 strokeWidth={1.75} className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <>
                  <Flag strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                  Submit report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

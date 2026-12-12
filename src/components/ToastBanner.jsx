import React from 'react';
import { CheckCircle2, AlertCircle, Info, X, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastBanner() {
  const { toast, dismissToast, isOffline } = useApp();

  return (
    <>
      {isOffline && (
        <div
          role="status"
          className="bg-status-partial-tint border-b border-status-partial/25 text-status-partial-ink px-4 py-2.5 text-center text-base font-medium flex items-center justify-center gap-2"
        >
          <WifiOff strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink shrink-0" aria-hidden="true" />
          <span>
            You appear to be offline. Live matching still works on cached data, while saving new
            shops or messages needs an internet connection.
          </span>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)] rounded-[14px] border shadow-float px-4 py-3.5 flex items-start gap-3 bg-surface border-hairline"
        >
          {toast.type === 'success' && (
            <CheckCircle2 strokeWidth={1.75} className="w-5 h-5 text-status-pass shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {toast.type === 'error' && (
            <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {toast.type === 'info' && (
            <Info strokeWidth={1.75} className="w-5 h-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <p className="text-base font-medium text-heading flex-1">{toast.text}</p>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] text-muted hover:bg-subtle hover:text-heading cursor-pointer shrink-0 transition-colors"
          >
            <X strokeWidth={1.75} className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}

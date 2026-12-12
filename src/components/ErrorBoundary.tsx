import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Something unexpected happened while loading DealFlow.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        readable =
          parsed.error.includes('Missing or insufficient permissions')
            ? 'You do not have permission to view or change that record. Please sign in with the right account.'
            : parsed.error;
      }
    } catch {
      if (error?.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('DealFlow ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-heading flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-[14px] bg-surface border border-hairline shadow-float p-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-[12px] bg-status-fail-tint border border-status-fail/25 text-status-fail mx-auto">
              <AlertTriangle strokeWidth={1.75} className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-heading mt-4 text-[34px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
              We hit a snag
            </h1>
            <p className="mt-2 text-base text-body leading-[1.6]">
              {this.state.message}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                <RotateCcw strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                Back to DealFlow home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): State {
    return {hasError: true, message: error.message || 'An unexpected error occurred.'};
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#13151B] border border-[#262A34] p-8 rounded-sm">
            <p className="text-xs font-mono uppercase tracking-widest text-[#DC2626] mb-2">
              Notice
            </p>
            <h1 className="font-display text-2xl font-semibold mb-3 text-balance">
              Something interrupted the launcher view
            </h1>
            <p className="text-sm text-[#9CA3AF] leading-relaxed mb-6">
              We caught a runtime or database synchronization error. Reload the library to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors rounded-sm cursor-pointer"
            >
              Reload Catalog
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

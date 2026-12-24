import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[PULSE ErrorBoundary]', error, info.componentStack);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060913] text-[#F8FAFC] flex items-center justify-center p-6">
          <div className="glass-surface max-w-md w-full rounded-3xl p-7 text-center space-y-4 border border-[#FF4D6D]/35">
            <AlertTriangle className="w-10 h-10 text-[#FF4D6D] mx-auto" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[#94A3B8]">
              An unexpected interface error occurred. Reload to restore your session safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00F0FF] text-[#060913] font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

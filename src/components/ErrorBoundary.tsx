import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AZURE FINS ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error && parsed.operationType) {
          friendly = `Database access error during ${parsed.operationType}. Please ensure you are signed in as an authorized administrator.`;
        }
      } catch {
        if (this.state.message && this.state.message.length < 180) {
          friendly = this.state.message;
        }
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#030914] text-[#F0F7FF] px-6">
          <div className="glass-panel rounded-2xl p-8 max-w-md w-full text-center">
            <h2 className="font-display text-2xl font-semibold mb-3">
              Unable to load view
            </h2>
            <p className="text-sm text-[#9FC3E6] leading-relaxed mb-6">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A8CFF] hover:bg-[#2EA8FF] text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

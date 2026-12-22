import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { logNexusError } from '../../services/efadoNexusApi';

interface NexusErrorBoundaryProps {
  children: React.ReactNode;
}

interface NexusErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class NexusErrorBoundary extends React.Component<NexusErrorBoundaryProps, NexusErrorBoundaryState> {
  constructor(props: NexusErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): NexusErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected issue occurred in Nexus Hub.',
    };
  }

  componentDidCatch(error: Error) {
    void logNexusError('NexusErrorBoundary', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-md w-full rounded-3xl bg-white border border-amber-200 p-6 shadow-xl text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
            <h2 className="text-lg font-black text-[#0A1D4E]">Something paused in Nexus Hub</h2>
            <p className="text-xs text-slate-600">{this.state.message}</p>
            <p className="text-[11px] text-emerald-700 font-semibold">
              Your messages and Creator Vault remain safely saved. The issue has been logged.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Reload View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ArabCodeCamp render error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white p-6 text-[#1b1b32] dark:bg-[#0a0a23] dark:text-[#d0d0d5]">
          <div className="card-fcc max-w-md p-6 text-center">
            <AlertTriangle
              className="mx-auto mb-3 h-10 w-10 text-[#f1be32]"
              aria-hidden="true"
            />
            <h1 className="mb-2 text-xl font-bold">Terjadi Kesalahan Tampilan</h1>
            <p className="mb-4 text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Maaf, ada kendala saat memuat halaman ini. Progres belajar Anda tetap aman di
              browser.
            </p>
            {this.state.errorMessage && (
              <p className="mb-4 rounded-[4px] bg-[#f5f6f7] p-2 font-mono text-xs text-[#a41c1c] dark:bg-[#0a0a23] dark:text-[#f87171]">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              aria-label="Muat ulang halaman"
              className="btn-fcc-primary w-full"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

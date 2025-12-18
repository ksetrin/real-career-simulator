import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[ErrorBoundary] Uncaught rendering error:', error, errorInfo);
  }

  private handleReset = (): void => {
    try {
      localStorage.clear();
      window.location.hash = '';
      window.location.reload();
    } catch (e) {
      console.error('[ErrorBoundary] Failed to reset application storage:', e);
      window.location.reload();
    }
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#0d0f12] text-[#f3f4f6] px-6 py-12">
          <div className="w-full max-w-md rounded-2xl border border-[#ef4444]/20 bg-[#14181f]/80 p-8 shadow-2xl backdrop-blur-xl">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ef4444]/10 text-[#ef4444]">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-[#ef4444]">
              Критический сбой рендеринга
            </h1>
            <p className="mb-6 text-sm text-[#9ca3af] leading-relaxed">
              Произошла непредвиденная ошибка в интерфейсе. Это могло произойти из-за несовместимости данных модели или повреждения локального хранилища.
            </p>
            
            {this.state.error && (
              <div className="mb-6 max-h-32 overflow-y-auto rounded-lg bg-[#0d0f12] p-4 font-mono text-xs text-[#ef4444] border border-[#ef4444]/10">
                {this.state.error.name}: {this.state.error.message}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#ef4444] to-[#ea580c] px-5 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              Сбросить и вернуться в штаб
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

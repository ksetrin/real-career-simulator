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
        <div style={{
          display: 'flex', minHeight: '100vh', width: '100%', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-deepwell)',
          color: 'var(--ink-00)', padding: '48px 24px'
        }}>
          <div style={{
            width: '100%', maxWidth: '28rem', borderRadius: 'var(--r-lg)',
            border: '1px solid var(--rust-dim)', backgroundColor: 'var(--bg-01)',
            padding: '32px', boxShadow: '0 0 40px rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'
          }}>
            <div style={{
              marginBottom: '24px', display: 'flex', height: '64px', width: '64px',
              alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--r-lg)',
              backgroundColor: 'var(--rust-bed)', color: 'var(--rust)'
            }}>
              <svg style={{ height: '32px', width: '32px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 style={{
              marginBottom: '8px', fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em',
              color: 'var(--rust)', fontFamily: 'var(--font-display)'
            }}>
              Критический сбой рендеринга
            </h1>
            <p style={{
              marginBottom: '24px', fontSize: '14px', color: 'var(--ink-02)', lineHeight: 1.6,
              fontFamily: 'var(--font-sans)'
            }}>
              Произошла непредвиденная ошибка в интерфейсе. Это могло произойти из-за несовместимости данных модели или повреждения локального хранилища.
            </p>
            
            {this.state.error && (
              <div style={{
                marginBottom: '24px', maxHeight: '128px', overflowY: 'auto',
                borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-deepwell)',
                padding: '16px', fontFamily: 'var(--font-mono)', fontSize: '12px',
                color: 'var(--rust)', border: '1px solid var(--rust-dim)'
              }}>
                {this.state.error.name}: {this.state.error.message}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="cta-jumbo"
              style={{ width: '100%', justifyContent: 'center' }}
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

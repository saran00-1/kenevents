import { Component } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Keep silent in production; error state shown cleanly below
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-16 text-center text-ink">
          <div className="max-w-md rounded-[6px] border bg-surface p-8 sm:p-10" style={{ borderColor: 'var(--color-border)' }}>
            <div
              className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)' }}
            >
              <AlertCircle className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-3xl font-medium text-ink">Something interrupted this page</h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Your saved entries remain safe. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary mt-7"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

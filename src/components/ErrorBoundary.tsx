import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Mia She App Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-6 text-center text-[#1C1814]">
          <div className="max-w-md rounded-2xl border border-[#EAE3D8] bg-white p-8 shadow-sm">
            <h1 className="font-serif text-3xl font-medium">Something went wrong</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#665E54]">
              Please refresh the page to continue exploring Mia She Luxury Perfumes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 h-10 rounded-full bg-[#17120E] px-6 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

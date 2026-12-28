import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('KJapan UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbf8fa] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-3xl">
            ⚠️
          </div>
          <h1 className="text-xl font-black text-[#091426]">화면을 불러오는 중 오류가 발생했습니다</h1>
          <p className="text-sm text-gray-600 max-w-xs leading-relaxed">
            일시적인 오류입니다. 아래 버튼을 눌러 앱을 다시 불러와 주세요. 긴급 시 일본 119(구급/화재) · 110(경찰)으로 즉시 연락하세요.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-[#091426] text-white font-bold rounded-xl shadow-md hover:bg-[#15233a] cursor-pointer"
          >
            앱 다시 불러오기
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}


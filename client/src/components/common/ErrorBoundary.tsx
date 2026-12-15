import React from "react";

interface State { error: Error | null }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div dir="rtl" className="flex min-h-screen items-center justify-center bg-page px-6">
          <div className="w-full max-w-md rounded-[12px] border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
            <h1 className="text-xl font-bold text-foreground">حدث خطأ غير متوقع</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              تعذر عرض هذه الصفحة. جرّب إعادة التحميل، وإذا استمرت المشكلة تواصل مع الدعم.
            </p>
            <pre dir="ltr" className="mt-4 max-h-32 overflow-auto rounded-[8px] bg-muted p-3 text-left text-xs text-muted-foreground">
              {this.state.error.message}
            </pre>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="h-10 rounded-[8px] bg-primary px-4 text-sm font-medium text-white"
              >
                إعادة التحميل
              </button>
              <a
                href="/"
                className="flex h-10 items-center rounded-[8px] border border-border px-4 text-sm font-medium text-foreground"
              >
                الرئيسية
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

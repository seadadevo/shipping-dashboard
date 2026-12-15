import React from "react";

const PageLoader: React.FC<{ label?: string }> = ({ label = "جاري التحميل…" }) => (
  <div dir="rtl" className="flex min-h-[60vh] items-center justify-center bg-page">
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  </div>
);

export default PageLoader;

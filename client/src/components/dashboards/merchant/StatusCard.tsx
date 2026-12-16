export const StatusCard = ({ icon: Icon, title, count, iconColor }: any) => (
  <div className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
    <div className="flex items-start justify-between gap-2">
      <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
      <span className={`flex h-8 w-8 items-center justify-center rounded-[8px] bg-muted ${iconColor}`}>
        <Icon className="h-4 w-4" />
      </span>
    </div>
    <p className="num mt-3 text-[24px] font-bold leading-none text-foreground">{count}</p>
  </div>
);

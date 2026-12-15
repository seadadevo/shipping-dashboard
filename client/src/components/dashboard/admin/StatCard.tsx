import React from "react";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
	label: string;
	value: React.ReactNode;
	hint?: React.ReactNode;
	icon: LucideIcon;
	tone?: "default" | "warning" | "success";
	loading?: boolean;
}

const tones = {
	default: "bg-primary/10 text-primary",
	warning: "bg-orange/10 text-orange",
	success: "bg-success/10 text-success",
};

const StatCard: React.FC<StatCardProps> = ({ label, value, hint, icon: Icon, tone = "default", loading }) => (
	<div className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
		<div className="flex items-start justify-between gap-2">
			<p className="text-[13px] font-medium text-muted-foreground">{label}</p>
			<span className={`flex h-8 w-8 items-center justify-center rounded-[8px] ${tones[tone]}`}>
				<Icon className="h-4 w-4" />
			</span>
		</div>
		<p className="num mt-3 text-[24px] font-bold leading-none text-foreground">
			{loading ? <span className="inline-block h-6 w-16 animate-pulse rounded bg-muted" /> : value}
		</p>
		{hint && <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{hint}</p>}
	</div>
);

export default StatCard;

import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Clock, UserX } from "lucide-react";

interface PendingActionsProps {
	unassigned: number;
	stuck: number;
	pending: number;
	loading?: boolean;
}

const PendingActions: React.FC<PendingActionsProps> = ({ unassigned, stuck, pending, loading }) => {
	const rows = [
		{
			icon: UserX,
			label: "طلبات بدون مندوب",
			value: unassigned,
			href: "/order-management",
			tone: "text-orange",
		},
		{
			icon: AlertTriangle,
			label: "طلبات مفتوحة أكثر من 14 يومًا",
			value: stuck,
			href: "/order-management",
			tone: "text-destructive",
		},
		{
			icon: Clock,
			label: "طلبات في قائمة الانتظار",
			value: pending,
			href: "/order-management",
			tone: "text-muted-foreground",
		},
	];

	return (
		<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
			<h2 className="text-[15px] font-semibold text-foreground">يحتاج متابعة</h2>
			<p className="mt-1 text-[12px] text-muted-foreground">حالات مفتوحة تحتاج إجراء من فريق التشغيل</p>

			<ul className="mt-4 space-y-2">
				{rows.map(({ icon: Icon, label, value, href, tone }) => (
					<li key={label}>
						<Link
							to={href}
							className="flex items-center gap-3 rounded-[8px] border border-border px-3 py-2.5 transition-colors hover:bg-page"
						>
							<Icon className={`h-4 w-4 ${tone}`} />
							<span className="flex-1 text-[13px] text-foreground">{label}</span>
							<span className="num text-[14px] font-bold text-foreground">
								{loading ? "…" : value}
							</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
};

export default PendingActions;

import React from "react";

interface StatusBreakdownProps {
	data: { key: string; label: string; color: string; count: number }[];
	total: number;
	loading?: boolean;
}

const StatusBreakdown: React.FC<StatusBreakdownProps> = ({ data, total, loading }) => (
	<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
		<h2 className="text-[15px] font-semibold text-foreground">الطلبات حسب الحالة</h2>
		<p className="mt-1 text-[12px] text-muted-foreground">توزيع كل الطلبات المسجلة في النظام</p>

		{loading ? (
			<div className="mt-5 space-y-3">
				{[0, 1, 2, 3].map((row) => (
					<div key={row} className="h-8 animate-pulse rounded bg-muted" />
				))}
			</div>
		) : total === 0 ? (
			<p className="mt-6 text-center text-[13px] text-muted-foreground">لا توجد طلبات بعد.</p>
		) : (
			<>
				<div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
					{data.map((item) => (
						<span
							key={item.key}
							style={{ width: `${(item.count / total) * 100}%`, backgroundColor: item.color }}
						/>
					))}
				</div>
				<ul className="mt-5 space-y-3">
					{data.map((item) => (
						<li key={item.key} className="flex items-center gap-2 text-[13px]">
							<span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
							<span className="text-foreground">{item.label}</span>
							<span className="num mr-auto font-semibold text-foreground">{item.count}</span>
							<span className="num w-10 text-left text-[12px] text-muted-foreground">
								{Math.round((item.count / total) * 100)}%
							</span>
						</li>
					))}
				</ul>
			</>
		)}
	</div>
);

export default StatusBreakdown;

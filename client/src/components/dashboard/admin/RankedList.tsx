import React from "react";

interface RankedListProps {
	title: string;
	subtitle?: string;
	items: { name: string; value: string; meta?: string }[];
	emptyText: string;
	loading?: boolean;
}

const RankedList: React.FC<RankedListProps> = ({ title, subtitle, items, emptyText, loading }) => (
	<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
		<h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
		{subtitle && <p className="mt-1 text-[12px] text-muted-foreground">{subtitle}</p>}

		{loading ? (
			<div className="mt-4 space-y-2">
				{[0, 1, 2].map((row) => (
					<div key={row} className="h-9 animate-pulse rounded bg-muted" />
				))}
			</div>
		) : items.length === 0 ? (
			<p className="mt-6 text-center text-[13px] text-muted-foreground">{emptyText}</p>
		) : (
			<ol className="mt-4 space-y-1">
				{items.map((item, index) => (
					<li
						key={`${item.name}-${index}`}
						className="flex items-center gap-3 rounded-[8px] px-2 py-2 hover:bg-page"
					>
						<span className="num flex h-6 w-6 items-center justify-center rounded-[6px] bg-muted text-[11px] font-semibold text-muted-foreground">
							{index + 1}
						</span>
						<div className="min-w-0 flex-1">
							<p className="truncate text-[13px] font-medium text-foreground">{item.name}</p>
							{item.meta && <p className="truncate text-[11px] text-muted-foreground">{item.meta}</p>}
						</div>
						<span className="num text-[13px] font-semibold text-foreground">{item.value}</span>
					</li>
				))}
			</ol>
		)}
	</div>
);

export default RankedList;

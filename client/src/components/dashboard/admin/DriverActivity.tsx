import React from "react";

interface DriverActivityProps {
	drivers: { name: string; delivered: number; active: number; total: number }[];
	loading?: boolean;
}

const DriverActivity: React.FC<DriverActivityProps> = ({ drivers, loading }) => (
	<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
		<h2 className="text-[15px] font-semibold text-foreground">حركة المناديب</h2>
		<p className="mt-1 text-[12px] text-muted-foreground">عدد الشحنات المسندة لكل مندوب</p>

		{loading ? (
			<div className="mt-4 space-y-2">
				{[0, 1, 2].map((row) => (
					<div key={row} className="h-9 animate-pulse rounded bg-muted" />
				))}
			</div>
		) : drivers.length === 0 ? (
			<p className="mt-6 text-center text-[13px] text-muted-foreground">لم تُسند شحنات لمناديب بعد.</p>
		) : (
			<ul className="mt-4 space-y-3">
				{drivers.map((driver) => {
					const max = Math.max(...drivers.map((item) => item.total), 1);
					return (
						<li key={driver.name}>
							<div className="flex items-center justify-between text-[13px]">
								<span className="truncate font-medium text-foreground">{driver.name}</span>
								<span className="num text-[12px] text-muted-foreground">
									{driver.delivered} مسلّمة · {driver.active} جارية
								</span>
							</div>
							<div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-muted">
								<span
									className="bg-success"
									style={{ width: `${(driver.delivered / max) * 100}%` }}
								/>
								<span
									className="bg-primary"
									style={{ width: `${(driver.active / max) * 100}%` }}
								/>
							</div>
						</li>
					);
				})}
			</ul>
		)}
	</div>
);

export default DriverActivity;

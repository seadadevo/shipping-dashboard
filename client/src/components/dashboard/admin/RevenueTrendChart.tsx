import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DayPoint } from "../../../hooks/useAdminDashboardData";

const RevenueTrendChart: React.FC<{ data: DayPoint[]; loading?: boolean }> = ({ data, loading }) => {
	const total = data.reduce((sum, point) => sum + point.revenue, 0);
	const hasData = total > 0;

	return (
		<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
			<div className="flex items-start justify-between gap-3">
				<div>
					<h2 className="text-[15px] font-semibold text-foreground">الإيرادات خلال 30 يومًا</h2>
					<p className="mt-1 text-[12px] text-muted-foreground">قيمة الطلبات المسلَّمة يوميًا</p>
				</div>
				<span className="num rounded-[8px] bg-success/10 px-2.5 py-1 text-[12px] font-medium text-success">
					{total.toLocaleString("en-US")} جنيه
				</span>
			</div>

			<div className="mt-5 h-[200px]" dir="ltr">
				{loading ? (
					<div className="h-full animate-pulse rounded-[8px] bg-muted" />
				) : !hasData ? (
					<div className="flex h-full items-center justify-center text-center text-[13px] text-muted-foreground">
						لا توجد إيرادات مسجلة في آخر 30 يومًا.
					</div>
				) : (
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
							<CartesianGrid strokeDasharray="4 4" stroke="#E5E7EB" vertical={false} />
							<XAxis
								dataKey="label"
								interval={4}
								tick={{ fontSize: 11, fill: "#64748B", fontFamily: "Inter" }}
								axisLine={false}
								tickLine={false}
							/>
							<YAxis
								tick={{ fontSize: 11, fill: "#64748B", fontFamily: "Inter" }}
								axisLine={false}
								tickLine={false}
							/>
							<Tooltip
								contentStyle={{
									borderRadius: 12,
									border: "1px solid #E5E7EB",
									fontFamily: "IBM Plex Sans Arabic",
									fontSize: 12,
								}}
								labelFormatter={(_label, payload) =>
									payload?.[0]?.payload?.fullLabel ?? String(_label)
								}
								formatter={(value: number) => [`${value.toLocaleString("en-US")} جنيه`, "الإيرادات"]}
							/>
							<Bar dataKey="revenue" fill="#0B1F3A" radius={[4, 4, 0, 0]} maxBarSize={14} />
						</BarChart>
					</ResponsiveContainer>
				)}
			</div>
		</div>
	);
};

export default RevenueTrendChart;

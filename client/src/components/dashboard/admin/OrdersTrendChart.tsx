import React from "react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import type { DayPoint } from "../../../hooks/useAdminDashboardData";

const OrdersTrendChart: React.FC<{ data: DayPoint[]; loading?: boolean }> = ({ data, loading }) => {
	const hasData = data.some((point) => point.orders > 0);

	return (
		<div className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
			<div className="flex items-start justify-between gap-3">
				<div>
					<h2 className="text-[15px] font-semibold text-foreground">الطلبات خلال آخر 7 أيام</h2>
					<p className="mt-1 text-[12px] text-muted-foreground">عدد الطلبات المسجلة يوميًا</p>
				</div>
				<span className="num rounded-[8px] bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-primary">
					{data.reduce((total, point) => total + point.orders, 0)} طلب
				</span>
			</div>

			<div className="mt-5 h-[240px]" dir="ltr">
				{loading ? (
					<div className="h-full animate-pulse rounded-[8px] bg-muted" />
				) : !hasData ? (
					<div className="flex h-full flex-col items-center justify-center gap-2 text-center">
						<p className="text-[13px] font-medium text-foreground">لا توجد طلبات في آخر 7 أيام</p>
						<p className="text-[12px] text-muted-foreground">ستظهر البيانات هنا بمجرد تسجيل أول طلب.</p>
					</div>
				) : (
					<ResponsiveContainer width="100%" height="100%">
						<AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
							<defs>
								<linearGradient id="ordersFill" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stopColor="#2563EB" stopOpacity={0.18} />
									<stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
								</linearGradient>
							</defs>
							<CartesianGrid strokeDasharray="4 4" stroke="#E5E7EB" vertical={false} />
							<XAxis
								dataKey="label"
								tick={{ fontSize: 12, fill: "#64748B", fontFamily: "IBM Plex Sans Arabic" }}
								axisLine={false}
								tickLine={false}
							/>
							<YAxis
								allowDecimals={false}
								domain={[0, "dataMax + 1"]}
								tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Inter" }}
								axisLine={false}
								tickLine={false}
							/>
							<Tooltip
								contentStyle={{
									borderRadius: 12,
									border: "1px solid #E5E7EB",
									boxShadow: "0 4px 16px -2px rgb(15 23 42 / 0.08)",
									fontFamily: "IBM Plex Sans Arabic",
									fontSize: 12,
								}}
								labelFormatter={(_label, payload) =>
									payload?.[0]?.payload?.fullLabel ?? String(_label)
								}
								formatter={(value: number) => [`${value} طلب`, "الطلبات"]}
							/>
							<Area
								type="monotone"
								dataKey="orders"
								stroke="#2563EB"
								strokeWidth={2.5}
								fill="url(#ordersFill)"
								dot={{ r: 3.5, fill: "#2563EB", strokeWidth: 0 }}
								activeDot={{ r: 5 }}
								isAnimationActive={false}
							/>
						</AreaChart>
					</ResponsiveContainer>
				)}
			</div>
		</div>
	);
};

export default OrdersTrendChart;

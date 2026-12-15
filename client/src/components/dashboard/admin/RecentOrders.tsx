import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { Order } from "../../../types";
import { statusColor, statusLabel } from "../../../hooks/useAdminDashboardData";

const formatDate = (value: string) => {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "—";
	return date.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
};

const RecentOrders: React.FC<{ orders: Order[]; loading?: boolean }> = ({ orders, loading }) => (
	<div className="rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
		<div className="flex items-center justify-between border-b border-border px-5 py-4">
			<div>
				<h2 className="text-[15px] font-semibold text-foreground">أحدث الطلبات</h2>
				<p className="mt-1 text-[12px] text-muted-foreground">آخر الطلبات المسجلة في النظام</p>
			</div>
			<Link
				to="/order-management"
				className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
			>
				كل الطلبات
				<ArrowLeft className="h-3.5 w-3.5" />
			</Link>
		</div>

		{loading ? (
			<div className="space-y-2 p-4">
				{[0, 1, 2, 3].map((row) => (
					<div key={row} className="h-10 animate-pulse rounded bg-muted" />
				))}
			</div>
		) : orders.length === 0 ? (
			<p className="p-8 text-center text-[13px] text-muted-foreground">لا توجد طلبات مسجلة بعد.</p>
		) : (
			<div className="overflow-x-auto">
				<table className="w-full text-right">
					<thead>
						<tr className="text-[12px] text-muted-foreground">
							<th className="px-4 py-2 font-medium">العميل</th>
							<th className="px-4 py-2 font-medium">المدينة</th>
							<th className="px-4 py-2 font-medium">الحالة</th>
							<th className="px-4 py-2 font-medium">التاريخ</th>
						</tr>
					</thead>
					<tbody>
						{orders.map((order) => (
							<tr key={order._id} className="border-t border-border text-[13px]">
								<td className="px-4 py-3 font-medium text-foreground">{order.customerName}</td>
								<td className="px-4 py-3 text-muted-foreground">{order.city || order.governorate || "—"}</td>
								<td className="px-4 py-3">
									<span
										className="rounded-[8px] px-2 py-1 text-[11px] font-medium"
										style={{
											backgroundColor: `${statusColor(order.status)}18`,
											color: statusColor(order.status),
										}}
									>
										{statusLabel(order.status)}
									</span>
								</td>
								<td className="num px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		)}
	</div>
);

export default RecentOrders;

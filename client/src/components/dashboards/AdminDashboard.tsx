import React, { useState } from "react";
import { DollarSign, FileBarChart, Package, RefreshCw, Clock, Users } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useAdminDashboardData } from "../../hooks/useAdminDashboardData";
import StatCard from "../dashboard/admin/StatCard";
import OrdersTrendChart from "../dashboard/admin/OrdersTrendChart";
import RevenueTrendChart from "../dashboard/admin/RevenueTrendChart";
import StatusBreakdown from "../dashboard/admin/StatusBreakdown";
import RankedList from "../dashboard/admin/RankedList";
import DriverActivity from "../dashboard/admin/DriverActivity";
import RecentOrders from "../dashboard/admin/RecentOrders";
import PendingActions from "../dashboard/admin/PendingActions";
import ReportDialog from "../dashboard/admin/ReportDialog";

const AdminDashboard: React.FC = () => {
	const { user } = useAuth();
	const [reportOpen, setReportOpen] = useState(false);
	const {
		loading,
		error,
		orders,
		users,
		stats,
		week,
		month,
		byStatus,
		topCities,
		topMerchants,
		drivers,
		recent,
		needsAttention,
		reload,
	} = useAdminDashboardData();

	const greeting = user?.fullName ? `أهلاً ${user.fullName}` : "لوحة تحكم المدير";

	return (
		<div className="space-y-5">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h1 className="text-[28px] font-bold leading-tight text-foreground">{greeting}</h1>
					<p className="mt-1 text-[13px] text-muted-foreground">
						نظرة شاملة على الطلبات والمناديب والإيرادات اليوم.
					</p>
				</div>

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={reload}
						aria-label="تحديث البيانات"
						className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-surface text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
					>
						<RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
					</button>
					<button
						type="button"
						onClick={() => setReportOpen(true)}
						className="flex h-10 items-center gap-2 rounded-[8px] bg-primary px-4 text-[13px] font-semibold text-white shadow-[var(--shadow-card)] transition-colors hover:bg-primary/90"
					>
						<FileBarChart className="h-4 w-4" />
						إنشاء تقرير
					</button>
				</div>
			</div>

			{error && (
				<div className="rounded-[12px] border border-destructive/25 bg-destructive/5 px-4 py-3 text-[13px] text-destructive">
					{error}
				</div>
			)}

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
				<StatCard
					label="طلبات اليوم"
					value={stats.ordersToday}
					icon={Package}
					loading={loading}
					hint={`${stats.total} طلب في النظام`}
				/>
				<StatCard
					label="قيد الانتظار"
					value={stats.pending}
					icon={Clock}
					tone="warning"
					loading={loading}
					hint={`${stats.stuck} مفتوح أكثر من 14 يومًا`}
				/>
				<StatCard
					label="إيرادات اليوم"
					value={`${stats.revenueToday.toLocaleString("en-US")} جنيه`}
					icon={DollarSign}
					tone="success"
					loading={loading}
					hint={`${stats.delivered} طلب مسلَّم`}
				/>
				<StatCard
					label="المستخدمون"
					value={stats.users}
					icon={Users}
					loading={loading}
					hint="حسابات مسجلة في النظام"
				/>
			</div>

			<div className="grid gap-4 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<OrdersTrendChart data={week} loading={loading} />
				</div>
				<StatusBreakdown data={byStatus} total={stats.total} loading={loading} />
			</div>

			<div className="grid gap-4 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<RevenueTrendChart data={month} loading={loading} />
				</div>
				<PendingActions
					unassigned={needsAttention.unassigned}
					stuck={needsAttention.stuck}
					pending={needsAttention.pending}
					loading={loading}
				/>
			</div>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				<RankedList
					title="أكثر المدن طلبًا"
					subtitle="حسب عدد الطلبات المسجلة"
					items={topCities.map((city) => ({ name: city.name, value: `${city.count}` }))}
					emptyText="لا توجد مدن مسجلة بعد."
					loading={loading}
				/>
				<RankedList
					title="أكثر التجار نشاطًا"
					subtitle="حسب عدد الطلبات"
					items={topMerchants.map((merchant) => ({
						name: merchant.name,
						value: `${merchant.count}`,
						meta: `${merchant.revenue.toLocaleString("en-US")} جنيه`,
					}))}
					emptyText="لا توجد طلبات من تجار بعد."
					loading={loading}
				/>
				<DriverActivity drivers={drivers} loading={loading} />
			</div>

			<RecentOrders orders={recent} loading={loading} />

			<ReportDialog open={reportOpen} onOpenChange={setReportOpen} orders={orders} users={users} />
		</div>
	);
};

export default AdminDashboard;

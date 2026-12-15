import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import type { GetOrdersResponse, Order, User } from "../types";

const ARABIC_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// The API stores statuses with these exact (already human-readable) values.
export const STATUS_META: Record<string, { label: string; color: string }> = {
	"pending": { label: "قيد الانتظار", color: "#64748B" },
	"processing": { label: "قيد المعالجة", color: "#F59E0B" },
	"on the way": { label: "في الطريق", color: "#2563EB" },
	"delivered": { label: "تم التسليم", color: "#16A34A" },
	"cancelled": { label: "ملغي", color: "#DC2626" },
};

export const statusLabel = (status?: string) =>
	STATUS_META[(status ?? "").toLowerCase()]?.label ?? status ?? "غير محدد";

export const statusColor = (status?: string) =>
	STATUS_META[(status ?? "").toLowerCase()]?.color ?? "#64748B";

const startOfDay = (date: Date) => {
	const copy = new Date(date);
	copy.setHours(0, 0, 0, 0);
	return copy;
};

const dayKey = (date: Date) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const personName = (value: Order["createdBy"] | Order["assignedDriver"] | undefined) => {
	if (!value) return null;
	if (typeof value === "string") return null;
	const name = (value as User).fullName;
	return name && name.trim() ? name.trim() : null;
};

export interface DayPoint {
	key: string;
	label: string;
	fullLabel: string;
	orders: number;
	revenue: number;
}

export interface AdminDashboardData {
	loading: boolean;
	error: string | null;
	orders: Order[];
	users: User[];
	stats: {
		ordersToday: number;
		pending: number;
		stuck: number;
		revenueToday: number;
		delivered: number;
		total: number;
		users: number;
	};
	week: DayPoint[];
	month: DayPoint[];
	byStatus: { key: string; label: string; color: string; count: number }[];
	topCities: { name: string; count: number }[];
	topMerchants: { name: string; count: number; revenue: number }[];
	drivers: { name: string; delivered: number; active: number; total: number }[];
	recent: Order[];
	needsAttention: { unassigned: number; stuck: number; pending: number };
	reload: () => void;
}

export function useAdminDashboardData(): AdminDashboardData {
	const [orders, setOrders] = useState<Order[]>([]);
	const [users, setUsers] = useState<User[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [reloadToken, setReloadToken] = useState(0);

	const reload = useCallback(() => setReloadToken((value) => value + 1), []);

	useEffect(() => {
		let cancelled = false;

		const load = async () => {
			setLoading(true);
			setError(null);
			try {
				const [ordersRes, usersRes] = await Promise.all([
					api.get<GetOrdersResponse>("/api/orders?limit=1000"),
					api.get("/api/users?limit=1000").catch(() => null),
				]);
				if (cancelled) return;

				const list = ordersRes.data?.data?.orders ?? [];
				setOrders(Array.isArray(list) ? list : []);

				const usersList = usersRes?.data?.data?.users ?? usersRes?.data ?? [];
				setUsers(Array.isArray(usersList) ? usersList : []);
			} catch (err) {
				console.error("تعذر تحميل بيانات لوحة التحكم", err);
				if (!cancelled) setError("تعذر تحميل بيانات لوحة التحكم. حاول تحديث الصفحة.");
			} finally {
				if (!cancelled) setLoading(false);
			}
		};

		load();
		return () => {
			cancelled = true;
		};
	}, [reloadToken]);

	const data = useMemo(() => {
		const today = startOfDay(new Date());

		const buildSeries = (days: number): DayPoint[] => {
			const buckets = new Map<string, DayPoint>();
			for (let index = days - 1; index >= 0; index -= 1) {
				const date = new Date(today);
				date.setDate(today.getDate() - index);
				buckets.set(dayKey(date), {
					key: dayKey(date),
					label: days <= 7 ? ARABIC_DAYS[date.getDay()] : String(date.getDate()),
					fullLabel: date.toLocaleDateString("ar-EG", { day: "numeric", month: "long" }),
					orders: 0,
					revenue: 0,
				});
			}

			orders.forEach((order) => {
				const created = new Date(order.createdAt);
				if (Number.isNaN(created.getTime())) return;
				const bucket = buckets.get(dayKey(created));
				if (!bucket) return;
				bucket.orders += 1;
				bucket.revenue += Number(order.orderCost) || 0;
			});

			return Array.from(buckets.values());
		};

		const week = buildSeries(7);
		const month = buildSeries(30);

		const statusCounts = new Map<string, number>();
		orders.forEach((order) => {
			const key = (order.status ?? "pending").toLowerCase();
			statusCounts.set(key, (statusCounts.get(key) ?? 0) + 1);
		});
		const byStatus = Array.from(statusCounts.entries())
			.map(([key, count]) => ({
				key,
				count,
				label: STATUS_META[key]?.label ?? key,
				color: STATUS_META[key]?.color ?? "#64748B",
			}))
			.sort((a, b) => b.count - a.count);

		const cityCounts = new Map<string, number>();
		orders.forEach((order) => {
			const name = order.city?.trim() || order.governorate?.trim() || "غير محدد";
			cityCounts.set(name, (cityCounts.get(name) ?? 0) + 1);
		});
		const topCities = Array.from(cityCounts.entries())
			.map(([name, count]) => ({ name, count }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 5);

		const merchantTotals = new Map<string, { count: number; revenue: number }>();
		orders.forEach((order) => {
			const name = personName(order.createdBy) ?? "غير محدد";
			const current = merchantTotals.get(name) ?? { count: 0, revenue: 0 };
			current.count += 1;
			current.revenue += Number(order.orderCost) || 0;
			merchantTotals.set(name, current);
		});
		const topMerchants = Array.from(merchantTotals.entries())
			.map(([name, value]) => ({ name, ...value }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 5);

		const userNames = new Map<string, string>();
		users.forEach((entry) => {
			if (entry?._id && entry.fullName) userNames.set(entry._id, entry.fullName);
		});

		const driverTotals = new Map<string, { delivered: number; active: number; total: number }>();
		orders.forEach((order) => {
			const assigned = order.assignedDriver;
			const name =
				personName(assigned) ??
				(typeof assigned === "string" ? userNames.get(assigned) ?? null : null);
			if (!name) return;
			const current = driverTotals.get(name) ?? { delivered: 0, active: 0, total: 0 };
			current.total += 1;
			const status = (order.status ?? "").toLowerCase();
			if (status === "delivered") current.delivered += 1;
			else if (status !== "cancelled") current.active += 1;
			driverTotals.set(name, current);
		});
		const drivers = Array.from(driverTotals.entries())
			.map(([name, value]) => ({ name, ...value }))
			.sort((a, b) => b.total - a.total)
			.slice(0, 6);

		const recent = [...orders]
			.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
			.slice(0, 6);

		const todayStamp = today.getTime();
		let ordersToday = 0;
		let revenueToday = 0;
		let delivered = 0;
		let pending = 0;
		let stuck = 0;
		let unassigned = 0;

		orders.forEach((order) => {
			const created = new Date(order.createdAt);
			const status = (order.status ?? "").toLowerCase();

			if (!Number.isNaN(created.getTime()) && startOfDay(created).getTime() === todayStamp) {
				ordersToday += 1;
			}
			if (status === "delivered") {
				delivered += 1;
				const updated = new Date(order.updatedAt ?? order.createdAt);
				if (!Number.isNaN(updated.getTime()) && startOfDay(updated).getTime() === todayStamp) {
					revenueToday += Number(order.orderCost) || 0;
				}
			}
			if (status === "pending") {
				pending += 1;
				if (!order.assignedDriver) unassigned += 1;
			}
			const isOpen = status !== "delivered" && status !== "cancelled";
			if (isOpen && !Number.isNaN(created.getTime())) {
				const ageDays = (todayStamp - startOfDay(created).getTime()) / 86400000;
				if (ageDays >= 14) stuck += 1;
			}
		});

		return {
			week,
			month,
			byStatus,
			topCities,
			topMerchants,
			drivers,
			recent,
			stats: {
				ordersToday,
				pending,
				stuck,
				revenueToday,
				delivered,
				total: orders.length,
				users: users.length,
			},
			needsAttention: { unassigned, stuck, pending },
		};
	}, [orders, users]);

	return { loading, error, orders, users, reload, ...data };
}

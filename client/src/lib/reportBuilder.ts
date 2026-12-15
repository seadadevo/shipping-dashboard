import type { Order, User } from "../types";
import { statusLabel } from "../hooks/useAdminDashboardData";

export type ReportRange = { from: string; to: string };

export const filterByRange = (orders: Order[], range: ReportRange): Order[] => {
	const from = range.from ? new Date(`${range.from}T00:00:00`) : null;
	const to = range.to ? new Date(`${range.to}T23:59:59`) : null;

	return orders.filter((order) => {
		const created = new Date(order.createdAt);
		if (Number.isNaN(created.getTime())) return false;
		if (from && created < from) return false;
		if (to && created > to) return false;
		return true;
	});
};

const download = (filename: string, content: string, mime: string) => {
	const blob = new Blob([`\uFEFF${content}`], { type: `${mime};charset=utf-8` });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
};

export const downloadOrdersCsv = (orders: Order[], range: ReportRange) => {
	const header = [
		"رقم الطلب",
		"العميل",
		"الهاتف",
		"المحافظة",
		"المدينة",
		"نوع الشحن",
		"الوزن",
		"التكلفة",
		"الحالة",
		"تاريخ الإنشاء",
	];

	const rows = orders.map((order) => [
		order.orderNumber ?? order._id.slice(-6),
		order.customerName,
		order.customerPhone1,
		order.governorate,
		order.city,
		order.shippingType,
		String(order.totalWeight ?? ""),
		String(order.orderCost ?? ""),
		statusLabel(order.status),
		new Date(order.createdAt).toLocaleString("ar-EG"),
	]);

	const csv = [header, ...rows]
		.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
		.join("\n");

	download(`flash-line-orders-${range.from || "all"}-${range.to || "today"}.csv`, csv, "text/csv");
};

export const downloadUsersCsv = (users: User[]) => {
	const header = ["الاسم", "البريد", "الهاتف", "الدور", "المتجر"];
	const rows = users.map((user) => [
		user.fullName ?? "",
		user.email ?? "",
		user.phone ?? "",
		user.userType ?? "",
		user.storeName ?? "",
	]);
	const csv = [header, ...rows]
		.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
		.join("\n");
	download(`flash-line-users-${Date.now()}.csv`, csv, "text/csv");
};

export const printOrdersReport = (
	orders: Order[],
	range: ReportRange,
	summary: { label: string; value: string }[]
) => {
	const rows = orders
		.map(
			(order) => `<tr>
				<td>${order.orderNumber ?? order._id.slice(-6)}</td>
				<td>${order.customerName}</td>
				<td>${order.city || order.governorate || "—"}</td>
				<td>${statusLabel(order.status)}</td>
				<td>${order.orderCost ?? 0}</td>
				<td>${new Date(order.createdAt).toLocaleDateString("ar-EG")}</td>
			</tr>`
		)
		.join("");

	const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
		<title>تقرير الطلبات</title>
		<style>
			body{font-family:'IBM Plex Sans Arabic',Tahoma,sans-serif;padding:24px;color:#0F172A}
			h1{font-size:20px;margin:0 0 4px}
			p.meta{color:#64748B;font-size:12px;margin:0 0 16px}
			.summary{display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap}
			.summary div{border:1px solid #E5E7EB;border-radius:8px;padding:8px 12px;font-size:12px}
			.summary strong{display:block;font-size:16px}
			table{width:100%;border-collapse:collapse;font-size:12px}
			th,td{border-bottom:1px solid #E5E7EB;padding:8px;text-align:right}
			th{background:#F7F8FA;color:#64748B;font-weight:600}
		</style></head><body>
		<h1>Flash Line — تقرير الطلبات</h1>
		<p class="meta">الفترة: ${range.from || "البداية"} إلى ${range.to || "اليوم"} · عدد الطلبات: ${orders.length}</p>
		<div class="summary">${summary
			.map((item) => `<div>${item.label}<strong>${item.value}</strong></div>`)
			.join("")}</div>
		<table><thead><tr><th>الطلب</th><th>العميل</th><th>المدينة</th><th>الحالة</th><th>التكلفة</th><th>التاريخ</th></tr></thead>
		<tbody>${rows}</tbody></table>
		</body></html>`;

	const frame = document.createElement("iframe");
	frame.style.position = "fixed";
	frame.style.right = "-10000px";
	frame.style.width = "800px";
	frame.style.height = "600px";
	document.body.appendChild(frame);
	const doc = frame.contentWindow?.document;
	if (!doc) return;
	doc.open();
	doc.write(html);
	doc.close();
	frame.onload = () => {
		frame.contentWindow?.focus();
		frame.contentWindow?.print();
		setTimeout(() => frame.remove(), 1000);
	};
};

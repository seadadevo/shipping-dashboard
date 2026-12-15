import React, { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import type { Order, User } from "../../../types";
import {
	downloadOrdersCsv,
	downloadUsersCsv,
	filterByRange,
	printOrdersReport,
	type ReportRange,
} from "../../../lib/reportBuilder";


interface ReportDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	orders: Order[];
	users: User[];
}

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const defaultRange = (): ReportRange => {
	const to = new Date();
	const from = new Date();
	from.setDate(to.getDate() - 30);
	return { from: isoDate(from), to: isoDate(to) };
};

const ReportDialog: React.FC<ReportDialogProps> = ({ open, onOpenChange, orders, users }) => {
	const [range, setRange] = useState<ReportRange>(defaultRange);
	const [kind, setKind] = useState<"orders" | "users">("orders");

	const filtered = useMemo(() => filterByRange(orders, range), [orders, range]);

	const revenue = filtered.reduce((sum, order) => sum + (Number(order.orderCost) || 0), 0);
	const delivered = filtered.filter((order) => (order.status ?? "").toLowerCase() === "delivered").length;

	const exportCsv = () => {
		if (kind === "users") downloadUsersCsv(users);
		else downloadOrdersCsv(filtered, range);
		onOpenChange(false);
	};

	const exportPdf = () => {
		printOrdersReport(filtered, range, [
			{ label: "عدد الطلبات", value: String(filtered.length) },
			{ label: "تم تسليمها", value: String(delivered) },
			{ label: "إجمالي القيمة", value: `${revenue.toLocaleString("en-US")} جنيه` },
		]);
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent dir="rtl" className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>إنشاء تقرير</DialogTitle>
					<DialogDescription>
						اختر نوع التقرير والفترة الزمنية، ثم نزّله كملف أو اطبعه.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-5">
					<div>
						<p className="mb-2 text-[13px] font-medium text-foreground">نوع التقرير</p>
						<div className="grid grid-cols-2 gap-2">
							{[
								{ id: "orders" as const, label: "تقرير الطلبات" },
								{ id: "users" as const, label: "تقرير المستخدمين" },
							].map((option) => (
								<button
									key={option.id}
									type="button"
									onClick={() => setKind(option.id)}
									className={`rounded-[8px] border px-3 py-2 text-[13px] transition-colors ${
										kind === option.id
											? "border-primary bg-primary/5 font-medium text-primary"
											: "border-border text-foreground hover:bg-muted"
									}`}
								>
									{option.label}
								</button>
							))}
						</div>
					</div>

					{kind === "orders" && (
						<div className="grid grid-cols-2 gap-3">
							<label className="block">
								<span className="mb-1.5 block text-[13px] font-medium text-foreground">من تاريخ</span>
								<Input
									type="date"
									value={range.from}
									onChange={(event) => setRange((prev) => ({ ...prev, from: event.target.value }))}
								/>
							</label>
							<label className="block">
								<span className="mb-1.5 block text-[13px] font-medium text-foreground">إلى تاريخ</span>
								<Input
									type="date"
									value={range.to}
									onChange={(event) => setRange((prev) => ({ ...prev, to: event.target.value }))}
								/>
							</label>
						</div>
					)}

					{kind === "orders" && (
						<div className="grid grid-cols-3 gap-2 rounded-[12px] border border-border bg-page p-3 text-center">
							<div>
								<p className="text-[11px] text-muted-foreground">الطلبات</p>
								<p className="num text-[15px] font-bold text-foreground">{filtered.length}</p>
							</div>
							<div>
								<p className="text-[11px] text-muted-foreground">مسلّمة</p>
								<p className="num text-[15px] font-bold text-success">{delivered}</p>
							</div>
							<div>
								<p className="text-[11px] text-muted-foreground">القيمة</p>
								<p className="num text-[15px] font-bold text-foreground">
									{revenue.toLocaleString("en-US")}
								</p>
							</div>
						</div>
					)}

					{kind === "orders" && filtered.length === 0 && (
						<p className="rounded-[8px] bg-orange/10 px-3 py-2 text-[12px] text-orange">
							لا توجد طلبات في هذه الفترة. غيّر التاريخ أو اختر تقرير المستخدمين.
						</p>
					)}
				</div>

				<DialogFooter className="flex-col gap-2 sm:flex-row">
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						إلغاء
					</Button>
					<Button
						variant="outline"
						onClick={exportPdf}
						disabled={kind === "orders" && filtered.length === 0}
					>
						<Printer className="ml-2 h-4 w-4" />
						طباعة / PDF
					</Button>
					<Button onClick={exportCsv}>
						<Download className="ml-2 h-4 w-4" />
						تنزيل CSV
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default ReportDialog;

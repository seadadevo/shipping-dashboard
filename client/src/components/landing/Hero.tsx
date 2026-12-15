import React from "react";
import { ArrowLeft, CheckCircle2, PackageCheck, Truck, Warehouse } from "lucide-react";

const Hero: React.FC = () => (
	<section className="relative overflow-hidden bg-page">
		<div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-6 py-14 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
			<div>
				<span
					className="fl-enter inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground"
					style={{ "--enter-delay": "0ms" } as React.CSSProperties}
				>
					<span className="h-1.5 w-1.5 rounded-full bg-orange" />
					نظام إدارة الشحن والتوصيل
				</span>

				<h1
					className="fl-enter mt-5 text-[28px] font-bold leading-[1.25] text-foreground md:text-[40px]"
					style={{ "--enter-delay": "80ms" } as React.CSSProperties}
				>
					شحن منظّم من أول طلب
					<br />
					لحد باب العميل
				</h1>

				<p
					className="fl-enter mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground"
					style={{ "--enter-delay": "160ms" } as React.CSSProperties}
				>
					Flash Line يجمع الطلبات والمناديب والمناطق ورسوم الشحن في لوحة واحدة، مع تتبّع واضح لكل
					شحنة وصلاحيات منفصلة للمدير والموظف والتاجر والمندوب.
				</p>

				<div
					className="fl-enter mt-8 flex flex-col gap-3 sm:flex-row"
					style={{ "--enter-delay": "240ms" } as React.CSSProperties}
				>
					<a
						href="/login"
						className="flex h-11 items-center justify-center gap-2 rounded-[12px] bg-primary px-6 text-sm font-semibold text-white shadow-[var(--shadow-card)] transition-all duration-200 hover:bg-blue-700 hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						تسجيل الدخول
						<ArrowLeft className="h-4 w-4" />
					</a>
					<a
						href="#how"
						className="flex h-11 items-center justify-center rounded-[12px] border border-border bg-surface px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						شاهد كيف يعمل
					</a>
				</div>

				<ul
					className="fl-enter mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted-foreground"
					style={{ "--enter-delay": "320ms" } as React.CSSProperties}
				>
					{["تتبّع لحظي لكل شحنة", "رسوم تُحسب تلقائيًا", "أربع لوحات حسب الدور"].map((item) => (
						<li key={item} className="flex items-center gap-1.5">
							<CheckCircle2 className="h-4 w-4 text-success" />
							{item}
						</li>
					))}
				</ul>
			</div>

			<div
				className="fl-fade relative"
				style={{ "--enter-delay": "120ms" } as React.CSSProperties}
			>
				<div className="relative overflow-hidden rounded-[12px] border border-border shadow-[var(--shadow-raised)]">
					<img
						src="/images/warehouse-pallets.webp"
						alt="مستودع شحن كبير بأرفف تخزين ومنصات تحميل ومعدات رفع"
						className="fl-slow-zoom h-[300px] w-full object-cover md:h-[420px]"
						loading="eager"
						decoding="async"
					/>
					<div className="absolute inset-0 bg-navy/25" />

					{/* signature motion: route drawn across the photo */}
					<svg
						viewBox="0 0 600 420"
						className="absolute inset-0 h-full w-full"
						aria-hidden="true"
						preserveAspectRatio="none"
					>
						<path
							d="M70 330 C 170 300, 200 200, 300 190 S 460 140, 520 80"
							fill="none"
							stroke="#FFFFFF"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeDasharray="7 9"
							className="fl-route-line"
							style={{ "--fl-path-length": "620" } as React.CSSProperties}
						/>
						<circle cx="70" cy="330" r="6" fill="#FFFFFF" />
						<circle cx="300" cy="190" r="6" fill="#FFFFFF" />
						<circle cx="520" cy="80" r="6" fill="#FFFFFF" />
					</svg>

					<div className="absolute bottom-4 right-4 left-4 flex items-center justify-between rounded-[8px] bg-surface/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur">
						<div className="flex items-center gap-2.5">
							<span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary/10">
								<PackageCheck className="h-4 w-4 text-primary" />
							</span>
							<div>
								<p className="text-[13px] font-semibold text-foreground">شحنة قيد التوصيل</p>
								<p className="num text-[11px] text-muted-foreground" dir="ltr">#FL-2026-0184</p>
							</div>
						</div>
						<span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
							في الطريق
						</span>
					</div>
				</div>

				<div className="mt-3 flex items-center gap-4 rounded-[12px] border border-border bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
					{[
						{ Icon: Warehouse, label: "استلام" },
						{ Icon: Truck, label: "توصيل" },
						{ Icon: PackageCheck, label: "تسليم" },
					].map(({ Icon, label }, index) => (
						<div key={label} className="flex flex-1 items-center gap-2">
							<span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-muted">
								<Icon className="h-4 w-4 text-foreground" />
							</span>
							<span className="text-[13px] font-medium text-foreground">{label}</span>
							{index < 2 && <span className="mr-auto h-px flex-1 bg-border" />}
						</div>
					))}
				</div>
			</div>
		</div>
	</section>
);

export default Hero;

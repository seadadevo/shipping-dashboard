import React from "react";
import { Check } from "lucide-react";

const PLANS = [
	{
		name: "الأساسي",
		for: "لمتاجر صغيرة تبدأ الشحن",
		features: ["حتى 200 شحنة شهريًا", "حساب المدير والتاجر", "تتبّع حالة الطلبات"],
		highlighted: false,
	},
	{
		name: "الاحترافي",
		for: "لفرق تشغيل متوسطة",
		features: ["شحنات غير محدودة", "كل الأدوار الأربعة", "إدارة المناطق والرسوم", "تقارير الأداء"],
		highlighted: true,
	},
	{
		name: "مخصص",
		for: "لشركات الشحن الكبيرة",
		features: ["ربط بأنظمتك الحالية", "صلاحيات متقدمة", "دعم مخصص"],
		highlighted: false,
	},
];

const Pricing: React.FC = () => (
	<section id="pricing" className="bg-page py-16 lg:py-20">
		<div className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
			<div className="max-w-2xl" data-reveal>
				<h2 className="text-[18px] font-semibold text-foreground md:text-[22px]">
					باقات تناسب حجم شغلك
				</h2>
				<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
					الأسعار تُحدَّد حسب عدد الشحنات وعدد المستخدمين. تواصل معنا ونرسل لك عرضًا واضحًا.
				</p>
			</div>

			<div className="mt-10 grid gap-4 md:grid-cols-3">
				{PLANS.map((plan, index) => (
					<div
						key={plan.name}
						data-reveal
						style={{ "--reveal-delay": `${index * 70}ms` } as React.CSSProperties}
						className={`fl-lift flex flex-col rounded-[12px] border bg-surface p-6 ${
							plan.highlighted
								? "border-primary shadow-[var(--shadow-raised)]"
								: "border-border shadow-[var(--shadow-card)]"
						}`}
					>
						{plan.highlighted && (
							<span className="mb-3 w-fit rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
								الأكثر استخدامًا
							</span>
						)}
						<h3 className="text-[16px] font-semibold text-foreground">{plan.name}</h3>
						<p className="mt-1 text-[13px] text-muted-foreground">{plan.for}</p>

						<p className="num mt-5 text-[20px] font-bold text-foreground">عرض سعر مخصص</p>

						<ul className="mt-5 flex-1 space-y-2.5">
							{plan.features.map((feature) => (
								<li key={feature} className="flex items-start gap-2 text-[13px] text-foreground">
									<Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
									{feature}
								</li>
							))}
						</ul>

						<a
							href="#contact"
							className={`mt-6 flex h-10 items-center justify-center rounded-[8px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
								plan.highlighted
									? "bg-primary text-white hover:bg-blue-700"
									: "border border-border text-foreground hover:bg-muted"
							}`}
						>
							تواصل معنا
						</a>
					</div>
				))}
			</div>
		</div>
	</section>
);

export default Pricing;

import React from "react";

const STEPS = [
	{
		title: "أنشئ الطلب",
		body: "أدخل بيانات المستلم والمنطقة والوزن ونوع الشحن، والنظام يحسب الرسوم فورًا.",
	},
	{
		title: "أسنِده لمندوب",
		body: "اختر المندوب حسب منطقته وحمولته، ويظهر الطلب في قائمة توصيلاته.",
	},
	{
		title: "تابع حتى التسليم",
		body: "كل تحديث للحالة ينعكس على لوحة المدير وعلى صفحة التاجر في نفس اللحظة.",
	},
];

const HowItWorks: React.FC = () => (
	<section id="how" className="bg-page py-16 lg:py-20">
		<div className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
			<div className="max-w-2xl" data-reveal>
				<h2 className="text-[18px] font-semibold text-foreground md:text-[22px]">
					ثلاث خطوات من الطلب للتسليم
				</h2>
				<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
					دورة العمل نفسها التي يستخدمها الفريق يوميًا، بدون خطوات يدوية خارج النظام.
				</p>
			</div>

			<ol className="mt-10 grid gap-4 md:grid-cols-3">
				{STEPS.map((step, index) => (
					<li
						key={step.title}
						data-reveal
						style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}
						className="relative rounded-[12px] border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
					>
						<span className="num flex h-9 w-9 items-center justify-center rounded-[8px] bg-navy text-sm font-semibold text-white">
							{String(index + 1).padStart(2, "0")}
						</span>
						<h3 className="mt-4 text-[15px] font-semibold text-foreground">{step.title}</h3>
						<p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
					</li>
				))}
			</ol>
		</div>
	</section>
);

export default HowItWorks;

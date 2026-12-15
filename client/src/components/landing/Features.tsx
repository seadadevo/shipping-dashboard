import React from "react";
import { BarChart3, MapPinned, Package, ShieldCheck, Truck, Wallet } from "lucide-react";

const FEATURES = [
	{
		icon: Package,
		title: "إدارة الطلبات",
		body: "إنشاء الطلب وتحديث حالته خطوة بخطوة، مع سجل كامل لكل تغيير يحدث عليه.",
	},
	{
		icon: Truck,
		title: "توزيع المناديب",
		body: "إسناد الشحنات للمندوب المناسب ومتابعة حمولته اليومية من نفس الشاشة.",
	},
	{
		icon: MapPinned,
		title: "المناطق والمدن",
		body: "تغطية المحافظات والمدن مع رسوم منفصلة لكل منطقة وضوابط للأوزان.",
	},
	{
		icon: Wallet,
		title: "حساب الرسوم",
		body: "رسوم الشحن تُحسب تلقائيًا حسب النوع والوزن والمنطقة قبل تأكيد الطلب.",
	},
	{
		icon: ShieldCheck,
		title: "صلاحيات حسب الدور",
		body: "كل مستخدم يرى ما يخصه فقط: المدير والموظف والتاجر والمندوب.",
	},
	{
		icon: BarChart3,
		title: "تقارير ومؤشرات",
		body: "أعداد الشحنات وحالاتها وأداء المناديب في لوحة واحدة قابلة للمتابعة.",
	},
];

const Features: React.FC = () => (
	<section id="features" className="border-y border-border bg-surface py-16 lg:py-20">
		<div className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
			<div className="max-w-2xl" data-reveal>
				<h2 className="text-[18px] font-semibold text-foreground md:text-[22px]">
					كل ما تحتاجه لإدارة الشحن في مكان واحد
				</h2>
				<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
					بدل ما تتوزع البيانات بين ملفات ورسائل، كل شيء داخل النظام: الطلب، المندوب، المنطقة،
					والرسوم.
				</p>
			</div>

			<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{FEATURES.map(({ icon: Icon, title, body }, index) => (
					<article
						key={title}
						data-reveal
						style={{ "--reveal-delay": `${index * 60}ms` } as React.CSSProperties}
						className="fl-lift rounded-[12px] border border-border bg-surface p-5 hover:shadow-[var(--shadow-raised)]"
					>
						<span className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-primary/10">
							<Icon className="h-5 w-5 text-primary" />
						</span>
						<h3 className="mt-4 text-[15px] font-semibold text-foreground">{title}</h3>
						<p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
					</article>
				))}
			</div>
		</div>
	</section>
);

export default Features;

import React from "react";
import { Facebook, Instagram, Linkedin, Mail, Phone, Moon, Sun } from "lucide-react";
import { useTheme } from "../ui/theme-provider";

export const CONTACT = {
	phone: "+20 115 163 7325",
	phoneHref: "tel:+201151637325",
	email: "ahmedmagdee04@gmail.com",
};

const COLUMNS = [
	{
		title: "المنتج",
		links: [
			{ label: "المزايا", href: "#features" },
			{ label: "كيف يعمل", href: "#how" },
			{ label: "الأسعار", href: "#pricing" },
			{ label: "تسجيل الدخول", href: "/login" },
		],
	},
	{
		title: "الشركات",
		links: [
			{ label: "عن Flash Line", href: "#about" },
			{ label: "الشركاء", href: "#contact" },
			{ label: "الوظائف", href: "#contact" },
			{ label: "المدونة", href: "#" },
		],
	},
	{
		title: "الدعم",
		links: [
			{ label: "تواصل معنا", href: "#contact" },
			{ label: "الأسئلة الشائعة", href: "#how" },
			{ label: "دليل الاستخدام", href: "#how" },
			{ label: "حالة النظام", href: "#" },
		],
	},
	{
		title: "قانوني",
		links: [
			{ label: "سياسة الخصوصية", href: "#" },
			{ label: "شروط الاستخدام", href: "#" },
			{ label: "سياسة الاسترداد", href: "#" },
			{ label: "ملفات تعريف الارتباط", href: "#" },
		],
	},
];

const LandingFooter: React.FC = () => {
	const { theme, setTheme } = useTheme();
	const isDark = theme === "dark";

	return (
		<footer className="bg-navy text-white">
			<div className="mx-auto w-full max-w-[1200px] px-6 py-16 lg:px-8">
				<div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
					<div>
						<a href="/" className="flex items-center gap-2.5" aria-label="Flash Line">
							<img src="/dark-logo.png" alt="Flash Line" className="h-9 w-auto" />
							<span className="text-lg font-bold">Flash Line</span>
						</a>
						<p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
							نظام إدارة شحن وتوصيل يجمع الطلبات والمناديب والمناطق ورسوم الشحن في لوحة واحدة
							واضحة، من استلام الطلب حتى تسليمه للعميل.
						</p>

						<div className="mt-6 space-y-3 text-sm">
							<a
								href={CONTACT.phoneHref}
								className="flex items-center gap-2.5 text-white/80 transition-colors hover:text-white"
							>
								<Phone className="h-4 w-4 text-white/50" />
								<span className="num" dir="ltr">{CONTACT.phone}</span>
							</a>
							<a
								href={`mailto:${CONTACT.email}`}
								className="flex items-center gap-2.5 text-white/80 transition-colors hover:text-white"
							>
								<Mail className="h-4 w-4 text-white/50" />
								<span dir="ltr">{CONTACT.email}</span>
							</a>
						</div>

						<div className="mt-6 flex items-center gap-2">
							{[
								{ Icon: Facebook, label: "فيسبوك" },
								{ Icon: Instagram, label: "إنستجرام" },
								{ Icon: Linkedin, label: "لينكدإن" },
							].map(({ Icon, label }) => (
								<a
									key={label}
									href="#"
									aria-label={label}
									className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
								>
									<Icon className="h-4 w-4" />
								</a>
							))}
						</div>
					</div>

					{COLUMNS.map((column) => (
						<div key={column.title}>
							<h3 className="text-sm font-semibold text-white">{column.title}</h3>
							<ul className="mt-4 space-y-3">
								{column.links.map((link) => (
									<li key={link.label}>
										<a
											href={link.href}
											className="text-sm text-white/60 transition-colors hover:text-white"
										>
											{link.label}
										</a>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>

				<div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
					<p className="text-xs text-white/50">
						© <span className="num">2026</span> Flash Line. جميع الحقوق محفوظة.
					</p>

					<div className="flex items-center gap-3">
						<div className="flex items-center rounded-[8px] border border-white/15 p-0.5 text-xs">
							<span className="rounded-[6px] bg-white/10 px-2.5 py-1 font-medium text-white">
								العربية
							</span>
							<span
								aria-disabled="true"
								title="الإنجليزية غير متاحة بعد"
								className="cursor-not-allowed px-2.5 py-1 text-white/40"
							>
								English
							</span>
						</div>

						<button
							type="button"
							onClick={() => setTheme(isDark ? "light" : "dark")}
							aria-label={isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
							className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
						>
							{isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
						</button>
					</div>
				</div>
			</div>
		</footer>
	);
};

export default LandingFooter;

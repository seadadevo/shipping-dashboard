import React, { useState } from "react";
import { Menu, X, ArrowLeft } from "lucide-react";
import { useScrolled } from "../../hooks/useLandingMotion";
import { useTheme } from "../ui/theme-provider";

const NAV = [
	{ label: "المزايا", href: "#features" },
	{ label: "كيف يعمل", href: "#how" },
	{ label: "الأسعار", href: "#pricing" },
	{ label: "تواصل", href: "#contact" },
];

const LandingHeader: React.FC = () => {
	const scrolled = useScrolled(8);
	const { theme } = useTheme();
	const [open, setOpen] = useState(false);

	return (
		<header
			className={`sticky top-0 z-40 border-b bg-surface/95 backdrop-blur transition-shadow duration-200 ${
				scrolled ? "border-border shadow-[var(--shadow-card)]" : "border-transparent"
			}`}
		>
			<div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-4 px-6 lg:px-8">
				<a href="/" className="flex items-center gap-2.5" aria-label="Flash Line">
					<img
						src={theme === "dark" ? "/dark-logo.png" : "/light-logo.png"}
						alt="Flash Line"
						className="h-8 w-auto"
					/>
					<span className="text-[17px] font-bold text-foreground">Flash Line</span>
				</a>

				<nav className="mr-8 hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
					{NAV.map((item) => (
						<a
							key={item.href}
							href={item.href}
							className="rounded-[8px] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						>
							{item.label}
						</a>
					))}
				</nav>

				<div className="mr-auto hidden items-center gap-3 md:flex">
					<a
						href="#contact"
						className="flex h-10 items-center rounded-[8px] border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						تواصل معنا
					</a>
					<a
						href="/login"
						className="flex h-10 items-center gap-1.5 rounded-[8px] bg-primary px-4 text-sm font-semibold text-white shadow-[var(--shadow-card)] transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						تسجيل الدخول
						<ArrowLeft className="h-4 w-4" />
					</a>
				</div>

				<button
					type="button"
					onClick={() => setOpen((value) => !value)}
					aria-expanded={open}
					aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
					className="mr-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-border text-foreground md:hidden"
				>
					{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
				</button>
			</div>

			{open && (
				<div className="border-t border-border bg-surface px-6 py-4 md:hidden">
					<nav className="flex flex-col" aria-label="التنقل الرئيسي للجوال">
						{NAV.map((item) => (
							<a
								key={item.href}
								href={item.href}
								onClick={() => setOpen(false)}
								className="rounded-[8px] px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
							>
								{item.label}
							</a>
						))}
					</nav>
					<div className="mt-3 flex flex-col gap-2">
						<a
							href="/login"
							className="flex h-11 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-white"
						>
							تسجيل الدخول
						</a>
						<a
							href="#contact"
							onClick={() => setOpen(false)}
							className="flex h-11 items-center justify-center rounded-[8px] border border-border text-sm font-medium text-foreground"
						>
							تواصل معنا
						</a>
					</div>
				</div>
			)}
		</header>
	);
};

export default LandingHeader;

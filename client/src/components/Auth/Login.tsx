import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, Package, Truck, MapPin } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import api from "../../lib/api";
import { useTheme } from "../ui/theme-provider";
import type { ApiError, LoginResponse } from "../../types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

const HIGHLIGHTS = [
	{ icon: Truck, text: "تتبّع كل شحنة من الاستلام حتى التسليم" },
	{ icon: MapPin, text: "تغطية المدن والقرى مع رسوم واضحة لكل منطقة" },
	{ icon: Package, text: "لوحة واحدة للمدير والموظف والتاجر والمندوب" },
];

const Login: React.FC = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [hint, setHint] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const { login, user } = useAuth();
	const { theme } = useTheme();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const nextPath = searchParams.get("next");
	const target = nextPath && nextPath.startsWith("/") ? nextPath : "/";

	useEffect(() => {
		if (user) navigate(target, { replace: true });
	}, [user, target, navigate]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError(null);

		try {
			const response = await api.post<LoginResponse>("/api/v1/auth/login", {
				email: email.trim(),
				password,
			});

			const { user } = response.data.data;
			const { token } = response.data;

			login(user, token);
			navigate(target, { replace: true });
		} catch (err) {
			const apiError = err as ApiError;
			const message = apiError.response?.data?.message;

			setError(
				message && message.includes("البريد")
					? "بيانات الدخول غير صحيحة. تحقق من البريد الإلكتروني وكلمة المرور."
					: message || "تعذر تسجيل الدخول، حاول مرة أخرى."
			);
			setLoading(false);
		}
	};

	return (
		<div dir="rtl" className="min-h-screen bg-page">
			<div className="grid min-h-screen lg:grid-cols-2">
				{/* Photo panel - right side in RTL */}
				<aside className="relative hidden overflow-hidden lg:block">
					<img
						src="/images/warehouse-pallets.webp"
						alt="مستودع شحن بأرفف تخزين ومنصات بضائع جاهزة للتوزيع"
						className="absolute inset-0 h-full w-full object-cover"
						style={{ objectPosition: "60% 55%" }}
						fetchPriority="high"
					/>
					<div className="absolute inset-0 bg-navy/80" />
					<div className="absolute inset-0 bg-gradient-to-l from-navy/80 via-navy/40 to-transparent" />
					<div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
						<div className="flex items-center gap-3">
							<img src="/dark-logo.png" alt="Flash Line" className="h-9 w-auto" />
							<span className="text-lg font-semibold">Flash Line</span>
						</div>

						<div className="max-w-sm">
							<h2 className="text-2xl font-bold leading-snug text-white">
								شحن منظم من أول طلب لحد باب العميل.
							</h2>
							<ul className="mt-6 space-y-4 text-sm text-white/85">
								{HIGHLIGHTS.map(({ icon: Icon, text }) => (
									<li key={text} className="flex items-start gap-3">
										<span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-white/15">
											<Icon className="h-4 w-4 text-white" />
										</span>
										<span className="leading-relaxed">{text}</span>
									</li>
								))}
							</ul>
						</div>

						<p className="text-xs text-white/50">
							Flash Line — نظام إدارة الشحن والتوصيل
						</p>
					</div>
				</aside>

				{/* Form panel - left side in RTL */}
				<div className="flex flex-col">
					<header className="flex items-center justify-between px-6 py-6 sm:px-10">
						<a href="/" className="flex items-center gap-2 lg:hidden">
							<img
								src={theme === "dark" ? "/dark-logo.png" : "/light-logo.png"}
								alt="Flash Line"
								className="h-8 w-auto"
							/>
						</a>
						<a
							href="/"
							className="mr-auto inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:mr-0"
						>
							<ArrowLeft className="h-4 w-4 rotate-180" />
							العودة للرئيسية
						</a>
					</header>

					<main className="flex flex-1 items-center justify-center px-6 pb-10 sm:px-10">
						<div className="w-full max-w-[400px]">
							<h1 className="text-[28px] font-bold leading-tight text-foreground">
								تسجيل الدخول
							</h1>
							<p className="mt-2 text-sm text-muted-foreground">
								أدخل بيانات حسابك للوصول إلى لوحة التحكم.
							</p>

							{error && (
								<div
									role="alert"
									className="mt-6 flex items-start gap-2 rounded-[8px] border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
								>
									<AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
									<span>{error}</span>
								</div>
							)}

							<form onSubmit={handleSubmit} className="mt-7 space-y-5">
								<div className="space-y-2">
									<label
										htmlFor="email"
										className="block text-sm font-medium text-foreground"
									>
										البريد الإلكتروني
									</label>
									<div className="relative">
										<Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
										<Input
											id="email"
											type="email"
											inputMode="email"
											autoComplete="email"
											dir="ltr"
											placeholder="name@example.com"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
											className="h-11 rounded-[12px] pr-10 text-left num focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
											required
										/>
									</div>
								</div>

								<div className="space-y-2">
									<div className="flex items-center justify-between gap-2">
										<label
											htmlFor="password"
											className="block text-sm font-medium text-foreground"
										>
											كلمة المرور
										</label>
										<button
											type="button"
											onClick={() =>
												setHint("تواصل مع مدير النظام لإعادة تعيين كلمة المرور.")
											}
											className="rounded-[4px] text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
										>
											نسيت كلمة المرور؟
										</button>
									</div>
									<div className="relative">
										<Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
										<Input
											id="password"
											type={showPassword ? "text" : "password"}
											autoComplete="current-password"
											dir="ltr"
											placeholder="••••••••"
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											className="h-11 rounded-[12px] px-10 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
											required
										/>
										<button
											type="button"
											onClick={() => setShowPassword((visible) => !visible)}
											aria-label={
												showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
											}
											className="absolute left-2 top-1/2 -translate-y-1/2 rounded-[8px] p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											{showPassword ? (
												<EyeOff className="h-4 w-4" />
											) : (
												<Eye className="h-4 w-4" />
											)}
										</button>
									</div>
								</div>

								<Button
									type="submit"
									disabled={loading}
									className="h-11 w-full rounded-[12px] bg-primary text-white shadow-[var(--shadow-card)] transition-all duration-200 ease-out hover:bg-blue-700 hover:shadow-[var(--shadow-raised)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
								>
									{loading ? (
										<>
											<Loader2 className="ml-2 h-4 w-4 animate-spin" />
											جاري تسجيل الدخول…
										</>
									) : (
										"تسجيل الدخول"
									)}
								</Button>
							</form>

							{hint && (
								<p className="mt-4 text-center text-xs text-muted-foreground">
									{hint}
								</p>
							)}
						</div>
					</main>

					<footer className="px-6 pb-8 text-center text-xs text-muted-foreground sm:px-10">
						Flash Line — نظام إدارة الشحن والتوصيل
					</footer>
				</div>
			</div>
		</div>
	);
};

export default Login;

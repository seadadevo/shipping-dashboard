import React, { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import api from "../../lib/api";
import { useTheme } from "../ui/theme-provider";
import type { ApiError, LoginResponse } from "../../types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

const Login: React.FC = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [hint, setHint] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();
	const { theme } = useTheme();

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
		} catch (err) {
			const apiError = err as ApiError;
			const message = apiError.response?.data?.message;

			setError(
				message && message.includes("البريد")
					? "بيانات الدخول غير صحيحة"
					: message || "تعذر تسجيل الدخول، حاول مرة أخرى."
			);
			setLoading(false);
		}
	};

	return (
		<div
			dir="rtl"
			className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10"
		>
			<div className="w-full max-w-[420px]">
				<div className="rounded-2xl border border-border bg-card px-6 py-8 shadow-sm sm:px-8">
					<div className="flex flex-col items-center text-center">
						<img
							src={theme === "dark" ? "/dark-logo.png" : "/light-logo.png"}
							alt="Flash Line"
							className="h-10 w-auto"
						/>
						<h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground">
							مرحباً بعودتك
						</h1>
						<p className="mt-2 text-sm text-muted-foreground">
							سجّل الدخول لمتابعة طلباتك وشحناتك.
						</p>
					</div>

					{error && (
						<div
							role="alert"
							className="mt-6 flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
						>
							<AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
							<span>{error}</span>
						</div>
					)}

					<form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
									className="h-11 pr-10 text-left"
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
									className="text-xs font-medium text-primary hover:underline"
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
									className="h-11 px-10 text-left"
									required
								/>
								<button
									type="button"
									onClick={() => setShowPassword((visible) => !visible)}
									aria-label={
										showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
									}
									className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground"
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
							className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-70"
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

				<p className="mt-6 text-center text-xs text-muted-foreground">
					Flash Line — نظام إدارة الشحن
				</p>
			</div>
		</div>
	);
};

export default Login;

import React, { useEffect, useState } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Header from "./Header";
import Sidebar from "./Sidebar";

const DashboardLayout: React.FC = () => {
	const { user, logout } = useAuth();
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const { pathname } = useLocation();

	// Close the mobile drawer whenever the route changes.
	useEffect(() => {
		setSidebarOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!sidebarOpen) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") setSidebarOpen(false);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [sidebarOpen]);

	if (!user) {
		logout();
		return <Navigate to="/login" replace />;
	}

	return (
		<div className="flex h-screen bg-page" dir="rtl">
			{/* Sidebar: fixed column on desktop, drawer on mobile */}
			<div className="hidden lg:block">
				<Sidebar userRole={user.userType} userName={user.fullName} onLogout={logout} />
			</div>

			{sidebarOpen && (
				<div className="fixed inset-0 z-50 lg:hidden">
					<button
						type="button"
						aria-label="إغلاق القائمة"
						onClick={() => setSidebarOpen(false)}
						className="absolute inset-0 bg-navy/50"
					/>
					<div className="absolute inset-y-0 right-0 shadow-[var(--shadow-raised)]">
						<div className="relative h-full">
							<button
								type="button"
								onClick={() => setSidebarOpen(false)}
								aria-label="إغلاق القائمة"
								className="absolute left-3 top-4 z-10 rounded-[8px] p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
							>
								<X className="h-4 w-4" />
							</button>
							<Sidebar
								userRole={user.userType}
								userName={user.fullName}
								onNavigate={() => setSidebarOpen(false)}
								onLogout={logout}
							/>
						</div>
					</div>
				</div>
			)}

			<div className="flex min-w-0 flex-1 flex-col overflow-hidden">
				<Header
					user={user}
					onLogout={logout}
					onToggleSidebar={() => setSidebarOpen(true)}
				/>

				<main className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-6">
					<div className="mx-auto w-full max-w-[1400px]">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
};

export default DashboardLayout;

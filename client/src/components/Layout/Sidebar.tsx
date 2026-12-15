import React from "react";
import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import { navigationByRole, roleLabels, type UserRole } from "../../constants/navigation";

interface SidebarProps {
	userRole: UserRole;
	userName?: string;
	onNavigate?: () => void;
	onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole, userName, onNavigate, onLogout }) => {
	const groups = navigationByRole[userRole];

	return (
		<aside className="flex h-full w-[260px] flex-col bg-navy text-white">
			<div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
				<img src="/dark-logo.png" alt="Flash Line" className="h-8 w-auto" />
				<span className="text-[15px] font-bold">Flash Line</span>
			</div>

			<nav className="flex-1 overflow-y-auto px-3 py-4">
				{groups.map((group) => (
					<div key={group.id} className="mb-5 last:mb-0">
						<p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wide text-white/35">
							{group.label}
						</p>
						<ul className="space-y-0.5">
							{group.items.map((item) => {
								const Icon = item.icon;
								return (
									<li key={item.id}>
										<NavLink
											to={item.path}
											onClick={onNavigate}
											className={({ isActive }) =>
												`group flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] transition-colors ${
													isActive
														? "bg-sidebar-accent font-semibold text-white"
														: "text-white/70 hover:bg-sidebar-accent/60 hover:text-white"
												}`
											}
										>
											{({ isActive }) => (
												<>
													<span
														className={`h-4 w-0.5 rounded-full ${
															isActive ? "bg-primary" : "bg-transparent"
														}`}
													/>
													<Icon
														className={`h-[18px] w-[18px] ${
															isActive ? "text-primary" : "text-white/45 group-hover:text-white/70"
														}`}
													/>
													<span>{item.label}</span>
												</>
											)}
										</NavLink>
									</li>
								);
							})}
						</ul>
					</div>
				))}
			</nav>

			<div className="border-t border-sidebar-border p-3">
				<div className="flex items-center gap-2.5 rounded-[8px] px-2 py-2">
					<div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold">
						{(userName ?? roleLabels[userRole]).charAt(0)}
					</div>
					<div className="min-w-0 flex-1">
						<p className="truncate text-[13px] font-medium text-white">
							{userName ?? roleLabels[userRole]}
						</p>
						<p className="text-[11px] text-white/45">{roleLabels[userRole]}</p>
					</div>
					{onLogout && (
						<button
							type="button"
							onClick={onLogout}
							aria-label="تسجيل الخروج"
							className="rounded-[8px] p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
						>
							<LogOut className="h-4 w-4" />
						</button>
					)}
				</div>
			</div>
		</aside>
	);
};

export default Sidebar;

import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, LogOut, Menu, User as UserIcon } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { pageTitles, roleLabels } from "../../constants/navigation";
import type { HeaderProps } from "../../types";

interface HeaderWithSidebarProps extends HeaderProps {
	onToggleSidebar: () => void;
}

const initialsOf = (name?: string) => {
	if (!name) return "م";
	const parts = name.trim().split(" ");
	return parts.length > 1 ? parts[0].charAt(0) + parts[1].charAt(0) : name.charAt(0);
};

const Header: React.FC<HeaderWithSidebarProps> = ({ user, onLogout, onToggleSidebar }) => {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const title = pageTitles[pathname] ?? "لوحة التحكم";

	return (
		<header className="sticky top-0 z-20 border-b border-border bg-surface">
			<div className="flex h-16 items-center gap-3 px-4 sm:px-6">
				<button
					type="button"
					onClick={onToggleSidebar}
					aria-label="فتح القائمة"
					className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-border text-foreground lg:hidden"
				>
					<Menu className="h-[18px] w-[18px]" />
				</button>

				<nav aria-label="مسار التنقل" className="flex min-w-0 items-center gap-1.5 text-[13px]">
					<Link to="/" className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline">
						الرئيسية
					</Link>
					<ChevronLeft className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
					<span className="truncate font-medium text-foreground">{title}</span>
				</nav>

				<div className="mr-auto flex items-center gap-2">
					<ThemeToggle />

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<button
								type="button"
								className="flex h-9 items-center gap-2 rounded-[8px] border border-border px-2 transition-colors hover:bg-muted"
							>
								<span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
									{initialsOf(user?.fullName)}
								</span>
								<span className="hidden text-right sm:block">
									<span className="block text-[13px] font-medium leading-tight text-foreground">
										{user?.fullName || "المستخدم"}
									</span>
									<span className="block text-[11px] leading-tight text-muted-foreground">
										{roleLabels[user?.userType as keyof typeof roleLabels] ?? "مستخدم"}
									</span>
								</span>
							</button>
						</DropdownMenuTrigger>

						<DropdownMenuContent align="end" className="w-56">
							<DropdownMenuLabel>حسابي</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={() => navigate("/account-settings")}>
								<UserIcon className="ml-2 h-4 w-4" />
								إعدادات الحساب
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={onLogout}
								className="text-destructive focus:text-destructive"
							>
								<LogOut className="ml-2 h-4 w-4" />
								تسجيل الخروج
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</header>
	);
};

export default Header;

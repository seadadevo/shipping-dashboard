import {
  Home, Users, Package, Weight, MapPin, Plus, Truck, CheckCircle,
} from "lucide-react";
import type { MenuItem } from "../types";

export type UserRole = "admin" | "employee" | "merchant" | "courier";

export interface NavGroup {
  id: string;
  label: string;
  items: MenuItem[];
}

const adminGroups: NavGroup[] = [
  { id: "main", label: "الرئيسية", items: [{ id: "admin-dashboard", label: "لوحة التحكم", icon: Home, path: "/admin-dashboard" }] },
  { id: "orders", label: "الطلبات", items: [{ id: "order-management", label: "إدارة الطلبات", icon: Package, path: "/order-management" }] },
  {
    id: "people",
    label: "الأفراد",
    items: [
      { id: "user-management", label: "إدارة المستخدمين", icon: Users, path: "/user-management" },
      { id: "driver-management", label: "إدارة السائقين", icon: Truck, path: "/driver-management" },
    ],
  },
  {
    id: "settings",
    label: "الإعدادات",
    items: [
      { id: "shipping-types", label: "أنواع الشحن", icon: Truck, path: "/shipping-types" },
      { id: "weight-settings", label: "إعدادات الوزن", icon: Weight, path: "/weight-settings" },
      { id: "regions-management", label: "المناطق والمدن", icon: MapPin, path: "/regions-management" },
    ],
  },
];

const employeeGroups: NavGroup[] = [
  { id: "main", label: "الرئيسية", items: [{ id: "employee-dashboard", label: "لوحة التحكم", icon: Home, path: "/employee-dashboard" }] },
  {
    id: "orders",
    label: "الطلبات",
    items: [
      { id: "order-management", label: "إدارة الطلبات", icon: Package, path: "/order-management" },
      { id: "create-order", label: "إنشاء طلب جديد", icon: Plus, path: "/create-order" },
    ],
  },
];

const merchantGroups: NavGroup[] = [
  { id: "main", label: "الرئيسية", items: [{ id: "merchant-dashboard", label: "لوحة التحكم", icon: Home, path: "/merchant-dashboard" }] },
  {
    id: "orders",
    label: "الطلبات",
    items: [
      { id: "create-order", label: "إنشاء طلب جديد", icon: Plus, path: "/create-order" },
      { id: "my-orders", label: "طلباتي", icon: Package, path: "/my-orders" },
    ],
  },
];

const courierGroups: NavGroup[] = [
  { id: "main", label: "الرئيسية", items: [{ id: "driver-dashboard", label: "لوحة التحكم", icon: Home, path: "/driver-dashboard" }] },
  { id: "deliveries", label: "التوصيلات", items: [{ id: "my-deliveries", label: "توصيلاتي", icon: CheckCircle, path: "/my-deliveries" }] },
];

export const navigationByRole: Record<UserRole, NavGroup[]> = {
  admin: adminGroups,
  employee: employeeGroups,
  merchant: merchantGroups,
  courier: courierGroups,
};

export const roleLabels: Record<UserRole, string> = {
  admin: "مدير النظام",
  employee: "موظف",
  merchant: "تاجر",
  courier: "مندوب",
};

/** Flat list of a role's pages, kept for callers that only need the links. */
export const getMenuItemsByRole = (role: UserRole): MenuItem[] =>
  navigationByRole[role].flatMap((group) => group.items);

export const getDefaultPageByRole = (role: UserRole): string => `${role}-dashboard`;

/** Page titles used by the breadcrumb and the mobile title bar. */
export const pageTitles: Record<string, string> = {
  "/admin-dashboard": "لوحة التحكم",
  "/employee-dashboard": "لوحة التحكم",
  "/merchant-dashboard": "لوحة التحكم",
  "/driver-dashboard": "لوحة التحكم",
  "/order-management": "إدارة الطلبات",
  "/user-management": "إدارة المستخدمين",
  "/add-user": "إضافة مستخدم",
  "/driver-management": "إدارة السائقين",
  "/shipping-types": "أنواع الشحن",
  "/weight-settings": "إعدادات الوزن",
  "/regions-management": "المناطق والمدن",
  "/create-order": "إنشاء طلب جديد",
  "/my-orders": "طلباتي",
  "/my-deliveries": "توصيلاتي",
  "/account-settings": "إعدادات الحساب",
  "/ai-mode": "المساعد الذكي",
};

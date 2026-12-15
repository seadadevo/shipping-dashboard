import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Login from "../components/Auth/Login";
import Landing from "../components/landing/Landing";
import DashboardLayout from "../components/Layout/DashboardLayout";
import AdminDashboard from "../components/dashboards/AdminDashboard";
import { EmployeeDashboard } from "../components/dashboards/EmplyeeDashboard";
import { MerchantDashboard } from "../components/dashboards/MerchantDashboard";
import { DriverDashboard } from "../components/dashboards/DriverDashboard";
import { MyDeliveries } from "../components/page/MyDeliveries";
import { UserManagement } from "../components/page/UserManagement";
import { OrderManagement } from "../components/page/OrderManagement";
import { CreateOrder } from "../components/page/CreateOrder";
import { WeightSettings } from "../components/page/WeightSettings";
import { UserGroups } from "../components/page/UserGroup";
import { RegionsManagement } from "../components/page/RegionsManagement";
import { MyOrders } from "../components/page/MyOrders";
import { ShippingTypeManagement } from "../components/page/ShippingTypeManagement";
import { AddUser } from "../components/page/AddUser";
import { AccountSettings } from "../components/page/AccountSettings";
import DriverManagement from "../components/page/DriverManagement";
import AiMode from "../components/page/AiMode";
import PageLoader from "../components/common/PageLoader";

const roleHome = (userType?: string) =>
  userType === "courier" ? "/driver-dashboard" : `/${userType ?? "admin"}-dashboard`;

const loginRedirect = (pathname: string, search: string) =>
  `/login?next=${encodeURIComponent(pathname + search)}`;

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to={loginRedirect(location.pathname, location.search)} replace />;

  return <>{children}</>;
};

const RoleProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: string[];
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to={loginRedirect(location.pathname, location.search)} replace />;
  if (!allowedRoles.includes(user.userType)) return <Navigate to={roleHome(user.userType)} replace />;

  return <>{children}</>;
};

const NotFound = () => (
  <div dir="rtl" className="flex min-h-screen items-center justify-center bg-page px-6">
    <div className="max-w-md text-center">
      <p className="num text-5xl font-bold text-primary">404</p>
      <h1 className="mt-3 text-xl font-bold text-foreground">الصفحة غير موجودة</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        الرابط الذي فتحته غير متاح. يمكنك العودة إلى الصفحة الرئيسية أو تسجيل الدخول.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <a href="/" className="flex h-10 items-center rounded-[8px] bg-primary px-4 text-sm font-medium text-white">
          الرئيسية
        </a>
        <a href="/login" className="flex h-10 items-center rounded-[8px] border border-border bg-surface px-4 text-sm font-medium text-foreground">
          تسجيل الدخول
        </a>
      </div>
    </div>
  </div>
);

export function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader label="جاري تحميل النظام…" />;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={roleHome(user.userType)} replace /> : <Landing />} />
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin-dashboard" element={<RoleProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></RoleProtectedRoute>} />
        <Route path="/employee-dashboard" element={<RoleProtectedRoute allowedRoles={["employee"]}><EmployeeDashboard /></RoleProtectedRoute>} />
        <Route path="/merchant-dashboard" element={<RoleProtectedRoute allowedRoles={["merchant"]}><MerchantDashboard /></RoleProtectedRoute>} />
        <Route path="/driver-dashboard" element={<RoleProtectedRoute allowedRoles={["courier"]}><DriverDashboard /></RoleProtectedRoute>} />
        <Route path="/my-deliveries" element={<RoleProtectedRoute allowedRoles={["courier"]}><MyDeliveries /></RoleProtectedRoute>} />
        <Route path="/user-management" element={<RoleProtectedRoute allowedRoles={["admin"]}><UserManagement /></RoleProtectedRoute>} />
        <Route path="/add-user" element={<RoleProtectedRoute allowedRoles={["admin"]}><AddUser /></RoleProtectedRoute>} />
        <Route path="/order-management" element={<RoleProtectedRoute allowedRoles={["admin", "employee"]}><OrderManagement /></RoleProtectedRoute>} />
        <Route path="/weight-settings" element={<RoleProtectedRoute allowedRoles={["admin"]}><WeightSettings /></RoleProtectedRoute>} />
        <Route path="/user-groups" element={<RoleProtectedRoute allowedRoles={["admin"]}><UserGroups /></RoleProtectedRoute>} />
        <Route path="/regions-management" element={<RoleProtectedRoute allowedRoles={["admin"]}><RegionsManagement /></RoleProtectedRoute>} />
        <Route path="/driver-management" element={<RoleProtectedRoute allowedRoles={["admin"]}><DriverManagement /></RoleProtectedRoute>} />
        <Route path="/shipping-types" element={<RoleProtectedRoute allowedRoles={["admin"]}><ShippingTypeManagement /></RoleProtectedRoute>} />
        <Route path="/create-order" element={<RoleProtectedRoute allowedRoles={["merchant", "employee"]}><CreateOrder /></RoleProtectedRoute>} />
        <Route path="/my-orders" element={<RoleProtectedRoute allowedRoles={["merchant"]}><MyOrders /></RoleProtectedRoute>} />
        <Route path="/ai-mode" element={<AiMode />} />
        <Route path="/account-settings" element={<AccountSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

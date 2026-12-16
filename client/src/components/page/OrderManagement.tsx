import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import api from "../../lib/api";
import { exportOrdersToExcel } from "../../lib/exportUtils";
import { orderStateService } from "../../lib/orderStateService";
import { useAuth } from "../../hooks/useAuth";
import type { ApiError, GetOrdersResponse, Order, OrderState, UserRole } from "../../types";
import { Button } from "../ui/button";
import { AssignDriverDialog } from "./orders/AssignDriverDialog";
import { OrderDeleteDialog } from "./orders/OrderDeleteDialog";
import { OrderDetailsDialog } from "./orders/OrderDetailsDialog";
import { OrderRow } from "./orders/OrderRow";
import { OrderStatsCards } from "./orders/OrderStatsCards";
import { OrdersHeader } from "./orders/OrdersHeader";
import { OrdersTable } from "./orders/OrdersTable";
import { statusLabels } from "./orders/statusDisplay";

const statusOptions = [
  { value: "all", label: "جميع الحالات" },
  { value: "Pending", label: statusLabels.Pending },
  { value: "Processing", label: statusLabels.Processing },
  { value: "On the Way", label: statusLabels["On the Way"] },
  { value: "Delivered", label: statusLabels.Delivered },
  { value: "Cancelled", label: statusLabels.Cancelled },
];

export function OrderManagement() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(() => {
    // Read initial status from URL query parameter
    const statusParam = searchParams.get("status");
    return statusParam || "all";
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [orderStats, setOrderStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    delivered: 0,
    cancelled: 0,
  });

  const { user } = useAuth();
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<string | null>(null);

  // Driver assignment states
  const [isDriverDialogOpen, setIsDriverDialogOpen] = useState(false);
  const [selectedOrderForDriver, setSelectedOrderForDriver] =
    useState<Order | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<any[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string>("");
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(false);
  const [isAssigningDriver, setIsAssigningDriver] = useState(false);

  // Fetch all orders stats (without filters)
  const fetchOrderStats = async () => {
    try {
      setStatsLoading(true);
      // Use different endpoint based on user role
      const endpoint =
        user?.userType === "merchant" ? "/api/orders/my-orders" : "/api/orders";

      const response = await api.get<GetOrdersResponse>(endpoint, {
        params: {
          status: "all",
          page: 1,
          limit: 10000, // Get all orders for stats
        },
      });
      const orders = response.data.data.orders;
      setOrderStats({
        total: orders.length,
        pending: orders.filter((o) => o.status === "Pending").length,
        processing: orders.filter((o) => o.status === "Processing").length,
        delivered: orders.filter((o) => o.status === "Delivered").length,
        cancelled: orders.filter((o) => o.status === "Cancelled").length,
      });
    } catch (err) {
      console.error("Failed to fetch order stats:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  // --- (🚀 تعديل: fetchOrders الآن تستخدم الفلاتر لإرسالها للـ API) ---
  const fetchOrders = async (page = currentPage, limit = itemsPerPage) => {
    setLoading(true);
    setError(null);
    try {
      // Use different endpoint based on user role
      const endpoint =
        user?.userType === "merchant" ? "/api/orders/my-orders" : "/api/orders";

      const response = await api.get<GetOrdersResponse>(endpoint, {
        params: {
          status: statusFilter,
          q: searchQuery,
          page,
          limit,
        },
      });
      setAllOrders(response.data.data.orders);
      setCurrentPage(response.data?.meta?.page || page);
      setTotalPages(response.data?.meta?.totalPages || 1);
      setTotalItems(
        response.data?.meta?.total || response.data.data.orders.length
      );
      setItemsPerPage(response.data?.meta?.limit || limit);
    } catch (err) {
      const error = err as ApiError;
      setError(error.response?.data?.message || "فشل في جلب الطلبات.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats once on mount
  useEffect(() => {
    fetchOrderStats();
  }, []);


  useEffect(() => {
   
    const handler = setTimeout(() => {
      fetchOrders();
    }, 500);

    
    return () => {
      clearTimeout(handler);
    };
  }, [statusFilter, searchQuery]);

  // --- (🚀 إزالة: filteredOrders) ---
  // (⭐ إزالة): لم نعد بحاجة للفلترة في الفرونت إند
  // الباك إند هو المسؤول الآن عن إرجاع البيانات المفلترة
  // const filteredOrders = allOrders.filter((order) => { ... });

  // (ملحوظة): سنستخدم allOrders مباشرة في الجدول

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleDeleteClick = (order: Order) => {
    setError(null);
    setOrderToDelete(order);
  };

  const handleConfirmDelete = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      await api.delete(`/api/orders/${orderToDelete._id}`);
      setOrderToDelete(null);
      fetchOrders();
      fetchOrderStats(); // Update stats after deletion
    } catch (err) {
      const error = err as ApiError;
      setError(error.response?.data?.message || "فشل في حذف الطلب.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const order = allOrders.find((o) => o._id === orderId);
    if (!order) {
      toast.error("الطلب غير موجود");
      return;
    }

    // If changing to Processing, show driver selection dialog
    if (
      newStatus === "Processing" &&
      (user?.userType === "admin" || user?.userType === "employee")
    ) {
      setSelectedOrderForDriver(order);
      setIsDriverDialogOpen(true);
      // Fetch available drivers for this order's city
      await fetchAvailableDrivers(order.governorate, order.city);
      return;
    }

    // For other status changes, proceed normally
    setIsUpdatingStatus(orderId);
    try {
      const previousStatus = order.status;

      await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });

      // Generate and show notification
      const notification = orderStateService.generateNotificationMessage(
        order,
        previousStatus as OrderState,
        newStatus as OrderState,
        user?.userType as UserRole
      );

      if (notification.type === "success") {
        toast.success(notification.title, {
          description: notification.description,
        });
      } else if (notification.type === "warning") {
        toast.warning(notification.title, {
          description: notification.description,
        });
      } else {
        toast.error(notification.title, {
          description: notification.description,
        });
      }

      fetchOrders();
      fetchOrderStats(); // Update stats after status change
    } catch (err) {
      console.error("Failed to update status", err);
      toast.error("فشل تحديث حالة الطلب", {
        description: "حدث خطأ أثناء تحديث حالة الطلب",
      });
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const handleRefresh = () => {
    fetchOrders();
    fetchOrderStats();
  };

  // Fetch available drivers for a specific city
  const fetchAvailableDrivers = async (governorate: string, city: string) => {
    setIsLoadingDrivers(true);
    try {
      const response = await api.get(
        `/api/drivers/by-city?governorate=${governorate}&city=${city}`
      );
      setAvailableDrivers(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch drivers:", err);
      toast.error("فشل في جلب السائقين المتاحين");
      setAvailableDrivers([]);
    } finally {
      setIsLoadingDrivers(false);
    }
  };

  // Assign driver and update status to Processing
  const handleAssignDriver = async () => {
    if (!selectedOrderForDriver || !selectedDriver) {
      toast.error("يرجى اختيار سائق");
      return;
    }

    setIsAssigningDriver(true);
    try {
      const previousStatus = selectedOrderForDriver.status;

      // Update order with driver and status
      await api.patch(
        `/api/orders/${selectedOrderForDriver._id}/assign-driver`,
        {
          driverId: selectedDriver,
          status: "Processing",
        }
      );

      toast.success("تم تعيين السائق بنجاح", {
        description: `تم تحويل الطلب إلى قيد المعالجة وتعيين السائق`,
      });

      // Close dialog and refresh
      setIsDriverDialogOpen(false);
      setSelectedOrderForDriver(null);
      setSelectedDriver("");
      setAvailableDrivers([]);

      fetchOrders();
      fetchOrderStats();
    } catch (err: any) {
      console.error("Failed to assign driver:", err);
      const errorMsg = err.response?.data?.message || "فشل تعيين السائق";
      toast.error(errorMsg);
    } finally {
      setIsAssigningDriver(false);
    }
  };

  return (
    <div className="space-y-6">
      <OrdersHeader
        allOrders={allOrders}
        loading={loading}
        onRefresh={handleRefresh}
      />

      <OrderStatsCards orderStats={orderStats} statsLoading={statsLoading} />

      <OrdersTable
        allOrders={allOrders}
        loading={loading}
        error={error}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        statusOptions={statusOptions}
        renderOrderRow={(order: any) => (
          <OrderRow
            key={order._id}
            order={order}
            user={user}
            isUpdatingStatus={isUpdatingStatus}
            isDeleting={isDeleting}
            onView={handleViewOrder}
            onDelete={handleDeleteClick}
            onStatusChange={handleStatusChange}
          />
        )}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        totalItems={totalItems}
        onPageChange={(p: number) => {
          setCurrentPage(p);
          fetchOrders(p, itemsPerPage);
        }}
        onItemsPerPageChange={(n: number) => {
          setItemsPerPage(n);
          setCurrentPage(1);
          fetchOrders(1, n);
        }}
      />
      {/* ... (نافذة عرض تفاصيل الطلب زي ما هي) ... */}
      <OrderDetailsDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        selectedOrder={selectedOrder}
      />

      <OrderDeleteDialog
        orderToDelete={orderToDelete}
        onOpenChange={(isOpen) => !isOpen && setOrderToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        error={error}
      />

      <AssignDriverDialog
        open={isDriverDialogOpen}
        onOpenChange={setIsDriverDialogOpen}
        selectedOrderForDriver={selectedOrderForDriver}
        availableDrivers={availableDrivers}
        selectedDriver={selectedDriver}
        setSelectedDriver={setSelectedDriver}
        isLoadingDrivers={isLoadingDrivers}
        isAssigningDriver={isAssigningDriver}
        onAssign={handleAssignDriver}
        onClose={() => {
          setIsDriverDialogOpen(false);
          setSelectedOrderForDriver(null);
          setSelectedDriver("");
          setAvailableDrivers([]);
        }}
      />
    </div>
  );
}

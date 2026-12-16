import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export function useDriverDashboard() {
const navigate = useNavigate();
const [stats, setStats] = useState<DriverStats>({
  todayDeliveries: 0,
  weekDeliveries: 0,
  totalDelivered: 0,
  pendingDeliveries: 0,
});
const [orders, setOrders] = useState<Order[]>([]);
const [loading, setLoading] = useState(true);
const [initialLoad, setInitialLoad] = useState(true);
const [statusFilter, setStatusFilter] = useState("all");
const [searchQuery, setSearchQuery] = useState("");
const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [totalOrders, setTotalOrders] = useState(0);
const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
const [newStatus, setNewStatus] = useState("");

useEffect(() => {
  const loadData = async () => {
    await Promise.all([fetchStats(), fetchDeliveries()]);
    setInitialLoad(false);
  };
  loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [statusFilter, currentPage]);

// Debounced search effect
useEffect(() => {
  const timer = setTimeout(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchDeliveries();
    }
  }, 500);

  return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [searchQuery]);

const fetchStats = async () => {
  try {
    const res = await api.get("/api/drivers/stats");
    if (res.data.success) {
      setStats(res.data.data);
    }
  } catch (error) {
    console.error("Error fetching stats:", error);
  }
};

const fetchDeliveries = async () => {
  try {
    setLoading(true);
    const params: Record<string, unknown> = {
      status: statusFilter === "all" ? "Processing,On the Way" : statusFilter, // استبعاد Delivered
      page: currentPage,
      limit: 10,
    };

    if (searchQuery.trim()) {
      params.q = searchQuery;
    }

    const res = await api.get("/api/drivers/deliveries", { params });

    if (res.data.success) {
      // تصفية إضافية لضمان عدم ظهور الطلبات المكتملة
      const activeOrders = res.data.data.filter(
        (order: Order) => order.status !== "Delivered"
      );
      setOrders(activeOrders);
      setTotalPages(res.data.meta.totalPages);
      setTotalOrders(res.data.meta.totalOrders || activeOrders.length);
    }
  } catch (error) {
    console.error("Error fetching deliveries:", error);
  } finally {
    setLoading(false);
  }
};

const handleUpdateStatus = async () => {
  if (!selectedOrder || !newStatus) return;

  try {
    const res = await api.patch(`/api/orders/${selectedOrder._id}/status`, {
      status: newStatus,
    });

    if (res.data.success) {
      // Show success notification
      const statusLabels: Record<string, string> = {
        Processing: "قيد المعالجة",
        "On the Way": "في الطريق",
        Delivered: "تم التسليم",
        Cancelled: "ملغي",
      };

      // رسالة خاصة عند التسليم
      if (newStatus === "Delivered") {
        toast.success("🎉 تم التسليم بنجاح!", {
          description: 'تم نقل الطلب إلى صفحة "توصيلاتي"',
        });
      } else if (newStatus === "Cancelled") {
        toast.success("تم إلغاء الطلب", {
          description: "تم تحديث حالة الطلب إلى: ملغي",
        });
      } else {
        toast.success("تم تحديث حالة التوصيل", {
          description: `تم تغيير الحالة إلى: ${
            statusLabels[newStatus] || newStatus
          }`,
        });
      }

      setIsDialogOpen(false);
      fetchStats();
      fetchDeliveries();
    }
  } catch (error) {
    console.error("Error updating status:", error);
    toast.error("فشل تحديث حالة التوصيل", {
      description: "حدث خطأ أثناء تحديث حالة التوصيل",
    });
  }
};

const openStatusDialog = (order: Order) => {
  setSelectedOrder(order);
  setNewStatus(order.status);
  setIsDialogOpen(true);
};

const openViewDialog = (order: Order) => {
  setSelectedOrder(order);
  setIsViewDialogOpen(true);
};

const getStatusBadge = (status: string) => {
  const statusMap: Record<
    string,
    {
      label: string;
      variant: "default" | "secondary" | "destructive" | "outline";
    }
  > = {
    Pending: { label: "قيد الانتظار", variant: "secondary" },
    Processing: { label: "قيد المعالجة", variant: "default" },
    "On the Way": { label: "في الطريق", variant: "default" },
    Delivered: { label: "تم التسليم", variant: "outline" },
    Cancelled: { label: "ملغي", variant: "destructive" },
  };
  const config = statusMap[status] || statusMap["Processing"];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

if (initialLoad) {
  return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="h-16 w-16 animate-spin text-primary" />
    </div>
  );
}

  return {
    stats,
    setStats,
    orders,
    setOrders,
    loading,
    setLoading,
    initialLoad,
    setInitialLoad,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    setTotalPages,
    totalOrders,
    setTotalOrders,
    selectedOrder,
    setSelectedOrder,
    isDialogOpen,
    setIsDialogOpen,
    isViewDialogOpen,
    setIsViewDialogOpen,
    newStatus,
    setNewStatus,
    navigate,
    loadData,
    timer,
    fetchStats,
    res,
    fetchDeliveries,
    activeOrders,
    handleUpdateStatus,
    openStatusDialog,
    openViewDialog,
    getStatusBadge,
    config,
  };
}

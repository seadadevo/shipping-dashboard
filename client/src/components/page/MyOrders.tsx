import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Package, Download, RefreshCw, CheckCircle, Clock, Truck, AlertCircle, XCircle, Loader2 } from "lucide-react";
import api from "../../lib/api";
import type { ApiError, GetOrdersResponse, Order } from "../../types";
import { exportOrdersToExcel } from "../../lib/exportUtils";


import { MyOrdersTableCard } from './orders/MyOrdersTableCard';
import { MyOrderViewDialog } from './orders/MyOrderViewDialog';
import { MyOrderDeleteDialog } from './orders/MyOrderDeleteDialog';
export function MyOrders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<string | null>(null);

  const fetchOrders = async (page = currentPage, limit = itemsPerPage) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<GetOrdersResponse>(
        "/api/orders/my-orders",
        {
          params: {
            status: statusFilter,
            q: searchQuery,
            page,
            limit,
          },
        }
      );
      setAllOrders(response.data.data.orders);
      setCurrentPage(response.data?.meta?.page || page);
      setTotalPages(response.data?.meta?.totalPages || 1);
      setTotalItems(
        response.data?.meta?.total || response.data.data.orders.length
      );
      setItemsPerPage(response.data?.meta?.limit || limit);
    } catch (err) {
      const error = err as ApiError;
      setError(error.response?.data?.message || "فشل في جلب طلباتك.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchOrders();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [statusFilter, searchQuery]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Delivered":
        return <CheckCircle className="h-4 w-4" />;
      case "Shipped":
        return <Truck className="h-4 w-4" />;
      case "Processing":
        return <Clock className="h-4 w-4" />;
      case "Pending":
        return <AlertCircle className="h-4 w-4" />;
      case "Cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800";
      case "Shipped":
        return "bg-blue-100 text-blue-800";
      case "Processing":
        return "bg-yellow-100 text-yellow-800";
      case "Pending":
        return "bg-orange-100 text-orange-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      await api.delete(`/api/orders/${orderToDelete._id}`);
      setOrderToDelete(null); // إغلاق الـ Dialog
      fetchOrders(); // تحديث قائمة الطلبات
    } catch (err) {
      const error = err as ApiError;
      setError(error.response?.data?.message || "فشل في حذف الطلب.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setIsUpdatingStatus(orderId);
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      fetchOrders(); // تحديث القائمة
    } catch (err) {
      console.error("Failed to update status", err);
      // ممكن نضيف toast error هنا
    } finally {
      setIsUpdatingStatus(null);
    }
  };
  // --- (نهاية الدوال الجديدة) ---

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          {/* (تعديل): تغيير العنوان */}
          <h1>طلباتي</h1>
          <p className="text-muted-foreground">
            عرض ومتابعة جميع طلبات الشحن الخاصة بك
          </p>
        </div>
        <div className="flex space-x-3 space-x-reverse">
          <Button
            variant="outline"
            className="ml-2"
            onClick={() =>
              exportOrdersToExcel(
                allOrders,
                `طلباتي-${new Date()
                  .toLocaleDateString("ar-EG")
                  .replace(/\//g, "-")}.csv`
              )
            }
          >
            <Download className="h-4 w-4 mr-2" />
            تصدير
          </Button>
          <Button variant="outline" onClick={() => fetchOrders()} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            تحديث
          </Button>
        </div>
      </div>

      {/* (إزالة): كروت الإحصائيات السريعة (موجودة في الداشبورد) */}

      {/* جدول الطلبات */}
      <MyOrdersTableCard
        allOrders={allOrders}
        loading={loading}
        error={error}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        getStatusIcon={getStatusIcon}
        getStatusColor={getStatusColor}
        handleViewOrder={handleViewOrder}
        fetchOrders={fetchOrders}
        setItemsPerPage={setItemsPerPage}
      />

      <MyOrderViewDialog
        isViewDialogOpen={isViewDialogOpen}
        setIsViewDialogOpen={setIsViewDialogOpen}
        selectedOrder={selectedOrder}
        getStatusColor={getStatusColor}
      />

      <MyOrderDeleteDialog
        orderToDelete={orderToDelete}
        setOrderToDelete={setOrderToDelete}
        isDeleting={isDeleting}
        error={error}
        handleConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}


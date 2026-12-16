import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Label } from "../ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  Package,
  Search,
  // Filter, // (غير مستخدم)
  Download,
  RefreshCw,
  MapPin,
  User,
  CheckCircle,
  Clock,
  Truck,
  AlertCircle,
  XCircle,
  Loader2,
  MoreHorizontal,
  Eye,
  Trash2,
  Store,
  DollarSign,
} from "lucide-react";
import api from "../../lib/api";
import { Pagination } from "../ui/pagination";
import type { ApiError, GetOrdersResponse, Order } from "../../types";
import { exportOrdersToExcel } from "../../lib/exportUtils";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

import { useAuth } from "../../hooks/useAuth";
import { toast } from "sonner";
import { orderStateService } from "../../lib/orderStateService";
import {
  getStatusDropdownOptions,
  isStatusSelectDisabled,
  getDisabledSelectTooltip,
} from "../../lib/orderStateManager";
import type { OrderState, UserRole } from "../../types";
import { statusLabels, statusOptions } from "../../constants/orderStatus";
import { OrderDetailsDialog } from "./order-management/OrderDetailsDialog";
import { DeleteOrderDialog } from "./order-management/DeleteOrderDialog";
import { DriverAssignDialog } from "./order-management/DriverAssignDialog";
import { OrdersTable } from "./order-management/OrdersTable";

export function OrderManagement() {
  const [searchParams] = useSearchParams();
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedOrder,
    setSelectedOrder,
    isViewDialogOpen,
    setIsViewDialogOpen,
    allOrders,
    setAllOrders,
    loading,
    setLoading,
    statsLoading,
    setStatsLoading,
    error,
    setError,
    currentPage,
    setCurrentPage,
    totalPages,
    setTotalPages,
    totalItems,
    setTotalItems,
    itemsPerPage,
    setItemsPerPage,
    orderStats,
    setOrderStats,
    orderToDelete,
    setOrderToDelete,
    isDeleting,
    setIsDeleting,
    isUpdatingStatus,
    setIsUpdatingStatus,
    isDriverDialogOpen,
    setIsDriverDialogOpen,
    selectedOrderForDriver,
    setSelectedOrderForDriver,
    availableDrivers,
    setAvailableDrivers,
    selectedDriver,
    setSelectedDriver,
    isLoadingDrivers,
    setIsLoadingDrivers,
    isAssigningDriver,
    setIsAssigningDriver,
    statusParam,
    fetchOrderStats,
    endpoint,
    response,
    orders,
    fetchOrders,
    handler,
    getStatusIcon,
    getStatusColor,
    handleViewOrder,
    handleDeleteClick,
    handleConfirmDelete,
    handleStatusChange,
    order,
    previousStatus,
    notification,
    handleRefresh,
    fetchAvailableDrivers,
    handleAssignDriver,
    errorMsg,
  } = useOrderManagement();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>إدارة الطلبات</h1>
          <p className="text-muted-foreground">
            عرض وإدارة جميع طلبات الشحن في النظام
          </p>
        </div>
        <div className="flex space-x-3 space-x-reverse">
          <Button
            variant="outline"
            className="ml-2"
            onClick={() =>
              exportOrdersToExcel(
                allOrders,
                `طلبات-${new Date()
                  .toLocaleDateString("ar-EG")
                  .replace(/\//g, "-")}.csv`
              )
            }
          >
            <Download className="h-4 w-4 mr-2" />
            تصدير
          </Button>
          <Button variant="outline" onClick={handleRefresh} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            تحديث
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">إجمالي الطلبات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                orderStats.total
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">قيد الانتظار</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-orange-600" />
              ) : (
                orderStats.pending
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">قيد المعالجة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-yellow-600" />
              ) : (
                orderStats.processing
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">تم التسليم</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-green-600" />
              ) : (
                orderStats.delivered
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">ملغي</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              ) : (
                orderStats.cancelled
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الطلبات</CardTitle>
          <CardDescription>
            جميع طلبات الشحن مع إمكانية البحث والتصفية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1 max-w-sm ml-2">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث (اسم، هاتف، إيميل)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-right"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
              dir="rtl"
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="تصفية حسب الحالة" />
              </SelectTrigger>
              <SelectContent className="bg-background">
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* الجدول */}
          <div className="rounded-md border">
            <OrdersTable
              allOrders={allOrders}
              loading={loading}
              error={error}
              isDeleting={isDeleting}
              isUpdatingStatus={isUpdatingStatus}
              getStatusIcon={getStatusIcon}
              getStatusColor={getStatusColor}
              handleViewOrder={handleViewOrder}
              handleDeleteClick={handleDeleteClick}
              handleStatusChange={handleStatusChange}
              order={order}
            />
          </div>
          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(p) => {
                setCurrentPage(p);
                fetchOrders(p, itemsPerPage);
              }}
              itemsPerPage={itemsPerPage}
              totalItems={totalItems}
              onItemsPerPageChange={(n) => {
                setItemsPerPage(n);
                setCurrentPage(1);
                fetchOrders(1, n);
              }}
            />
          </div>
        </CardContent>
      </Card>
      {/* ... (نافذة عرض تفاصيل الطلب زي ما هي) ... */}
      <OrderDetailsDialog
        selectedOrder={selectedOrder}
        isViewDialogOpen={isViewDialogOpen}
        setIsViewDialogOpen={setIsViewDialogOpen}
        getStatusColor={getStatusColor}
      />

      {/* --- (إضافة نافذة تأكيد الحذف) --- */}
      <DeleteOrderDialog
        error={error}
        orderToDelete={orderToDelete}
        setOrderToDelete={setOrderToDelete}
        isDeleting={isDeleting}
        handleConfirmDelete={handleConfirmDelete}
      />

      {/* --- Driver Assignment Dialog --- */}
      <DriverAssignDialog
        isDriverDialogOpen={isDriverDialogOpen}
        setIsDriverDialogOpen={setIsDriverDialogOpen}
        selectedOrderForDriver={selectedOrderForDriver}
        setSelectedOrderForDriver={setSelectedOrderForDriver}
        availableDrivers={availableDrivers}
        setAvailableDrivers={setAvailableDrivers}
        selectedDriver={selectedDriver}
        setSelectedDriver={setSelectedDriver}
        isLoadingDrivers={isLoadingDrivers}
        isAssigningDriver={isAssigningDriver}
        handleAssignDriver={handleAssignDriver}
      />
    </div>
  );
}

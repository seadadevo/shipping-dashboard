

import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Button } from "../ui/button";

import { Input } from "../ui/input";
import { Table } from "../ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Package, TrendingUp, CheckCircle, Truck, Search, History, Loader2 } from "lucide-react";
import api from "../../lib/api";
import { Pagination } from "../ui/pagination";
import type { Order } from "../../types";

import { useDriverDashboard } from "./driver/useDriverDashboard";
import { DriverActiveDeliveriesTable } from "./driver/DriverActiveDeliveriesTable";
import { DriverHistoryTable } from "./driver/DriverHistoryTable";
import { DriverStats } from "./driver/DriverStats";

interface DriverStats {
  todayDeliveries: number;
  weekDeliveries: number;
  totalDelivered: number;
  pendingDeliveries: number;
}

export const DriverDashboard: React.FC = () => {
  const {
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
  } = useDriverDashboard();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">لوحة تحكم السائق</h1>
        <Button
          variant="outline"
          onClick={() => navigate("/my-deliveries")}
          className="gap-2"
        >
          <History className="h-4 w-4" />
          توصيلاتي المكتملة
        </Button>
      </div>

      {/* Statistics Cards */}
      <DriverStats stats={stats} />

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>طلبات التوصيل</CardTitle>
          <div className="flex items-center gap-4 mt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث عن طلب (اسم العميل أو رقم الهاتف)..."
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
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="تصفية حسب الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الطلبات النشطة</SelectItem>
                <SelectItem value="Processing">قيد المعالجة</SelectItem>
                <SelectItem value="On the Way">في الطريق</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد طلبات توصيل
            </div>
          ) : (
            <>
              <DriverActiveDeliveriesTable
                orders={orders}
                openStatusDialog={openStatusDialog}
                openViewDialog={openViewDialog}
                getStatusBadge={getStatusBadge}
              />

              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={10}
                    totalItems={totalOrders}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* View Order Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto bg-secondary"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle className="text-right text-blue-600">
              تفاصيل الطلب #
              {selectedOrder?.orderNumber || selectedOrder?._id.slice(-6)}
            </DialogTitle>
            <DialogDescription className="text-right">
              عرض كامل تفاصيل الطلب ومعلومات العميل
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">معلومات العميل</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">الاسم:</span>{" "}
                      <span className="font-medium">
                        {selectedOrder.customerName}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الهاتف 1:</span>{" "}
                      <span className="font-medium">
                        {selectedOrder.customerPhone1}
                      </span>
                    </div>
                    {selectedOrder.customerPhone2 && (
                      <div>
                        <span className="text-muted-foreground">الهاتف 2:</span>{" "}
                        <span className="font-medium">
                          {selectedOrder.customerPhone2}
                        </span>
                      </div>
                    )}
                    {selectedOrder.customerEmail && (
                      <div>
                        <span className="text-muted-foreground">البريد:</span>{" "}
                        <span className="font-medium">
                          {selectedOrder.customerEmail}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">معلومات التوصيل</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">المحافظة:</span>{" "}
                      <span className="font-medium">
                        {selectedOrder.governorate}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">المدينة:</span>{" "}
                      <span className="font-medium">{selectedOrder.city}</span>
                    </div>
                    {selectedOrder.village && (
                      <div>
                        <span className="text-muted-foreground">القرية:</span>{" "}
                        <span className="font-medium">
                          {selectedOrder.village}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">العنوان:</span>{" "}
                      <span className="font-medium">
                        {selectedOrder.street}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الحالة:</span>{" "}
                      {getStatusBadge(selectedOrder.status)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">معلومات الطلب</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">نوع الطلب:</span>{" "}
                    <span className="font-medium">
                      {selectedOrder.orderType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">نوع الشحن:</span>{" "}
                    <span className="font-medium">
                      {selectedOrder.shippingType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">نوع الدفع:</span>{" "}
                    <span className="font-medium">
                      {selectedOrder.paymentType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">الفرع:</span>{" "}
                    <span className="font-medium">{selectedOrder.branch}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">التكلفة:</span>{" "}
                    <span className="font-medium">
                      {selectedOrder.orderCost} ج.م
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">الوزن الكلي:</span>{" "}
                    <span className="font-medium">
                      {selectedOrder.totalWeight} كجم
                    </span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h4 className="font-medium mb-2">ملاحظات</h4>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg text-right">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {selectedOrder.products && selectedOrder.products.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">المنتجات</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <DriverHistoryTable
                      selectedOrder={selectedOrder}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto bg-secondary"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle className="text-right text-blue-600">
              تحديث حالة التوصيل
            </DialogTitle>
            <DialogDescription className="text-right text-primary">
              اختر الحالة الجديدة للطلب
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                الطلب: #{selectedOrder?._id.slice(-6)}
              </p>
              <p className="text-sm text-muted-foreground">
                العميل: {selectedOrder?.customerName}
              </p>
            </div>

            <Select value={newStatus} onValueChange={setNewStatus} dir="rtl">
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                {selectedOrder?.status === "Processing" && (
                  <>
                    <SelectItem value="On the Way">في الطريق</SelectItem>
                    <SelectItem value="Delivered">تم التسليم</SelectItem>
                    <SelectItem value="Cancelled">ملغي</SelectItem>
                  </>
                )}
                {selectedOrder?.status === "On the Way" && (
                  <>
                    <SelectItem value="Processing">قيد المعالجة</SelectItem>
                    <SelectItem value="Delivered">تم التسليم</SelectItem>
                    <SelectItem value="Cancelled">ملغي</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <p className="text-xs text-muted-foreground">
              {selectedOrder?.status === "Processing" &&
                'يمكنك نقل الطلب إلى "في الطريق"، "تم التسليم" أو "ملغي"'}
              {selectedOrder?.status === "On the Way" &&
                'يمكنك إرجاع الطلب إلى "قيد المعالجة"، إتمام "التسليم" أو "إلغاء" الطلب'}
              {selectedOrder?.status === "Delivered" &&
                "الطلب تم تسليمه بالفعل"}
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleUpdateStatus}>تحديث</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

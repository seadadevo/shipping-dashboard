import { useState, useEffect } from "react";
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
  Filter,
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
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { statusLabels, statusOptions } from "../../constants/orderStatus";
import { OrderDetailsDialog } from "./my-orders/OrderDetailsDialog";
import { DeleteOrderDialog } from "./my-orders/DeleteOrderDialog";
import { getStatusColor, getStatusIcon } from "./my-orders/statusMeta";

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
      <Card>
        <CardHeader>
          <CardTitle>قائمة طلباتي</CardTitle>
          <CardDescription>
            جميع طلباتك مع إمكانية البحث والتصفية
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* أدوات البحث والتصفية */}
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1 max-w-sm ml-2">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث باسم العميل أو هاتفه..."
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الطلب</TableHead>
                  <TableHead className="text-right">العميل</TableHead>
                  <TableHead className="text-right">الوجهة</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">نوع الشحن</TableHead>
                  <TableHead className="text-right">التكلفة</TableHead>
                  <TableHead className="text-right">تاريخ الإنشاء</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      {" "}
                      {/* (تعديل ColSpan) */}
                      <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto" />
                      <p className="text-muted-foreground mt-2">
                        جاري تحميل طلباتك...
                      </p>
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      {" "}
                      {/* (تعديل ColSpan) */}
                      <AlertCircle className="h-8 w-8 text-red-600 mx-auto" />
                      <p className="text-red-600 mt-2">{error}</p>
                    </TableCell>
                  </TableRow>
                ) : allOrders.length > 0 ? ( // (تعديل): استخدام allOrders
                  allOrders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">
                        <div>
                          <p>{order._id.slice(-8)}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.orderType}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.customerPhone1}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>
                            <strong>{order.governorate}</strong>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.city}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${getStatusColor(
                            order.status
                          )} flex items-center w-fit`}
                        >
                          {getStatusIcon(order.status)}
                          <span className="mr-1">
                            {statusLabels[order.status] || order.status}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>{order.shippingType}</TableCell>
                      <TableCell className="font-medium">
                        {order.orderCost.toFixed(2)} جنيه
                      </TableCell>
                      <TableCell>
                        {new Date(order.createdAt).toLocaleDateString("ar-EG")}
                      </TableCell>
                      <TableCell>
                        {/* (تعديل): التاجر له "عرض التفاصيل" فقط */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="bg-background"
                            align="end"
                          >
                            <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => handleViewOrder(order)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              عرض التفاصيل
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      {" "}
                      {/* (تعديل ColSpan) */}
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        لم تقم بإنشاء أي طلبات بعد
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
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
        open={isViewDialogOpen}
        order={selectedOrder}
        onOpenChange={setIsViewDialogOpen}
        getStatusColor={getStatusColor}
      />

      <DeleteOrderDialog
        order={orderToDelete}
        error={error}
        isDeleting={isDeleting}
        onCancel={() => setOrderToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

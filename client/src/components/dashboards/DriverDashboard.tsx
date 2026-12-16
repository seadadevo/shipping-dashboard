import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Truck,
  Search,
  Eye,
  History,
  Loader2,
} from "lucide-react";
import api from "../../lib/api";
import { Pagination } from "../ui/pagination";
import type { Order } from "../../types";
import { toast } from "sonner";

import type { DriverStats } from "./drivers/types";
import { DriverStatsCards } from "./drivers/DriverStatsCards";
import { DriverOrderViewDialog } from "./drivers/DriverOrderViewDialog";
import { DriverStatusUpdateDialog } from "./drivers/DriverStatusUpdateDialog";

export const DriverDashboard: React.FC = () => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">لوحة تحكم السائق</h1>
        <Button
          variant="outline"
          onClick={() => navigate("/my-deliveries")}
          className="w-full justify-center gap-2 sm:w-auto"
        >
          <History className="h-4 w-4" />
          توصيلاتي المكتملة
        </Button>
      </div>

      {/* Statistics Cards */}
      <DriverStatsCards stats={stats} />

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
              <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">رقم الطلب</TableHead>
                    <TableHead className="text-right">اسم العميل</TableHead>
                    <TableHead className="text-right">رقم الهاتف</TableHead>
                    <TableHead className="text-right">العنوان</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">
                        #{order._id.slice(-6)}
                      </TableCell>
                      <TableCell>{order.customerName}</TableCell>
                      <TableCell>{order.customerPhone1}</TableCell>
                      <TableCell>
                        {order.governorate} - {order.city}
                        <br />
                        <span className="text-sm text-muted-foreground">
                          {order.street}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell>{order.shippingType}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openViewDialog(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => openStatusDialog(order)}
                          >
                            <Truck className="h-4 w-4 mr-1" />
                            تحديث
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          #{order._id.slice(-6)}
                        </p>
                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {order.customerName}
                        </p>
                      </div>
                      {getStatusBadge(order.status)}
                    </div>

                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-muted-foreground">الهاتف</dt>
                        <dd className="text-foreground">{order.customerPhone1}</dd>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <dt className="shrink-0 text-muted-foreground">العنوان</dt>
                        <dd className="text-left text-foreground">
                          {order.governorate} - {order.city}، {order.street}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-muted-foreground">نوع الشحن</dt>
                        <dd className="text-foreground">{order.shippingType}</dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => openViewDialog(order)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        عرض
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => openStatusDialog(order)}
                      >
                        <Truck className="h-4 w-4 mr-1" />
                        تحديث
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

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
      <DriverOrderViewDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        order={selectedOrder}
        getStatusBadge={getStatusBadge}
      />

      <DriverStatusUpdateDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        order={selectedOrder}
        newStatus={newStatus}
        onStatusChange={setNewStatus}
        onSubmit={handleUpdateStatus}
      />
    </div>
  );
};


import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Package, Search, Calendar, CheckCircle2, Filter, Download, Clock } from 'lucide-react';
import api from '../../lib/api';
import { Pagination } from '../ui/pagination';
import type { Order } from '../../types';
import { toast } from 'sonner';
import { DeliveriesTable } from "./my-deliveries/DeliveriesTable";
import { DeliveryDetailsDialog } from "./my-deliveries/DeliveryDetailsDialog";
import {
  calculateDeliveryTime,
  formatDate,
  formatDeliveryTime,
  getWeekStart,
} from "./my-deliveries/format";

interface DeliveryStats {
  todayDeliveries: number;
  weekDeliveries: number;
  monthDeliveries: number;
  totalDeliveries: number;
}

export const MyDeliveries: React.FC = () => {
  const [deliveries, setDeliveries] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDeliveriesCount, setTotalDeliveriesCount] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('all'); // all, today, week, month
  const [stats, setStats] = useState<DeliveryStats>({
    todayDeliveries: 0,
    weekDeliveries: 0,
    monthDeliveries: 0,
    totalDeliveries: 0,
  });

  useEffect(() => {
    fetchDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, dateFilter]);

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

  // Helper function to get week start (Saturday)
  const fetchDeliveries = async () => {
    try {

      setLoading(true);
      const params: Record<string, unknown> = {
        page: currentPage,
        limit: 10,
        status: 'Delivered',
      };

      if (searchQuery) {
        params.search = searchQuery;
      }

      const res = await api.get('/api/drivers/my-orders', { params });
      
      if (res.data.success) {
        const orders = res.data.data || [];
        let filteredDeliveries = Array.isArray(orders) ? orders : [];

        // Apply date filter
        if (dateFilter !== 'all') {
          const now = new Date();
          filteredDeliveries = filteredDeliveries.filter((order: Order) => {
            const deliveryDate = new Date(order.updatedAt);
            
            switch (dateFilter) {
              case 'today':
                return deliveryDate.toDateString() === now.toDateString();
              case 'week': {
                const weekStart = getWeekStart(now);
                return deliveryDate >= weekStart && deliveryDate <= now;
              }
              case 'month': {
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                return deliveryDate >= monthStart && deliveryDate <= now;
              }
              default:
                return true;
            }
          });
        }

        setDeliveries(filteredDeliveries);
        setTotalPages(res.data.meta?.totalPages || 1);
        setTotalDeliveriesCount(res.data.meta?.total || filteredDeliveries.length);
        
        // Calculate statistics
        calculateStats(filteredDeliveries);
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      // Don't show error toast on first load if no deliveries yet
    } finally {
      setLoading(false);
    }
  };

  const calculateAverageDeliveryTime = (orders: Order[]): number => {
    if (orders.length === 0) return 0;
    const totalHours = orders.reduce((sum, order) => sum + calculateDeliveryTime(order), 0);
    return Math.round(totalHours / orders.length);
  };

  const calculateStats = (orders: Order[]) => {
    const now = new Date();
    const weekStart = getWeekStart(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayDeliveries = orders.filter(order => 
      new Date(order.updatedAt).toDateString() === now.toDateString()
    ).length;

    const weekDeliveries = orders.filter(order => {
      const orderDate = new Date(order.updatedAt);
      return orderDate >= weekStart && orderDate <= now;
    }).length;

    const monthDeliveries = orders.filter(order => {
      const orderDate = new Date(order.updatedAt);
      return orderDate >= monthStart && orderDate <= now;
    }).length;

    setStats({
      todayDeliveries,
      weekDeliveries,
      monthDeliveries,
      totalDeliveries: orders.length,
    });
  };
  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const exportDeliveries = () => {
    try {
      // Simple CSV export
      const headers = ['رقم الطلب', 'العميل', 'المدينة', 'التكلفة', 'تاريخ التسليم'];
      const rows = deliveries.map(order => [
        order.orderNumber,
        order.customerName,
        order.city,
        order.orderCost.toFixed(2),
        formatDate(new Date(order.updatedAt), 'dd/MM/yyyy HH:mm')
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
      link.download = `my-deliveries-${dateStr}.csv`;
      link.click();

      toast.success('تم تصدير التوصيلات بنجاح');
    } catch {
      toast.error('فشل في تصدير التوصيلات');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">جاري تحميل التوصيلات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-foreground">توصيلاتي المكتملة</h1>
          <p className="text-muted-foreground mt-1">
            سجل كامل لجميع التوصيلات التي قمت بها
          </p>
        </div>
        <Button onClick={exportDeliveries} variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          تصدير التقرير
        </Button>
      </div>

      {/* Period Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="border-border bg-surface">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">إجمالي التوصيلات</p>
                <h3 className="num text-3xl font-bold text-foreground mt-2">{stats.totalDeliveries}</h3>
                <p className="text-xs text-muted-foreground mt-1">طلب مكتمل</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">توصيلات اليوم</p>
                <h3 className="num text-3xl font-bold text-foreground mt-2">{stats.todayDeliveries}</h3>
                <p className="text-xs text-muted-foreground mt-1">طلب</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Package className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">هذا الأسبوع</p>
                <h3 className="num text-3xl font-bold text-foreground mt-2">{stats.weekDeliveries}</h3>
                <p className="text-xs text-muted-foreground mt-1">طلب</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">هذا الشهر</p>
                <h3 className="num text-3xl font-bold text-foreground mt-2">{stats.monthDeliveries}</h3>
                <p className="text-xs text-muted-foreground mt-1">طلب</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-surface">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">متوسط مدة التوصيل</p>
                <h3 className="text-2xl font-bold text-primary mt-2">
                  {formatDeliveryTime(calculateAverageDeliveryTime(deliveries))}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">الوقت المتوقع</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>سجل التوصيلات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="ابحث برقم الطلب أو اسم العميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={dateFilter} onValueChange={setDateFilter} dir="rtl">
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 ml-2" />
                <SelectValue placeholder="تصفية حسب التاريخ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل التوصيلات</SelectItem>
                <SelectItem value="today">اليوم</SelectItem>
                <SelectItem value="week">هذا الأسبوع</SelectItem>
                <SelectItem value="month">هذا الشهر</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {deliveries.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">لا توجد توصيلات مكتملة</p>
            </div>
          ) : (
            <>
              <DeliveriesTable
                deliveries={deliveries}
                onView={handleViewDetails}
                formatDate={formatDate}
                calculateDeliveryTime={calculateDeliveryTime}
                formatDeliveryTime={formatDeliveryTime}
              />

              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={10}
                    totalItems={totalDeliveriesCount}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* View Order Details Dialog */}
      <DeliveryDetailsDialog
        open={isViewDialogOpen}
        order={selectedOrder}
        onOpenChange={setIsViewDialogOpen}
        formatDate={formatDate}
        calculateDeliveryTime={calculateDeliveryTime}
        formatDeliveryTime={formatDeliveryTime}
      />
    </div>
  );
};

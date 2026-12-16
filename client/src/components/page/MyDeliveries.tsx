import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Download } from 'lucide-react';
import api from '../../lib/api';
import type { Order } from '../../types';
import { toast } from 'sonner';

import type { DeliveryStats } from './deliveries/types';
import { MyDeliveriesStats } from './deliveries/MyDeliveriesStats';
import { DeliveriesTableCard } from './deliveries/DeliveriesTableCard';
import { DeliveryViewDialog } from './deliveries/DeliveryViewDialog';import { formatDate } from './deliveries/helpers';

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
  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 6 ? 0 : day + 1; // Saturday is 6
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Helper function to format date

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-[28px]">توصيلاتي المكتملة</h1>
          <p className="text-muted-foreground mt-1">
            سجل كامل لجميع التوصيلات التي قمت بها
          </p>
        </div>
        <Button
          onClick={exportDeliveries}
          variant="outline"
          className="w-full justify-center gap-2 sm:w-auto"
        >
          <Download className="h-4 w-4" />
          تصدير التقرير
        </Button>
      </div>

      {/* Period Stats */}
      <MyDeliveriesStats stats={stats} deliveries={deliveries} />

      <DeliveriesTableCard
        deliveries={deliveries}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        totalPages={totalPages}
        totalCount={totalDeliveriesCount}
        onViewDetails={handleViewDetails}
      />

      <DeliveryViewDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        order={selectedOrder}
      />
    </div>
  );
};


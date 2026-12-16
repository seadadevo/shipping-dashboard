import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";

interface OrderStats {
  total: number;
  pending: number;
  processing: number;
  delivered: number;
  cancelled: number;
}

interface OrderStatsCardsProps {
  orderStats: OrderStats;
  statsLoading: boolean;
}

export function OrderStatsCards({ orderStats, statsLoading }: OrderStatsCardsProps) {
  return (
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
            <div className="text-2xl font-bold text-status-pending">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-status-pending" />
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
            <div className="text-2xl font-bold text-status-processing">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-status-processing" />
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
            <div className="text-2xl font-bold text-status-delivered">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-status-delivered" />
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
            <div className="text-2xl font-bold text-status-cancelled">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-status-cancelled" />
              ) : (
                orderStats.cancelled
              )}
            </div>
          </CardContent>
        </Card>
      </div>
  );
}

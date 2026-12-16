import { Card, CardContent } from '../../ui/card';
import { Package, Calendar, CheckCircle2, Clock } from "lucide-react";
import type { Order } from '../../../types';
import type { DeliveryStats } from './types';
import { formatDeliveryTime, calculateAverageDeliveryTime } from './helpers';

interface MyDeliveriesStatsProps {
  stats: DeliveryStats;
  deliveries: Order[];
}

export function MyDeliveriesStats({ stats, deliveries }: MyDeliveriesStatsProps) {
  return (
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
              <p className="text-sm font-medium text-muted-foreground">متوسط مدة التوصيل</p>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h3 className="num text-xl font-bold text-primary mt-2 leading-tight whitespace-nowrap">
              {formatDeliveryTime(calculateAverageDeliveryTime(deliveries))}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">الوقت المتوقع</p>
          </CardContent>
        </Card>
      </div>
  );
}

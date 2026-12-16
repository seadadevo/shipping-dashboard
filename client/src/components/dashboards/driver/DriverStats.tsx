import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Calendar, CheckCircle2, Package, Truck } from "lucide-react";

interface DriverStatsProps {
  stats: any;
}

export function DriverStats({ stats }: DriverStatsProps) {
  return (
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">توصيلات اليوم</CardTitle>
      <Package className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{stats.todayDeliveries}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">
        توصيلات هذا الأسبوع
      </CardTitle>
      <TrendingUp className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{stats.weekDeliveries}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">
        إجمالي التوصيلات
      </CardTitle>
      <CheckCircle className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{stats.totalDelivered}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">
        الطلبات النشطة
      </CardTitle>
      <Truck className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{stats.pendingDeliveries}</div>
      <p className="text-xs text-muted-foreground mt-1">
        قيد المعالجة والتوصيل
      </p>
    </CardContent>
  </Card>
</div>
  );
}

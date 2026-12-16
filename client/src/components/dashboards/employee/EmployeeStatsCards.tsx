import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Activity, TrendingUp, Package, Users } from "lucide-react";

interface EmployeeStatsCardsProps {
  ordersCount: number;
  ordersRate: number;
  processingCount: number;
  merchantsCount: number;
}

export function EmployeeStatsCards({
  ordersCount,
  ordersRate,
  processingCount,
  merchantsCount,
}: EmployeeStatsCardsProps) {
  return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي الطلبات
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersCount}</div>
            <p className="text-xs text-muted-foreground">جميع الطلبات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معدل النجاح</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {ordersRate}%
            </div>
            <p className="text-xs text-muted-foreground">من إجمالي الطلبات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              طلبات تحتاج معالجة
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {processingCount}
            </div>
            <p className="text-xs text-muted-foreground">تحتاج تدخل النظام</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              التجار النشطين
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{merchantsCount}</div>
            <p className="text-xs text-muted-foreground">تاجر نشط اليوم</p>
          </CardContent>
        </Card>
      </div>
  );
}

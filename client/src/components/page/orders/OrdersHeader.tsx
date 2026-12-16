import { Download, Loader2, RefreshCw } from "lucide-react";
import { exportOrdersToExcel } from "../../../lib/exportUtils";
import { Button } from "../../ui/button";

interface OrdersHeaderProps {
  allOrders: any[];
  loading: boolean;
  onRefresh: () => void;
}

export function OrdersHeader({ allOrders, loading, onRefresh }: OrdersHeaderProps) {
  return (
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
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          تحديث
        </Button>
      </div>
    </div>
  );
}

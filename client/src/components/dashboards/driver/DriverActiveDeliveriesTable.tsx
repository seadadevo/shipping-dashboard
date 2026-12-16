import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Eye, MapPin, Truck } from "lucide-react";

interface DriverActiveDeliveriesTableProps {
  orders: any;
  openStatusDialog: any;
  openViewDialog: any;
  getStatusBadge: any;
}

export function DriverActiveDeliveriesTable({
  orders,
  openStatusDialog,
  openViewDialog,
  getStatusBadge,
}: DriverActiveDeliveriesTableProps) {
  return (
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
  );
}

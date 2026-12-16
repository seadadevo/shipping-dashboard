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
import { Eye, MapPin, User } from "lucide-react";
import type { Order } from "../../../types";

interface DeliveriesTableProps {
  deliveries: Order[];
  onView: (order: Order) => void;
  formatDate: (date: Date, pattern: string) => string;
  calculateDeliveryTime: (order: Order) => number;
  formatDeliveryTime: (hours: number) => string;
}

export function DeliveriesTable({
  deliveries,
  onView,
  formatDate,
  calculateDeliveryTime,
  formatDeliveryTime,
}: DeliveriesTableProps) {
  return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="text-right font-semibold">رقم الطلب</TableHead>
              <TableHead className="text-right font-semibold">العميل</TableHead>
              <TableHead className="text-right font-semibold">المدينة</TableHead>
              <TableHead className="text-right font-semibold">التكلفة</TableHead>
              <TableHead className="text-right font-semibold">تاريخ التسليم</TableHead>
              <TableHead className="text-right font-semibold">مدة التوصيل</TableHead>
              <TableHead className="text-center font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deliveries.map((order) => {
              const deliveredDate = new Date(order.updatedAt);
              const hoursDiff = calculateDeliveryTime(order);
              const isFast = hoursDiff < 24;

              return (
                <TableRow key={order._id}>
                  <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {order.customerName}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {order.city}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-semibold">
                      {order.orderCost.toFixed(2)} ج.م
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">
                        {formatDate(deliveredDate, 'dd MMM yyyy')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(deliveredDate, 'hh:mm a')}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={isFast ? "default" : "secondary"}
                      className={isFast ? "bg-green-100 text-green-800" : ""}
                    >
                      {formatDeliveryTime(hoursDiff)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(order)}
                      className="gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      عرض
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
  );
}

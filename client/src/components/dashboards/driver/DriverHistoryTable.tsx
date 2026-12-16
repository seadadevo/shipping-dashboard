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

interface DriverHistoryTableProps {
  selectedOrder: any;
}

export function DriverHistoryTable({
  selectedOrder,
}: DriverHistoryTableProps) {
  return (
<Table>
  <TableHeader>
    <TableRow>
      <TableHead className="text-right">المنتج</TableHead>
      <TableHead className="text-right">الكمية</TableHead>
      <TableHead className="text-right">الوزن</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {selectedOrder.products.map((product, index) => (
      <TableRow key={index}>
        <TableCell className="text-right">
          {product.productName}
        </TableCell>
        <TableCell className="text-right">
          {product.quantity}
        </TableCell>
        <TableCell className="text-right">
          {product.weight} كجم
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
  );
}

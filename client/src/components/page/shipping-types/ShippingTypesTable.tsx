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
import { Switch } from "../../ui/switch";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import type { ShippingType } from "./ShippingTypeDialog";

interface ShippingTypesTableProps {
  types: ShippingType[];
  loading: boolean;
  formatAdjustment: (amount: number) => string;
  onEdit: (type: ShippingType | null) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

export function ShippingTypesTable({
  types,
  loading,
  formatAdjustment,
  onEdit,
  onToggleStatus,
  onDelete,
}: ShippingTypesTableProps) {
  return (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="text-right">الاسم</TableHead>
        <TableHead className="text-right">الوصف</TableHead>
        <TableHead className="text-center">قيمة التعديل</TableHead>
        <TableHead className="text-center">مدة التوصيل</TableHead>
        <TableHead className="text-center">مفعل</TableHead>
        <TableHead className="text-center">الإجراءات</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {loading ? (
        <TableRow>
          <TableCell colSpan={6} className="text-center">
            جاري تحميل البيانات...
          </TableCell>
        </TableRow>
      ) : types.length > 0 ? (
        types.map((type) => (
          <TableRow key={type._id}>
            <TableCell className="font-medium text-primary">{type.name}</TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {type.description || "لا يوجد وصف"}
            </TableCell>
            <TableCell className="text-center">
              {formatAdjustment(type.adjustmentAmount)}
            </TableCell>
            <TableCell className="text-center">
              <Badge variant="outline" className="text-xs">
                من {type.minDeliveryDays} إلى {type.maxDeliveryDays} يوم
              </Badge>
            </TableCell>
            <TableCell className="text-center">
              <Switch
                checked={type.isActive}
                onCheckedChange={() =>
                  onToggleStatus(type._id, type.isActive)
                }
                aria-label="Toggle status"
              />
            </TableCell>
            <TableCell className="text-center space-x-2 space-x-reverse">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(type)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
              className="mr-2"
                variant="destructive"
                size="sm"
                onClick={() => onDelete(type._id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRow>
          <TableCell colSpan={6} className="text-center">
            لم يتم العثور على أي أنواع شحن.
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
  );
}

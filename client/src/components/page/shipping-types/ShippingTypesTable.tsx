import { Edit, Plus, Trash2, Truck } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Pagination } from "../../ui/pagination";
import { Switch } from "../../ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { AdjustmentBadge } from "./AdjustmentBadge";
import type { ShippingType } from "./types";

interface ShippingTypesTableProps {
  types: ShippingType[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (type: ShippingType) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function ShippingTypesTable({
  types,
  loading,
  onAdd,
  onEdit,
  onDelete,
  onToggleStatus,
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange,
}: ShippingTypesTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center">
            <Truck className="h-5 w-5 ml-2" />
            أنواع الشحن الحالية
          </CardTitle>
          <CardDescription>عرض وتعديل الأنواع المتاحة في النظام</CardDescription>
        </div>
        <Button onClick={onAdd}>
          <Plus className="h-4 w-4 mr-2" />
          إضافة نوع جديد
        </Button>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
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
                    <TableCell className="font-medium text-primary">
                      {type.name}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {type.description || "لا يوجد وصف"}
                    </TableCell>
                    <TableCell className="text-center">
                      <AdjustmentBadge amount={type.adjustmentAmount} />
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="text-xs">
                        من {type.minDeliveryDays} إلى {type.maxDeliveryDays} يوم
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={type.isActive}
                        onCheckedChange={() => onToggleStatus(type._id, type.isActive)}
                        aria-label="Toggle status"
                      />
                    </TableCell>
                    <TableCell className="text-center space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => onEdit(type)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mr-2 text-muted-foreground hover:text-error"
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
        </div>
      </CardContent>
      <div className="p-4">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          itemsPerPage={itemsPerPage}
          totalItems={totalItems}
          onItemsPerPageChange={onItemsPerPageChange}
        />
      </div>
    </Card>
  );
}

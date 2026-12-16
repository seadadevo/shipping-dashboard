import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Button } from "../../ui/button";
import type { Order } from "../../../types";

interface DriverStatusUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  newStatus: string;
  onStatusChange: (value: string) => void;
  onSubmit: () => void;
}

export function DriverStatusUpdateDialog({
  open,
  onOpenChange,
  order,
  newStatus,
  onStatusChange,
  onSubmit,
}: DriverStatusUpdateDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto bg-secondary"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle className="text-right text-blue-600">
              تحديث حالة التوصيل
            </DialogTitle>
            <DialogDescription className="text-right text-primary">
              اختر الحالة الجديدة للطلب
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                الطلب: #{order?._id.slice(-6)}
              </p>
              <p className="text-sm text-muted-foreground">
                العميل: {order?.customerName}
              </p>
            </div>

            <Select value={newStatus} onValueChange={onStatusChange} dir="rtl">
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                {order?.status === "Processing" && (
                  <>
                    <SelectItem value="On the Way">في الطريق</SelectItem>
                    <SelectItem value="Delivered">تم التسليم</SelectItem>
                    <SelectItem value="Cancelled">ملغي</SelectItem>
                  </>
                )}
                {order?.status === "On the Way" && (
                  <>
                    <SelectItem value="Processing">قيد المعالجة</SelectItem>
                    <SelectItem value="Delivered">تم التسليم</SelectItem>
                    <SelectItem value="Cancelled">ملغي</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <p className="text-xs text-muted-foreground">
              {order?.status === "Processing" &&
                'يمكنك نقل الطلب إلى "في الطريق"، "تم التسليم" أو "ملغي"'}
              {order?.status === "On the Way" &&
                'يمكنك إرجاع الطلب إلى "قيد المعالجة"، إتمام "التسليم" أو "إلغاء" الطلب'}
              {order?.status === "Delivered" &&
                "الطلب تم تسليمه بالفعل"}
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button onClick={onSubmit}>تحديث</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}

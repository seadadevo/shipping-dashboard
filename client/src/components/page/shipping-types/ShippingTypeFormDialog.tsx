import { Clock, DollarSign, FileText, Truck } from "lucide-react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import type { ShippingType, ShippingTypeFormData } from "./types";

interface ShippingTypeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingType: ShippingType | null;
  formData: ShippingTypeFormData;
  onFormChange: (data: ShippingTypeFormData) => void;
  onClose: () => void;
  onSave: () => void;
  loading: boolean;
}

export function ShippingTypeFormDialog({
  open,
  onOpenChange,
  editingType,
  formData,
  onFormChange,
  onClose,
  onSave,
  loading,
}: ShippingTypeFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background" dir="rtl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-primary text-center text-blue-600">
            {editingType ? "تعديل نوع الشحن" : "إضافة نوع شحن جديد"}
          </DialogTitle>
          <DialogDescription className="text-center text-primary">
            {editingType
              ? "قم بتحديث بيانات نوع الشحن."
              : "أدخل بيانات نوع الشحن الجديد."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4" dir="rtl">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center">
              <Truck className="h-4 w-4 mr-2" />
              اسم النوع
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => onFormChange({ ...formData, name: e.target.value })}
              placeholder="مثال: شحن سريع (24 ساعة)"
              className="text-right"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="adjustmentAmount" className="flex items-center">
              <DollarSign className="h-4 w-4 mr-2" />
              قيمة التعديل (جنيه)
            </Label>
            <Input
              id="adjustmentAmount"
              type="number"
              step="0.5"
              value={formData.adjustmentAmount}
              onChange={(e) =>
                onFormChange({
                  ...formData,
                  adjustmentAmount: parseFloat(e.target.value) || 0,
                })
              }
              placeholder="0.00"
              className="text-right"
            />
            <p className="text-xs text-muted-foreground">
              أدخل قيمة موجبة للإضافة (مثل 50) أو سالبة للخصم (مثل -20) أو 0 للنوع
              العادي.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minDeliveryDays" className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                الحد الأدنى (أيام)
              </Label>
              <Input
                id="minDeliveryDays"
                type="number"
                min="1"
                value={formData.minDeliveryDays}
                onChange={(e) =>
                  onFormChange({
                    ...formData,
                    minDeliveryDays: parseInt(e.target.value) || 1,
                  })
                }
                placeholder="2"
                className="text-right"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxDeliveryDays" className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                الحد الأقصى (أيام)
              </Label>
              <Input
                id="maxDeliveryDays"
                type="number"
                min="1"
                value={formData.maxDeliveryDays}
                onChange={(e) =>
                  onFormChange({
                    ...formData,
                    maxDeliveryDays: parseInt(e.target.value) || 5,
                  })
                }
                placeholder="5"
                className="text-right"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            مدة التوصيل المتوقعة لهذا النوع من الشحن (مثال: من 2 إلى 5 أيام)
          </p>

          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              الوصف (اختياري)
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                onFormChange({ ...formData, description: e.target.value })
              }
              placeholder="مثال: توصيل خلال 24 ساعة للمناطق المحددة"
              className="text-right"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button onClick={onSave} disabled={loading}>
            {loading ? "جاري الحفظ..." : editingType ? "حفظ التعديلات" : "إضافة النوع"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

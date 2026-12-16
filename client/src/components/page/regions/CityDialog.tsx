import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Loader2, Plus } from "lucide-react";

interface CityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  isSubmitting: boolean;
  governorates: any[];
  cityName: string;
  governorateId: string;
  deliveryFee: string;
  onCityNameChange: (value: string) => void;
  onGovernorateChange: (value: string) => void;
  onDeliveryFeeChange: (value: string) => void;
  onOpenAdd: () => void;
  onReset: () => void;
  onSubmit: () => void;
  error: string | null;
}

export function CityDialog({
  open,
  onOpenChange,
  isEditMode,
  isSubmitting,
  governorates,
  cityName,
  governorateId,
  deliveryFee,
  onCityNameChange,
  onGovernorateChange,
  onDeliveryFeeChange,
  onOpenAdd,
  onReset,
  onSubmit,
  error,
}: CityDialogProps) {
  return (
<Dialog
  open={open}
  onOpenChange={(isOpen) => {
    onOpenChange(isOpen);
    if (!isOpen) onReset(); // Reset on close
  }}
>
  <DialogTrigger asChild>
    <Button
      className="bg-blue-600 hover:bg-blue-700"
      disabled={governorates.length === 0}
      onClick={onOpenAdd}
    >
      <Plus className="h-4 w-4 mr-2" />
      إضافة مدينة
    </Button>
  </DialogTrigger>
  <DialogContent className="bg-background">
    <DialogHeader>
      <DialogTitle className="text-foreground text-center text-blue-600">
        {isEditMode ? "تعديل مدينة" : "إضافة مدينة جديدة"}
      </DialogTitle>
      <DialogDescription className="text-center">
        {governorates.length === 0
          ? "يجب إضافة محافظة أولاً"
          : isEditMode
          ? "قم بتحديث بيانات المدينة"
          : "أدخل بيانات المدينة الجديدة"}
      </DialogDescription>
    </DialogHeader>
    {governorates.length > 0 && (
      <div className="space-y-4" dir="rtl">
        {error && (
          <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4 ml-2" />
            <p className="text-sm">{error}</p>
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="cityName">اسم المدينة</Label>
            <Input
              id="cityName"
              value={cityName}
              onChange={(e) => onCityNameChange(e.target.value)}
              placeholder="أدخل اسم المدينة"
              className="text-right"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cityGovernorate">المحافظة</Label>
            <Select
              value={governorateId}
              onValueChange={onGovernorateChange}
              dir="rtl"
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر المحافظة" />
              </SelectTrigger>
              <SelectContent className="bg-background">
                {/* Show only active governorates when adding/editing */}
                {governorates
                  .filter(
                    (g) =>
                      g.isActive || g._id === governorateId
                  )
                  .map((gov) => (
                    <SelectItem key={gov._id} value={gov._id}>
                      {gov.govName}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="deliveryFee">
              رسوم التوصيل (جنيه)
            </Label>
            <Input
              id="deliveryFee"
              type="number"
              value={deliveryFee}
              onChange={(e) =>
                onDeliveryFeeChange(e.target.value)
              }
              placeholder="35"
              className="text-right"
              disabled={isSubmitting}
              dir="rtl"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 space-x-reverse">
          <Button
            className="ml-2"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isEditMode ? (
              "تحديث"
            ) : (
              "إضافة"
            )}
          </Button>
        </div>
      </div>
    )}
  </DialogContent>
</Dialog>
  );
}

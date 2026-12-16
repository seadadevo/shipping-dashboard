import { AlertCircle, CheckCircle, Loader2, Truck } from "lucide-react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

interface AssignDriverDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedOrderForDriver: any;
  availableDrivers: any[];
  selectedDriver: string;
  setSelectedDriver: (id: string) => void;
  isLoadingDrivers: boolean;
  isAssigningDriver: boolean;
  onAssign: () => void;
  onClose: () => void;
}

export function AssignDriverDialog({
  open,
  onOpenChange,
  selectedOrderForDriver,
  availableDrivers,
  selectedDriver,
  setSelectedDriver,
  isLoadingDrivers,
  isAssigningDriver,
  onAssign,
  onClose,
}: AssignDriverDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-secondary" dir="rtl">
          <DialogHeader dir="rtl">
            <DialogTitle className="flex items-center gap-2 text-blue-600">
              <Truck className="h-5 w-5" />
              تعيين سائق للطلب
            </DialogTitle>
            <DialogDescription className="text-right text-primary">
              اختر السائق المناسب للطلب #{selectedOrderForDriver?._id.slice(-8)}
              <br />
              <span className="text-sm font-medium">
                {selectedOrderForDriver?.governorate} -{" "}
                {selectedOrderForDriver?.city}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isLoadingDrivers ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="mr-2">جاري تحميل السائقين...</span>
              </div>
            ) : availableDrivers.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 mx-auto text-yellow-500 mb-2" />
                <p className="text-sm text-muted-foreground">
                  لا يوجد سائقين متاحين لهذه المدينة
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  يرجى إضافة مدينة {selectedOrderForDriver?.city} إلى أحد
                  السائقين
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label className="text-base">اختر السائق</Label>
                  <Select
                    value={selectedDriver}
                    onValueChange={setSelectedDriver}
                    dir="rtl"
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="اختر سائق من القائمة" />
                    </SelectTrigger>
                    <SelectContent className="bg-background">
                      {availableDrivers.map((driver) => (
                        <SelectItem key={driver._id} value={driver._id}>
                          <div className="flex items-center justify-between w-full">
                            <span className="font-medium">
                              {driver.fullName}
                            </span>
                            <span className="text-sm text-muted-foreground mr-2">
                              {driver.phoneNumber}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    متاح {availableDrivers.length} سائق لهذه المدينة
                  </p>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                  <p className="text-sm text-yellow-800">
                    <strong>ملاحظة:</strong> عند تعيين السائق، سيتم تحويل حالة
                    الطلب إلى "قيد المعالجة" تلقائياً
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isAssigningDriver}
            >
              إلغاء
            </Button>
            <Button
              onClick={onAssign}
              disabled={
                isAssigningDriver ||
                !selectedDriver ||
                availableDrivers.length === 0
              }
            >
              {isAssigningDriver ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري التعيين...
                </>
              ) : (
                <>
                  <CheckCircle className="ml-2 h-4 w-4" />
                  تعيين وتحويل للمعالجة
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
  );
}

import type { Dispatch, SetStateAction } from "react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import type { Governorate } from "../../../types";

interface CityFormDialogProps {
  isCityDialogOpen: boolean;
  setIsCityDialogOpen: Dispatch<SetStateAction<boolean>>;
  resetCityForm: () => void;
  handleOpenAddCityDialog: () => void;
  handleCityFormSubmit: () => void;
  governorates: Governorate[];
  error: string | null;
  isEditMode: boolean;
  isSubmitting: boolean;
  newCityName: string;
  setNewCityName: Dispatch<SetStateAction<string>>;
  newCityGovernorate: string;
  setNewCityGovernorate: Dispatch<SetStateAction<string>>;
  newCityDeliveryFee: string;
  setNewCityDeliveryFee: Dispatch<SetStateAction<string>>;
}

export function CityFormDialog({
  isCityDialogOpen,
  setIsCityDialogOpen,
  resetCityForm,
  handleOpenAddCityDialog,
  handleCityFormSubmit,
  governorates,
  error,
  isEditMode,
  isSubmitting,
  newCityName,
  setNewCityName,
  newCityGovernorate,
  setNewCityGovernorate,
  newCityDeliveryFee,
  setNewCityDeliveryFee,
}: CityFormDialogProps) {
  return (
      <Dialog
        open={isCityDialogOpen}
        onOpenChange={(isOpen) => {
          setIsCityDialogOpen(isOpen);
          if (!isOpen) resetCityForm(); // Reset on close
        }}
      >
        <DialogTrigger asChild>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            disabled={governorates.length === 0}
            onClick={handleOpenAddCityDialog}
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
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="أدخل اسم المدينة"
                    className="text-right"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cityGovernorate">المحافظة</Label>
                  <Select
                    value={newCityGovernorate}
                    onValueChange={setNewCityGovernorate}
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
                            g.isActive || g._id === newCityGovernorate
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
                    value={newCityDeliveryFee}
                    onChange={(e) =>
                      setNewCityDeliveryFee(e.target.value)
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
                  onClick={() => setIsCityDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleCityFormSubmit}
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

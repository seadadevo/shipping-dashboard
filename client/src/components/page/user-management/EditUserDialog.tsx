import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import type { User } from "../../../types";

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  formData: any;
  setFormData: (updater: any) => void;
  onSubmit: () => void;
  saving: boolean;
}

export function EditUserDialog({
  open,
  onOpenChange,
  user,
  formData,
  setFormData,
  onSubmit,
  saving,
}: EditUserDialogProps) {
  return (
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="bg-background">
    <DialogHeader>
      <DialogTitle className="text-blue-600 text-center" dir="rtl">
        تعديل بيانات المستخدم
      </DialogTitle>
    </DialogHeader>
    {selectedUser && (
      <div className="space-y-4">
        <Input
          value={formData.fullName}
          onChange={(e) => handleChange("fullName", e.target.value)}
          placeholder="الاسم الكامل"
        />
        {formErrors.fullName && (
          <p className="text-red-500 text-sm mt-1">
            {formErrors.fullName}
          </p>
        )}
        <Input
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="البريد الإلكتروني"
        />
        {formErrors.email && (
          <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
        )}
        <Button
          onClick={() => updateUser?.(selectedUser._id)}
          className="bg-blue-600 hover:bg-blue-700 text-white w-full"
        >
          حفظ التغييرات
        </Button>
      </div>
    )}
  </DialogContent>
</Dialog>
  );
}

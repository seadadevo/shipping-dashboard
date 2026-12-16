import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import type { User } from "../../../types";

interface UserEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUser: User | null;
  formData: { fullName: string; email: string };
  formErrors: { fullName?: string; email?: string };
  onChange: (field: string, value: string) => void;
  onSave: (id: string) => void;
}

export function UserEditDialog({
  open,
  onOpenChange,
  selectedUser,
  formData,
  formErrors,
  onChange,
  onSave,
}: UserEditDialogProps) {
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
                onChange={(e) => onChange("fullName", e.target.value)}
                placeholder="الاسم الكامل"
              />
              {formErrors.fullName && (
                <p className="text-red-500 text-sm mt-1">
                  {formErrors.fullName}
                </p>
              )}
              <Input
                value={formData.email}
                onChange={(e) => onChange("email", e.target.value)}
                placeholder="البريد الإلكتروني"
              />
              {formErrors.email && (
                <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
              )}
              <Button
                onClick={() => onSave(selectedUser._id)}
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

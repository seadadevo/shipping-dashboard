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
import { Loader2, Plus } from "lucide-react";

interface GovernorateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  isSubmitting: boolean;
  name: string;
  code: string;
  onNameChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onOpenAdd: () => void;
  onReset: () => void;
  onSubmit: () => void;
  error: string | null;
}

export function GovernorateDialog({
  open,
  onOpenChange,
  isEditMode,
  isSubmitting,
  name,
  code,
  onNameChange,
  onCodeChange,
  onOpenAdd,
  onReset,
  onSubmit,
  error,
}: GovernorateDialogProps) {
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
      onClick={onOpenAdd}
    >
      <Plus className="h-4 w-4 mr-2" />
      إضافة محافظة
    </Button>
  </DialogTrigger>
  <DialogContent className="bg-background">
    <DialogHeader>
      <DialogTitle className="text-blue-600 text-center">
        {isEditMode ? "تعديل محافظة" : "إضافة محافظة جديدة"}
      </DialogTitle>
      <DialogDescription className="text-foreground text-center">
        {isEditMode
          ? "قم بتحديث بيانات المحافظة"
          : "أدخل بيانات المحافظة الجديدة"}
      </DialogDescription>
    </DialogHeader>
    <div className="space-y-4" dir="rtl">
      {error && (
        <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
          <AlertCircle className="h-4 w-4 ml-2" />
          <p className="text-sm">{error}</p>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="govName">اسم المحافظة</Label>
        <Input
          id="govName"
          value={name}
          onChange={(e) =>
            onNameChange(e.target.value)
          }
          placeholder="أدخل اسم المحافظة"
          className="text-right"
          disabled={isSubmitting}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="govCode">رمز المحافظة</Label>
        <Input
          id="govCode"
          value={code}
          onChange={(e) =>
            onCodeChange(e.target.value.toUpperCase())
          }
          placeholder="مثال: CAI"
          className="text-right"
          disabled={isSubmitting}
        />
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
  </DialogContent>
</Dialog>
  );
}

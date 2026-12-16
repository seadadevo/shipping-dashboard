import { Loader2, Trash2 } from "lucide-react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { User } from "../../../types";

interface UserDeleteDialogProps {
  userToDelete: User | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting: boolean;
  deleteError: string | null;
}

export function UserDeleteDialog({
  userToDelete,
  onOpenChange,
  onConfirm,
  isDeleting,
  deleteError,
}: UserDeleteDialogProps) {
  return (
      <Dialog
        open={!!userToDelete}
        onOpenChange={(isOpen) => !isOpen && onOpenChange(false)}
      >
        <DialogContent className="bg-background text-right" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-blue-600 text-right">تأكيد الحذف</DialogTitle>
            <DialogDescription className="text-primary text-right">
              هل أنت متأكد أنك تريد حذف المستخدم{" "}
              {userToDelete?.fullName}؟
              <br />
              لا يمكن التراجع عن هذا الإجراء.
            </DialogDescription>
          </DialogHeader>
          {deleteError && <p className="text-sm text-red-600">{deleteError}</p>}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
            >
              إلغاء
            </Button>
            <Button
              className="text-white ml-1 border-2 mr-2"
              variant="destructive"
              onClick={onConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              تأكيد الحذف
            </Button>
          </div>
        </DialogContent>
      </Dialog>
  );
}

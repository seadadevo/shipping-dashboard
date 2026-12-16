import { Loader2, Trash2 } from "lucide-react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";

interface OrderDeleteDialogProps {
  orderToDelete: any;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting: boolean;
  error: string | null;
}

export function OrderDeleteDialog({
  orderToDelete,
  onOpenChange,
  onConfirm,
  isDeleting,
  error,
}: OrderDeleteDialogProps) {
  return (
      <Dialog
        open={!!orderToDelete}
        onOpenChange={(isOpen) => !isOpen && onOpenChange(false)}
      >
        <DialogContent className="bg-blue-50">
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
            <DialogDescription>
              هل أنت متأكد أنك تريد حذف الطلب رقم #
              {orderToDelete?._id.slice(-8)}؟
              <br />
              لا يمكن التراجع عن هذا الإجراء.
            </DialogDescription>
          </DialogHeader>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
            >
              إلغاء
            </Button>
            <Button
              className="text-[red] ml-1 border-2"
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

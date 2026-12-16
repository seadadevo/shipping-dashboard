import { Button } from '../../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Trash2, Loader2 } from "lucide-react";
import type { Order } from '../../../types';

interface MyOrderDeleteDialogProps {
  orderToDelete: Order | null;
  setOrderToDelete: (order: Order | null) => void;
  isDeleting: boolean;
  error: string | null;
  handleConfirmDelete: () => void;
}

export function MyOrderDeleteDialog({
  orderToDelete,
  setOrderToDelete,
  isDeleting,
  error,
  handleConfirmDelete,
}: MyOrderDeleteDialogProps) {
  return (
      <Dialog
        open={!!orderToDelete}
        onOpenChange={(isOpen) => !isOpen && setOrderToDelete(null)}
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
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <Button
              variant="outline"
              onClick={() => setOrderToDelete(null)}
              disabled={isDeleting}
            >
              إلغاء
            </Button>
            <Button
              className="text-[red] ml-1 border-2"
              variant="destructive"
              onClick={handleConfirmDelete}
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

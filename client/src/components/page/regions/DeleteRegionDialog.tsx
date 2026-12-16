import type { Dispatch, SetStateAction } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../ui/alert-dialog";
import { AlertCircle, Loader2 } from "lucide-react";

interface DeleteRegionDialogProps {
  isDeleteAlertOpen: boolean;
  setIsDeleteAlertOpen: Dispatch<SetStateAction<boolean>>;
  itemToDelete: { id: string; type: "governorate" | "city" } | null;
  error: string | null;
  isSubmitting: boolean;
  setError: Dispatch<SetStateAction<string | null>>;
  handleConfirmDelete: () => void;
}

export function DeleteRegionDialog({
  isDeleteAlertOpen,
  setIsDeleteAlertOpen,
  itemToDelete,
  error,
  isSubmitting,
  setError,
  handleConfirmDelete,
}: DeleteRegionDialogProps) {
  return (
  <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
    <AlertDialogContent className="bg-background" dir="rtl">
      <AlertDialogHeader>
        <AlertDialogTitle className="text-right text-blue-600">هل أنت متأكد؟</AlertDialogTitle>
        <AlertDialogDescription className="text-right text-primary">
          هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف العنصر نهائياً.
          {itemToDelete?.type === "governorate" &&
            " (ملاحظة: لا يمكن حذف المحافظة إذا كانت تحتوي على مدن)."}
        </AlertDialogDescription>
      </AlertDialogHeader>
      {error && (
        <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
          <AlertCircle className="h-4 w-4 ml-2" />
          <p className="text-sm">{error}</p>
        </div>
      )}
      <AlertDialogFooter>
        <AlertDialogCancel
          onClick={() => {
            setIsDeleteAlertOpen(false);
            setError(null);
          }}
          disabled={isSubmitting}
        >
          إلغاء
        </AlertDialogCancel>
        <AlertDialogAction
          onClick={handleConfirmDelete}
          disabled={isSubmitting}
          className="bg-red-600 hover:bg-red-700"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "نعم، قم بالحذف"
          )}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  );
}


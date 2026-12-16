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

interface ShippingTypeDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
  loading: boolean;
}

export function ShippingTypeDeleteDialog({
  open,
  onOpenChange,
  onDelete,
  loading,
}: ShippingTypeDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-background" dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground text-right">
            هل أنت متأكد؟
          </AlertDialogTitle>
          <AlertDialogDescription className="text-right text-primary">
            هل تريد بالتأكيد حذف نوع الشحن هذا؟ لا يمكن التراجع عن هذا الإجراء.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            onClick={onDelete}
            className="bg-destructive hover:bg-destructive/90"
            disabled={loading}
          >
            {loading ? "جاري الحذف..." : "حذف"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

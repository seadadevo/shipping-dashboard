import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { User } from "../../../types";

interface UserDetailsDialogProps {
  open: boolean;
  user: User | null;
  onOpenChange: (open: boolean) => void;
  getRoleLabel: (role: string) => string;
}

export function UserDetailsDialog({
  open,
  user,
  onOpenChange,
  getRoleLabel,
}: UserDetailsDialogProps) {
  return (
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="bg-background">
    <DialogHeader>
      <DialogTitle className="text-blue-600 text-center" dir="rtl">
        تفاصيل المستخدم
      </DialogTitle>
    </DialogHeader>
    {user && (
      <div className="space-y-3 text-right">
        <p>{user.fullName}: الاسم</p>
        <p>{user.email} :البريد الإلكتروني</p>
        <p>الدور: {getRoleLabel(user.userType)}</p>
        <p>الهاتف: {user.phone}</p>
      </div>
    )}
  </DialogContent>
</Dialog>
  );
}

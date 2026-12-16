import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { User } from "../../../types";

interface UserViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUser: User | null;
  getRoleLabel: (role: string) => string;
}

export function UserViewDialog({
  open,
  onOpenChange,
  selectedUser,
  getRoleLabel,
}: UserViewDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle className="text-blue-600 text-center" dir="rtl">
              تفاصيل المستخدم
            </DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-3 text-right">
              <p>{selectedUser.fullName}: الاسم</p>
              <p>{selectedUser.email} :البريد الإلكتروني</p>
              <p>الدور: {getRoleLabel(selectedUser.userType)}</p>
              <p>الهاتف: {selectedUser.phone}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
  );
}

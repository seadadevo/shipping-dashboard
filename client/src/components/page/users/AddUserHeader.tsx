import { Button } from "../../ui/button";
import { ArrowRight } from "lucide-react";
import type { AddUserType } from "../../../hooks/useAddUserForm";

interface AddUserHeaderProps {
  userType: AddUserType;
  onBack: () => void;
}

export function AddUserHeader({ userType, onBack }: AddUserHeaderProps) {
  return (
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Button
            className="ml-3 cursor-pointer"
            variant="outline"
            onClick={onBack}
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            العودة
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              إضافة{" "}
              {userType === "merchant"
                ? "تاجر"
                : userType === "employee"
                ? "موظف"
                : "مندوب"}{" "}
              جديد
            </h1>
            <p className="text-sm text-muted-foreground">
              أدخل بيانات{" "}
              {userType === "merchant"
                ? "التاجر"
                : userType === "employee"
                ? "موظف"
                : "مندوب"}{" "}
              الجديد لإنشاء حساب في النظام
            </p>
          </div>
        </div>
      </div>
  );
}

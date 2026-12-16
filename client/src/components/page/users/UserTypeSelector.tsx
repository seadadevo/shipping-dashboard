import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Store, User } from "lucide-react";
import type { AddUserType } from "../../../hooks/useAddUserForm";

interface UserTypeSelectorProps {
  userType: AddUserType;
  setUserType: (value: AddUserType) => void;
}

export function UserTypeSelector({ userType, setUserType }: UserTypeSelectorProps) {
  return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>نوع المستخدم</CardTitle>
          <CardDescription>اختر نوع الحساب المراد إنشاؤه</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button
              onClick={() => setUserType("employee")}
              className={`flex-1 cursor-pointer transition-all duration-200 font-semibold ${
                userType === "employee"
                  ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border"
              }`}
            >
              <Store
                className={`h-4 w-4 mr-2 ${
                  userType === "employee" ? "text-white" : "text-gray-500"
                }`}
              />
              موظف
            </Button>

            <Button
              onClick={() => setUserType("merchant")}
              className={`flex-1 cursor-pointer transition-all duration-200 font-semibold ${
                userType === "merchant"
                  ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border"
              }`}
            >
              <Store
                className={`h-4 w-4 mr-2 ${
                  userType === "merchant" ? "text-white" : "text-gray-500"
                }`}
              />
              تاجر
            </Button>

            <Button
              onClick={() => setUserType("courier")}
              className={`flex-1 cursor-pointer transition-all duration-200 font-semibold ${
                userType === "courier"
                  ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border"
              }`}
            >
              <User
                className={`h-4 w-4 mr-2 ${
                  userType === "courier" ? "text-white" : "text-gray-500"
                }`}
              />
              مندوب توصيل
            </Button>
          </div>
        </CardContent>
      </Card>
  );
}

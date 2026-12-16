import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { User, Mail, Lock, Phone, MapPin, Eye, EyeOff } from "lucide-react";
import type { AddUserFormData, AddUserType } from "../../../hooks/useAddUserForm";

interface BasicInfoCardProps {
  userType: AddUserType;
  formData: AddUserFormData;
  handleInputChange: (field: string, value: string) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
}

export function BasicInfoCard({
  userType,
  formData,
  handleInputChange,
  showPassword,
  setShowPassword,
}: BasicInfoCardProps) {
  return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>البيانات الأساسية</CardTitle>
          <CardDescription>
            المعلومات الشخصية ومعلومات تسجيل الدخول والفرع
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* المجموعة الأولى: الاسم والبريد الإلكتروني */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* الاسم الكامل */}
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center">
                <User className="h-4 w-4 ml-1 text-primary" />
                الاسم الكامل *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="أدخل الاسم الكامل"
                className="text-right"
                required
              />
            </div>

            {/* البريد الإلكتروني */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center">
                <Mail className="h-4 w-4 ml-1 text-primary" />
                البريد الإلكتروني *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="example@domain.com"
                className="text-right"
                required
              />
            </div>
          </div>

          {/* فاصل مرئي */}
          <div className="border-t pt-6" />

          {/* المجموعة الثانية: كلمة المرور ورقم الهاتف */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* كلمة المرور */}
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center">
                <Lock className="h-4 w-4 ml-1 text-primary" />
                كلمة المرور *
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  placeholder="أدخل كلمة مرور قوية"
                  className="text-right pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* رقم الهاتف */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center">
                <Phone className="h-4 w-4 ml-1 text-primary" />
                رقم الهاتف *
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="05xxxxxxxx"
                className="text-right"
                required
              />
            </div>
          </div>

          {/* فاصل مرئي */}
          <div className="border-t pt-6" />

          {(userType === "merchant" || userType === "courier") && (
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center">
                <MapPin className="h-4 w-4 ml-1 text-primary" />
                العنوان *
              </Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                placeholder="أدخل العنوان التفصيلي"
                className="text-right"
                rows={3}
                required
              />
            </div>
          )}
        </CardContent>
      </Card>
  );
}

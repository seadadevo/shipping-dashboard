import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Store, DollarSign, Percent } from "lucide-react";
import type { AddUserFormData } from "../../../hooks/useAddUserForm";

interface MerchantInfoCardProps {
  formData: AddUserFormData;
  handleInputChange: (field: string, value: string) => void;
}

export function MerchantInfoCard({ formData, handleInputChange }: MerchantInfoCardProps) {
  return (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>معلومات المتجر والتكاليف</CardTitle>
            <CardDescription>
              بيانات المتجر والتكاليف الخاصة للشحن والرفض
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* اسم المتجر */}
            <div className="space-y-2">
              <Label htmlFor="storeName" className="flex items-center">
                <Store className="h-4 w-4 ml-1 text-primary" />
                اسم المتجر *
              </Label>
              <Input
                id="storeName"
                value={formData.storeName}
                onChange={(e) => handleInputChange("storeName", e.target.value)}
                placeholder="أدخل اسم المتجر"
                className="text-right"
                required
              />
            </div>

            {/* فاصل مرئي */}
            <div className="border-t pt-6" />

            {/* تكلفة البيك أب ونسبة الرفض */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pickupCost" className="flex items-center">
                  <DollarSign className="h-4 w-4 ml-1 text-primary" />
                  تكلفة الاستلام الخاص (جنية) *
                </Label>
                <Input
                  id="pickupCost"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.pickupCost}
                  onChange={(e) =>
                    handleInputChange("pickupCost", e.target.value)
                  }
                  placeholder="0.00"
                  className="text-right"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="rejectionFeePercentage"
                  className="flex items-center"
                >
                  <Percent className="h-4 w-4 ml-1 text-primary" />
                  نسبة تحمل التاجر للطلبات المرفوضة (%) *
                </Label>
                <Input
                  id="rejectionFeePercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.rejectionFeePercentage}
                  onChange={(e) =>
                    handleInputChange("rejectionFeePercentage", e.target.value)
                  }
                  placeholder="0.0"
                  className="text-right"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>
  );
}

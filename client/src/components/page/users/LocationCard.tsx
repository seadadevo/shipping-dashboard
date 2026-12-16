import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { MapPin, Loader2 } from "lucide-react";
import type { AddUserFormData } from "../../../hooks/useAddUserForm";
import type { Governorate, City } from "../../../types";

interface LocationCardProps {
  formData: AddUserFormData;
  handleInputChange: (field: string, value: string) => void;
  handleGovernorateChange: (governorateId: string) => void;
  governorates: Governorate[];
  availableCities: City[];
  isLoadingGovernorates: boolean;
  isLoadingCities: boolean;
}

export function LocationCard({
  formData,
  handleInputChange,
  handleGovernorateChange,
  governorates,
  availableCities,
  isLoadingGovernorates,
  isLoadingCities,
}: LocationCardProps) {
  return (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>الموقع الجغرافي</CardTitle>
            <CardDescription>المحافظة والمدينة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              {/* المحافظة */}
              <div className="space-y-2">
                <Label htmlFor="governorate" className="flex items-center">
                  <MapPin className="h-4 w-4 ml-1 text-primary" />
                  المحافظة *
                </Label>
                <Select
                  value={formData.governorateId}
                  onValueChange={handleGovernorateChange}
                  disabled={isLoadingGovernorates}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLoadingGovernorates
                          ? "جاري التحميل..."
                          : "اختر المحافظة"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingGovernorates ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : (
                      governorates
                        .filter((g) => g.isActive !== false)
                        .map((governorate) => (
                          <SelectItem
                            key={governorate._id}
                            value={governorate._id}
                          >
                            {governorate.govName}
                          </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* المدينة */}
              <div className="space-y-2">
                <Label htmlFor="city" className="flex items-center">
                  <MapPin className="h-4 w-4 ml-1 text-primary" />
                  المدينة *
                </Label>
                <Select
                  value={formData.cityId}
                  onValueChange={(value) => handleInputChange("cityId", value)}
                  disabled={!formData.governorateId || isLoadingCities}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLoadingCities
                          ? "جاري التحميل..."
                          : !formData.governorateId
                          ? "اختر المحافظة أولاً"
                          : availableCities.length === 0
                          ? "لا توجد مدن متاحة"
                          : "اختر المدينة"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingCities ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : (
                      availableCities.map((city) => (
                        <SelectItem key={city._id} value={city._id}>
                          {city.cityName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
  );
}

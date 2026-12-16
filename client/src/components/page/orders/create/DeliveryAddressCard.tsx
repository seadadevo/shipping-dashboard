import type { City, Governorate } from "../../../../types";
import { Badge } from "../../../ui/badge";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { Checkbox } from "../../../ui/checkbox";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { MapPin } from "lucide-react";
import { Select } from "../../../ui/select";
import { SelectContent } from "../../../ui/select";
import { SelectItem } from "../../../ui/select";
import { SelectTrigger } from "../../../ui/select";
import { SelectValue } from "../../../ui/select";

interface DeliveryAddressCardProps {
  governoratesList: Governorate[];
  availableCities: City[];
  weightSettings: any;
  formData: any;
  handleInputChange: any;
  handleGovernorateChange: any;
  handleCityChange: any;
}

export function DeliveryAddressCard({
  governoratesList,
  availableCities,
  weightSettings,
  formData,
  handleInputChange,
  handleGovernorateChange,
  handleCityChange
}: DeliveryAddressCardProps) {
  return (
<Card className="shadow-sm">
    <CardHeader className="bg-secondary border-b pb-4 mb-4">
        <CardTitle className='flex items-center text-lg'><MapPin className='h-5 w-5 mx-2 text-orange-600'/> عنوان التوصيل</CardTitle>
    </CardHeader>
    <CardContent className='space-y-5'>
        <div className='grid gap-6 md:grid-cols-2'>
            <div className='space-y-2'>
                <Label className="text-base">المحافظة <span className="text-red-500">*</span></Label>
                <Select value={formData.governorateName} onValueChange={handleGovernorateChange} dir='rtl'>
                    <SelectTrigger className="h-11"><SelectValue placeholder="اختر المحافظة" /></SelectTrigger>
                    <SelectContent className='bg-background'>{governoratesList.map(g => <SelectItem key={g._id} value={g.govName}>{g.govName}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className='space-y-2'>
                <Label className="text-base">المدينة <span className="text-red-500">*</span></Label>
                <Select 
                    value={formData.cityName} 
                    onValueChange={handleCityChange} 
                    disabled={!formData.governorateName || availableCities.length === 0} 
                    dir="rtl"
                >
                    <SelectTrigger className="h-11">
                        <SelectValue placeholder={
                            !formData.governorateName 
                                ? "اختر المحافظة أولاً" 
                                : availableCities.length === 0 
                                    ? "لا توجد مدن متاحة" 
                                    : "اختر المدينة"
                        } />
                    </SelectTrigger>
                    <SelectContent className='bg-background'>
                        {availableCities.length > 0 ? (
                            availableCities.map(c => (
                                <SelectItem key={c._id} value={c.cityName}>
                                    <div className="flex justify-between w-full gap-4">
                                        <span>{c.cityName}</span>
                                        <Badge variant="secondary" className="text-xs">{c.shippingCost} ج.م</Badge>
                                    </div>
                                </SelectItem>
                            ))
                        ) : (
                            <div className="p-2 text-center text-muted-foreground text-sm">
                                {!formData.governorateName ? "اختر المحافظة أولاً" : "جاري تحميل المدن..."}
                            </div>
                        )}
                    </SelectContent>
                </Select>
                {availableCities.length > 0 && (
                    <p className="text-xs text-green-600">✓ {availableCities.length} مدينة متاحة</p>
                )}
            </div>
        </div>
        <div className='grid gap-6 md:grid-cols-3'>
          <div className='space-y-2'>
              <Label className="text-base">القرية (اختياري)</Label>
              <Input 
                  value={formData.village} 
                  onChange={(e)=>handleInputChange('village', e.target.value)} 
                  className='text-right h-11'
                  placeholder="اسم القرية إن وجدت"
                  disabled={!formData.villageDelivery} // هنا نمنع الكتابة إذا لم يتم تفعيل checkbox
              />
          </div>
          <div className='space-y-2 md:col-span-2'>
              <Label className="text-base">الشارع / العنوان بالتفصيل <span className="text-red-500">*</span></Label>
              <Input 
                  value={formData.street} 
                  onChange={(e)=>handleInputChange('street', e.target.value)} 
                  className='text-right h-11'
                  placeholder="مثال: 15 شارع الجمهورية، بجوار المسجد الكبير، الدور الثاني"
              />
          </div>
      </div>

      <div className="flex items-center space-x-2 space-x-reverse bg-orange-50 p-4 rounded-md border border-orange-100">
          <Checkbox 
              id="villageDelivery" 
              className='ml-2 border-orange-500' 
              checked={formData.villageDelivery} 
              onCheckedChange={(c) => handleInputChange('villageDelivery', c as boolean)} 
          />
          <Label htmlFor="villageDelivery" className="cursor-pointer font-medium text-orange-800">
              هل تريد التوصيل إلى قرية؟ {weightSettings && (
                  <span className="text-orange-600">(تطبق رسوم توصيل إضافية وقدرها <strong>{weightSettings.villageDeliveryCost || 0} جنيه</strong>)</span>
              )}
          </Label>
      </div>

    </CardContent>
</Card>
  );
}

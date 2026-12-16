import { paymentTypes } from "./constants";
import type { ShippingType } from "../../../../types";
import { Badge } from "../../../ui/badge";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { Clock } from "lucide-react";
import { DollarSign } from "lucide-react";
import { Label } from "../../../ui/label";
import { Select } from "../../../ui/select";
import { SelectContent } from "../../../ui/select";
import { SelectItem } from "../../../ui/select";
import { SelectTrigger } from "../../../ui/select";
import { SelectValue } from "../../../ui/select";
import { Textarea } from "../../../ui/textarea";

interface ShippingDetailsCardProps {
  shippingTypesList: ShippingType[];
  formData: any;
  handleInputChange: any;
}

export function ShippingDetailsCard({
  shippingTypesList,
  formData,
  handleInputChange
}: ShippingDetailsCardProps) {
  return (
<Card className="shadow-sm">
  <CardHeader className="bg-secondary border-b pb-4 mb-4">
      <CardTitle className='flex items-center text-lg'><DollarSign className='h-5 w-5 mx-2 text-green-600'/> تفاصيل الشحن والدفع</CardTitle>
  </CardHeader>
  <CardContent className='space-y-5'>
      <div className="grid gap-6 md:grid-cols-2">
          <div className='space-y-2'>
              <Label className="text-base">نوع الشحن <span className="text-red-500">*</span></Label>
              <Select
                  value={formData.shippingType}
                  onValueChange={(v) => handleInputChange('shippingType', v)}
                  dir="rtl"
                  >
                  <SelectTrigger className="h-11">
                      <SelectValue>
                      {formData.shippingType && (() => {
                          const selected = shippingTypesList.find(t => t.name === formData.shippingType);
                          return selected ? `${selected.name}` : "";
                      })()}
                      </SelectValue>
                  </SelectTrigger>

                  <SelectContent className='bg-background'>
                      {shippingTypesList.map(t => (
                      <SelectItem key={t._id} value={t.name}>
                          <div className="flex flex-col gap-1">
                          <div className="flex justify-between w-full">
                              <span className="font-medium text-blue-600">{t.name}</span>
                              <Badge variant={t.adjustmentAmount > 0 ? "destructive" : "secondary"}>
                              {t.adjustmentAmount > 0 ? `+${t.adjustmentAmount}` : t.adjustmentAmount} ج
                              </Badge>
                          </div>
                          <p className="text-xs text-gray-500">{t.description}</p>
                          </div>
                      </SelectItem>
                      ))}
                  </SelectContent>
              </Select>
              
              {/* معلومات نوع الشحن المحدد */}
              {formData.shippingType && (() => {
                  const selectedShipping = shippingTypesList.find(t => t.name === formData.shippingType);
                  return selectedShipping && selectedShipping.minDeliveryDays && selectedShipping.maxDeliveryDays ? (
                      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3 mt-2">
                          <div className="flex items-start gap-2">
                              <Clock className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                              <div className="text-sm text-blue-900">
                                  <p className="font-bold mb-1">مدة التوصيل المتوقعة:</p>
                                  <p className="text-blue-800">
                                      من <strong>{selectedShipping.minDeliveryDays}</strong> إلى <strong>{selectedShipping.maxDeliveryDays}</strong> يوم
                                  </p>
                                  {selectedShipping.adjustmentAmount > 0 && (
                                      <p className="text-xs text-blue-700 mt-1">
                                          رسوم إضافية: <strong>+{selectedShipping.adjustmentAmount} جنيه</strong>
                                      </p>
                                  )}
                              </div>
                          </div>
                      </div>
                  ) : null;
              })()}
          </div>
          <div className='space-y-2'>
              <Label className="text-base">نوع الدفع <span className="text-red-500">*</span></Label>
              <Select value={formData.paymentType} onValueChange={(v) => handleInputChange('paymentType', v)} dir="rtl">
                  <SelectTrigger className="h-11"><SelectValue placeholder="اختر الطريقة" /></SelectTrigger>
                  <SelectContent className='bg-background'>{paymentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
          </div>
      </div>
      
      <div className='space-y-2'>
          <Label className="text-base">ملاحظات إضافية</Label>
          <Textarea 
              value={formData.notes} 
              onChange={(e)=>handleInputChange('notes', e.target.value)} 
              className='text-right min-h-[80px]'
              placeholder="أي تعليمات خاصة للتوصيل، مثال: الاتصال قبل الوصول بساعة..."
          />
      </div>
  </CardContent>
</Card>
  );
}

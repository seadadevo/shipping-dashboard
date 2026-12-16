import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardDescription } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { DollarSign } from "lucide-react";
import { Info } from "lucide-react";
import { Table } from "../../../ui/table";
import { TableBody } from "../../../ui/table";
import { TableCell } from "../../../ui/table";
import { TableHead } from "../../../ui/table";
import { TableHeader } from "../../../ui/table";
import { TableRow } from "../../../ui/table";

interface CostBreakdownCardProps {
  weightSettings: any;
  formData: any;
  calculatedCost: any;
  costBreakdown: any;
  calculateTotalWeight: any;
}

export function CostBreakdownCard({
  weightSettings,
  formData,
  calculatedCost,
  costBreakdown,
  calculateTotalWeight
}: CostBreakdownCardProps) {
  return (
<Card className="shadow-lg border-2 border-green-200">
  <CardHeader className="border-b border-border bg-muted">
    <CardTitle className="flex items-center text-lg text-green-800">
      <DollarSign className="h-6 w-6 mx-2 text-green-600" />
      تفاصيل حساب التكلفة
    </CardTitle>
    <CardDescription className="text-green-700">
      شرح كامل لكيفية حساب تكلفة الشحن
    </CardDescription>
  </CardHeader>
  <CardContent className="p-6">
    <div className="overflow-hidden rounded-lg border border-green-200">
      <Table>
        <TableHeader>
          <TableRow className="bg-green-50 hover:bg-green-50">
            <TableHead className="text-right font-bold text-green-900">البند</TableHead>
            <TableHead className="text-right font-bold text-green-900">التفاصيل</TableHead>
            <TableHead className="text-right font-bold text-green-900">القيمة</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="hover:bg-green-50/50 text-gray-50">
            <TableCell className="font-medium">تكلفة الشحن الأساسية</TableCell>
            <TableCell className="text-gray-600">
            سعر الشحن إلى <strong>{formData.cityName}</strong> في محاقظة <strong>{formData.governorateName}</strong>
            </TableCell>
            <TableCell className="font-bold text-green-700">{costBreakdown.baseCost} جنيه</TableCell>
          </TableRow>

          <TableRow className="hover:bg-green-50/50">
            <TableCell className="font-medium">تكلفة الوزن الزائد</TableCell>
            <TableCell className="text-gray-600">
              {weightSettings && (
                <>
                  الوزن الإجمالي: <strong>{calculateTotalWeight()} كجم</strong>
                  {calculateTotalWeight() > weightSettings.defaultWeightLimit ? (
                    <>
                      <br />
                      الوزن الزائد: <strong>{(calculateTotalWeight() - weightSettings.defaultWeightLimit).toFixed(2)} كجم</strong> × {weightSettings.extraKgCost} جنيه/كجم
                    </>
                  ) : (
                    <span className="text-green-600"> (ضمن الحد المسموح {weightSettings.defaultWeightLimit} كجم)</span>
                  )}
                </>
              )}
            </TableCell>
            <TableCell className="font-bold text-green-700">
              {costBreakdown.extraWeightCost > 0 ? `${costBreakdown.extraWeightCost} جنيه` : 'لا يوجد'}
            </TableCell>
          </TableRow>

          <TableRow className="hover:bg-green-50/50">
            <TableCell className="font-medium">تعديل نوع الشحن</TableCell>
            <TableCell className="text-gray-600">
              نوع الشحن المختار: <strong>{formData.shippingType}</strong>
              {costBreakdown.shippingTypeAdjustment > 0 && ' (تكلفة إضافية)'}
              {costBreakdown.shippingTypeAdjustment < 0 && ' (خصم)'}
            </TableCell>
            <TableCell className="font-bold" style={{ color: costBreakdown.shippingTypeAdjustment >= 0 ? '#15803d' : '#dc2626' }}>
              {costBreakdown.shippingTypeAdjustment > 0 ? '+' : ''}{costBreakdown.shippingTypeAdjustment} جنيه
            </TableCell>
          </TableRow>

          {formData.villageDelivery && (
            <TableRow className="hover:bg-green-50/50">
              <TableCell className="font-medium">رسوم توصيل القرية</TableCell>
              <TableCell className="text-gray-600">
                رسوم إضافية للتوصيل إلى القرية: <strong>{weightSettings.villageDeliveryCost || 'غير محدد'}</strong>
              </TableCell>
              <TableCell className="font-bold text-orange-700">+{costBreakdown.villageCost} جنيه</TableCell>
            </TableRow>
          )}

          <TableRow className="bg-green-100 hover:bg-green-100 border-t-2 border-green-300">
            <TableCell className="font-bold text-lg text-green-900">الإجمالي النهائي</TableCell>
            <TableCell className="text-sm text-gray-700 italic">
              {costBreakdown.baseCost} + {costBreakdown.extraWeightCost} + {costBreakdown.shippingTypeAdjustment} + {costBreakdown.villageCost}
            </TableCell>
            <TableCell className="font-bold text-xl text-green-800">{calculatedCost} جنيه</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
      <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
      <p className="text-sm text-blue-800">
        <strong>ملاحظة:</strong> التكلفة المعروضة هي تكلفة الشحن فقط. سيتم إضافة قيمة المنتجات (إن وجدت) عند التسليم حسب نوع الدفع المختار.
      </p>
    </div>
  </CardContent>
</Card>
  );
}

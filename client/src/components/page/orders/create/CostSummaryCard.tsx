import type { Product } from "./types";
import { AlertCircle } from "lucide-react";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardDescription } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { CheckCircle } from "lucide-react";
import { CheckCircleIcon } from "lucide-react";
import { DollarSign } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Package } from "lucide-react";
import { Weight } from "lucide-react";

interface CostSummaryCardProps {
  success: any;
  formData: any;
  products: Product[];
  calculatedCost: any;
  isCalculatingCost: any;
}

export function CostSummaryCard({
  success,
  formData,
  products,
  calculatedCost,
  isCalculatingCost
}: CostSummaryCardProps) {
  return (
<Card className="border border-border bg-surface shadow-card overflow-hidden">
  <CardHeader className="bg-navy text-white pb-5">
      <CardTitle className='flex items-center text-2xl font-bold justify-center'>
          <Weight className='h-7 w-7 mx-2 animate-pulse'/> ملخص الشحنة والتكلفة
      </CardTitle>
      <CardDescription className="text-primary text-center text-base">الحساب التلقائي المباشر</CardDescription>
  </CardHeader>
  <CardContent className='space-y-6 pt-6'>
      <div className="grid gap-6 md:grid-cols-2">
          {/* إجمالي الوزن */}
          <div className="relative rounded-2xl border border-warning/40 bg-warning/5 p-6 transition-all duration-300 hover:shadow-card">
              <div className="absolute top-2 left-2">
                  <div className="bg-orange-200 rounded-full p-1.5">
                      <Package className="h-4 w-4 text-orange-700" />
                  </div>
              </div>
              <div className="flex flex-col items-center justify-center space-y-3 mt-2">
                  <div className="bg-warning p-4 rounded-2xl">
                      <Weight className="h-8 w-8 text-white" />
                  </div>
                  <span className="text-sm font-bold text-orange-800 uppercase tracking-wide">إجمالي الوزن</span>
                  <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black text-orange-600 drop-shadow-md">
                          {formData.totalWeight || '0'}
                      </span>
                      <span className="text-2xl font-bold text-orange-500">كجم</span>
                  </div>
                  <div className="bg-orange-100 px-3 py-1 rounded-full">
                      <p className="text-xs text-orange-700 font-medium">✓ محسوب تلقائياً</p>
                  </div>
              </div>
          </div>

          {/* التكلفة المحسوبة */}
          <div className="relative rounded-2xl border border-success/30 bg-success/5 p-6 transition-all duration-300 hover:shadow-card">
              <div className="absolute top-2 left-2">
                  <div className="bg-green-200 rounded-full p-1.5">
                      <CheckCircle className="h-4 w-4 text-green-700" />
                  </div>
              </div>
              <div className="flex flex-col items-center justify-center space-y-3 mt-2">
                  <div className="bg-success p-4 rounded-2xl">
                      <DollarSign className="h-8 w-8 text-white" />
                  </div>
                  <span className="text-sm font-bold text-green-800 uppercase tracking-wide">التكلفة الإجمالية</span>
                  {isCalculatingCost ? (
                      <div className="flex flex-col items-center gap-2">
                          <Loader2 className="h-10 w-10 animate-spin text-green-600" />
                          <span className="text-sm text-green-600 font-medium">جاري الحساب...</span>
                      </div>
                  ) : calculatedCost !== null ? (
                      <>
                          <div className="flex items-baseline gap-2">
                              <span className="text-5xl font-black text-green-600 drop-shadow-md">
                                  {calculatedCost.toFixed(2)}
                              </span>
                              <span className="text-2xl font-bold text-green-500">ج.م</span>
                          </div>
                          <div className="bg-green-100 px-3 py-1 rounded-full">
                              <p className="text-xs text-green-700 font-medium">✓ تم الحساب</p>
                          </div>
                      </>
                  ) : (
                      <>
                          <div className="flex items-baseline gap-2">
                              <span className="text-4xl font-black text-gray-400">---</span>
                          </div>
                          <div className="bg-gray-100 px-3 py-1 rounded-full">
                              <p className="text-xs text-gray-600 font-medium">أكمل البيانات</p>
                          </div>
                      </>
                  )}
              </div>
          </div>
      </div>

      {/* شريط التقدم البصري */}
      <div className="bg-secondary rounded-xl p-5 shadow-md border border-border">
          <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-primary">اكتمال البيانات</span>
              <span className="text-xs font-semibold text-primary">
                  {calculatedCost !== null ? '100%' : formData.governorateName && formData.cityName && formData.shippingType ? '75%' : products.length > 0 ? '50%' : '25%'}
              </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div 
                  className="bg-primary h-3 rounded-full transition-all duration-500 ease-out"
                  style={{ 
                      width: calculatedCost !== null ? '100%' : formData.governorateName && formData.cityName && formData.shippingType ? '75%' : products.length > 0 ? '50%' : '25%'
                  }}
              />
          </div>
      </div>

      {/* تفاصيل الحساب */}
      {calculatedCost !== null && (
          <div className="bg-primary/5 border-2 border-border rounded-xl p-5">
              <div className="flex items-start gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                      <CheckCircleIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                      <p className="font-bold text-foreground mb-2 text-lg">التكلفة محسوبة بناءً على:</p>
                      <ul className="text-sm text-foreground space-y-1.5">
                          <li className="flex items-center gap-2">
                              <span className="bg-primary/20 rounded-full w-1.5 h-1.5"></span>
                              <span> المحافظة: <strong>{formData.governorateName}</strong></span>
                          </li>
                          <li className="flex items-center gap-2">
                              <span className="bg-primary/20 rounded-full w-1.5 h-1.5"></span>
                              <span> المدينة: <strong>{formData.cityName}</strong></span>
                          </li>
                          <li className="flex items-center gap-2">
                              <span className="bg-primary/20 rounded-full w-1.5 h-1.5"></span>
                              <span> نوع الشحن: <strong>{formData.shippingType}</strong></span>
                          </li>
                          <li className="flex items-center gap-2">
                              <span className="bg-primary/20 rounded-full w-1.5 h-1.5"></span>
                              <span> الوزن الإجمالي: <strong>{formData.totalWeight} كجم</strong></span>
                          </li>
                          {formData.villageDelivery && (
                              <li className="flex items-center gap-2">
                                  <span className="bg-primary/20 rounded-full w-1.5 h-1.5"></span>
                                  <span> توصيل قرية: <strong>نعم (رسوم إضافية)</strong></span>
                              </li>
                          )}
                      </ul>
                  </div>
              </div>
          </div>
      )}

      {/* ملاحظة تنبيهية */}
      {!calculatedCost && (
          <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/5 p-4">
              <AlertCircle className="h-6 w-6 text-amber-600 mt-0.5 flex-shrink-0 animate-pulse" />
              <div className="text-sm text-amber-900">
                  <p className="font-bold mb-1.5 text-base"> لحساب التكلفة تلقائياً:</p>
                  <ul className="space-y-1 list-disc list-inside">
                      <li>أضف منتج واحد على الأقل</li>
                      <li>اختر المحافظة والمدينة</li>
                      <li>حدد نوع الشحن</li>
                  </ul>
              </div>
          </div>
      )}
  </CardContent>
</Card>
  );
}

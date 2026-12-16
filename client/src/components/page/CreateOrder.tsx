
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";

import { AlertCircle, CheckCircleIcon, User as UserIcon, CheckCircle, DollarSign, Loader2, Info } from "lucide-react";
import api from '../../lib/api';
import type { ShippingType as ShippingTypeData } from "../../types";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";

import { useAuth } from "../../hooks/useAuth";
import { toast } from "sonner";
import { MerchantPickerCard } from "./create-order/MerchantPickerCard";
import { CustomerInfoCard } from "./create-order/CustomerInfoCard";
import { AddressCard } from "./create-order/AddressCard";
import { ShippingPaymentCard } from "./create-order/ShippingPaymentCard";
import { PackageCard } from "./create-order/PackageCard";
import { CostSummaryCard } from "./create-order/CostSummaryCard";
import { useCreateOrder } from "./create-order/useCreateOrder";

const branches = ["القاهرة", "الجيزة", "الاسكندرية", "الشرقية", "اسوان"];
const paymentTypes = ["واجبة التحصيل", "دفع مقدم", "طرد مقابل طرد"];
const orderTypes = ["استلام من المتجر", "من الباب للباب", "من المستودع"];

interface Product {
  id: string;
  name: string;
  quantity: number;
  weight: number;
}

interface MerchantResult {
    _id: string;
    fullName: string;
    storeName?: string;
    phone: string;
}

export function CreateOrder() {
  const {
    loading,
    setLoading,
    error,
    setError,
    success,
    setSuccess,
    governoratesList,
    setGovernoratesList,
    shippingTypesList,
    setShippingTypesList,
    availableCities,
    setAvailableCities,
    isLoadingLists,
    setIsLoadingLists,
    weightSettings,
    setWeightSettings,
    merchantSearchQuery,
    setMerchantSearchQuery,
    merchantResults,
    setMerchantResults,
    selectedMerchant,
    setSelectedMerchant,
    isSearchingMerchant,
    setIsSearchingMerchant,
    showMerchantList,
    setShowMerchantList,
    formData,
    setFormData,
    products,
    setProducts,
    isAddingProduct,
    setIsAddingProduct,
    newProduct,
    setNewProduct,
    calculatedCost,
    setCalculatedCost,
    isCalculatingCost,
    setIsCalculatingCost,
    costBreakdown,
    setCostBreakdown,
    fetchInitialData,
    delayDebounceFn,
    res,
    handleInputChange,
    handleGovernorateChange,
    selectedGov,
    activeCities,
    handleCityChange,
    calculateTotalWeight,
    calculateOrderCost,
    totalWeight,
    response,
    selectedCity,
    selectedShippingType,
    baseCost,
    extraWeight,
    extraWeightCost,
    shippingTypeAdjustment,
    villageCost,
    handleAddProduct,
    handleDeleteProduct,
    updated,
    newWeight,
    debounceTimer,
    handleSubmit,
    requiredFields,
    missing,
    payload,
    handleSelectMerchant,
    handleClearMerchant,
  } = useCreateOrder();

  return (
   
    <div className="space-y-8  mx-auto pb-12">
      <div className="flex flex-col space-y-2">
        <h1 className="text-[28px] font-bold tracking-tight text-foreground">إنشاء طلب جديد</h1>
        <p className="text-gray-500">قم بملء البيانات التالية لإنشاء طلب شحن جديد وإضافته للنظام.</p>
      </div>

      {success && (
        <Alert className='border-success/30 bg-success/10 text-foreground'>
            <CheckCircleIcon className='h-4 w-4' />
            <AlertTitle>تم بنجاح</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
      
      {error && (
        <Alert variant="destructive">
            <AlertCircle className='h-4 w-4' />
            <AlertTitle>خطأ</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      
      {['admin', 'employee'].includes(user?.userType || '') && (
      <MerchantPickerCard
        merchantSearchQuery={merchantSearchQuery}
        setMerchantSearchQuery={setMerchantSearchQuery}
        merchantResults={merchantResults}
        selectedMerchant={selectedMerchant}
        isSearchingMerchant={isSearchingMerchant}
        showMerchantList={showMerchantList}
        handleSelectMerchant={handleSelectMerchant}
        handleClearMerchant={handleClearMerchant}
      />
      )}

     
      <CustomerInfoCard
        formData={formData}
        handleInputChange={handleInputChange}
      />

     
      <AddressCard
        governoratesList={governoratesList}
        availableCities={availableCities}
        weightSettings={weightSettings}
        formData={formData}
        handleInputChange={handleInputChange}
        handleGovernorateChange={handleGovernorateChange}
        handleCityChange={handleCityChange}
      />

      
      <ShippingPaymentCard
        shippingTypesList={shippingTypesList}
        formData={formData}
        handleInputChange={handleInputChange}
      />

      
      <PackageCard
        products={products}
        isAddingProduct={isAddingProduct}
        setIsAddingProduct={setIsAddingProduct}
        newProduct={newProduct}
        setNewProduct={setNewProduct}
        handleAddProduct={handleAddProduct}
        handleDeleteProduct={handleDeleteProduct}
      />

      {/* معلومات الأسعار والإعدادات */}
      {weightSettings && (
          <div className="border border-warning/40 bg-warning/5 rounded-xl p-4">
              <div className="flex items-start gap-3">
                  <div className="bg-amber-100 p-2 rounded-lg">
                      <Info className="h-5 w-5 text-amber-700" />
                  </div>
                  <div className="flex-1">
                      <p className="font-bold text-amber-900 mb-2 text-base"> إعدادات التسعير:</p>
                      <div className="grid gap-2 text-sm text-amber-900">
                          <div className="flex items-center gap-2 bg-white/60 p-2 rounded">
                              <span className="bg-amber-200 rounded-full w-1.5 h-1.5"></span>
                              <span>
                                  <strong>الوزن الافتراضي:</strong> حتى {weightSettings.defaultWeightLimit} كجم = سعر المدينة
                              </span>
                          </div>
                          <div className="flex items-center gap-2 bg-white/60 p-2 rounded">
                              <span className="bg-amber-200 rounded-full w-1.5 h-1.5"></span>
                              <span>
                                  <strong>الوزن الزائد:</strong> كل كيلو إضافي = <strong className="text-amber-700">{weightSettings.extraKgCost} جنيه</strong>
                              </span>
                          </div>
                          <div className="flex items-center gap-2 bg-white/60 p-2 rounded">
                              <span className="bg-amber-200 rounded-full w-1.5 h-1.5"></span>
                              <span>
                                  <strong>توصيل القرية:</strong> رسوم إضافية = <strong className="text-amber-700">{weightSettings.villageDeliveryCost || 0} جنيه</strong>
                              </span>
                          </div>
                      </div>
                      <p className="text-xs text-amber-700 mt-2 italic">
                           التكلفة النهائية = سعر المدينة + الوزن الزائد + نوع الشحن + رسوم القرية (إن وجدت)
                      </p>
                  </div>
              </div>
          </div>
      )}

      {/* 6. ملخص التكلفة والوزن */}
      <CostSummaryCard
        success={success}
        formData={formData}
        products={products}
        calculatedCost={calculatedCost}
        isCalculatingCost={isCalculatingCost}
        totalWeight={totalWeight}
      />

      {/* جدول تفصيل التكلفة */}
      {costBreakdown && calculatedCost !== null && (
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
      )}

      
      <Card className="bg-secondary border-t bottom-4 shadow-lg ">
        <CardContent className="p-4 flex justify-between items-center">
            <Button variant="ghost" size="lg" onClick={() => window.history.back()} disabled={loading} className="text-gray-600">
                إلغاء ورجوع
            </Button>
            <Button 
                onClick={handleSubmit} 
                size="lg"
                className="min-w-[200px] bg-primary text-base font-bold hover:bg-primary/90" 
                disabled={products.length === 0 || loading}
            >
                {loading ? (
                    <><Loader2 className="h-5 w-5 mr-2 animate-spin"/> جاري الحفظ...</> 
                ) : (
                    <><CheckCircle className="h-5 w-5 mr-2"/> تأكيد وإنشاء الطلب</>
                )}
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
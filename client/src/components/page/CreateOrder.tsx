import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  AlertCircle, 
  CheckCircleIcon, 
  Search, 
  X, 
  Package, 
  User as UserIcon, 
  MapPin, 
  CheckCircle, 
  Plus, 
  Trash2, 
  Store,
  Edit2,
  DollarSign,
  Weight,
  Loader2,
  Clock,
  Info
} from 'lucide-react';
import type { 
  ApiError, 
  AddOrderResponse,
  Governorate,
  City,
  ShippingType as ShippingTypeData,
} from '../../types';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Checkbox } from '../ui/checkbox';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';

const branches = ["القاهرة", "الجيزة", "الاسكندرية", "الشرقية", "اسوان"];

import { useCreateOrderForm } from "../../hooks/useCreateOrderForm";
import type { MerchantResult, Product } from "./orders/create/types";
import { MerchantSelector } from "./orders/create/MerchantSelector";
import { CustomerInfoCard } from "./orders/create/CustomerInfoCard";
import { DeliveryAddressCard } from "./orders/create/DeliveryAddressCard";
import { ShippingDetailsCard } from "./orders/create/ShippingDetailsCard";
import { PackageContentsCard } from "./orders/create/PackageContentsCard";
import { CostSummaryCard } from "./orders/create/CostSummaryCard";
import { CostBreakdownCard } from "./orders/create/CostBreakdownCard";
import { SubmitActionsCard } from "./orders/create/SubmitActionsCard";
export function CreateOrder() {
  const {
    user,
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
    handleInputChange,
    handleGovernorateChange,
    handleCityChange,
    calculateTotalWeight,
    calculateOrderCost,
    handleAddProduct,
    handleDeleteProduct,
    handleSubmit,
    handleSelectMerchant,
    handleClearMerchant,
  } = useCreateOrderForm();

  if (isLoadingLists) return (
    <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-muted-foreground">جاري تحميل البيانات...</p>
    </div>
  );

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
<MerchantSelector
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

     
<DeliveryAddressCard
        governoratesList={governoratesList}
        availableCities={availableCities}
        weightSettings={weightSettings}
        formData={formData}
        handleInputChange={handleInputChange}
        handleGovernorateChange={handleGovernorateChange}
        handleCityChange={handleCityChange}
      />

      
<ShippingDetailsCard
        shippingTypesList={shippingTypesList}
        formData={formData}
        handleInputChange={handleInputChange}
      />

      
<PackageContentsCard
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
      />

      {/* جدول تفصيل التكلفة */}
      {costBreakdown && calculatedCost !== null && (
<CostBreakdownCard
          weightSettings={weightSettings}
          formData={formData}
          calculatedCost={calculatedCost}
          costBreakdown={costBreakdown}
          calculateTotalWeight={calculateTotalWeight}
      />
      )}

      
<SubmitActionsCard
        loading={loading}
        products={products}
        handleSubmit={handleSubmit}
      />
    </div>
  );
}
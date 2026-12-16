import { useState, useEffect } from "react";
import api from "../lib/api";
import { useAuth } from "./useAuth";
import { toast } from "sonner";
import type { ApiError, AddOrderResponse, Governorate, City, ShippingType as ShippingTypeData } from "../types";
import type { MerchantResult, Product } from "../components/page/orders/create/types";

export function useCreateOrderForm() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  
  const [governoratesList, setGovernoratesList] = useState<Governorate[]>([]);
  const [shippingTypesList, setShippingTypesList] = useState<ShippingTypeData[]>([]);
  const [availableCities, setAvailableCities] = useState<City[]>([]);
  const [isLoadingLists, setIsLoadingLists] = useState(true);
  const [weightSettings, setWeightSettings] = useState<any>(null);
  
  const [merchantSearchQuery, setMerchantSearchQuery] = useState("");
  const [merchantResults, setMerchantResults] = useState<MerchantResult[]>([]);
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantResult | null>(null);
  const [isSearchingMerchant, setIsSearchingMerchant] = useState(false);
  const [showMerchantList, setShowMerchantList] = useState(false);

  const [formData, setFormData] = useState({
    type: '',
    customerName: '',
    phone: '',
    phone2: '',
    email: '',
    governorateName: '',
    cityName: '',
    village: '',
    street: '',
    villageDelivery: false,
    shippingType: '',
    paymentType: '',
    totalWeight: '0',
    notes: ''
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', quantity: 1, weight: 0 });
  const [calculatedCost, setCalculatedCost] = useState<number | null>(null);
  const [isCalculatingCost, setIsCalculatingCost] = useState(false);
  const [costBreakdown, setCostBreakdown] = useState<{
    baseCost: number;
    extraWeightCost: number;
    shippingTypeAdjustment: number;
    villageCost: number;
    total: number;
    details: string;
  } | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoadingLists(true);
      try {
        const [govRes, shipRes, weightRes] = await Promise.all([
          api.get('/api/locations/governorates?limit=100'),
          api.get('/api/shipping-types?limit=100'),
          api.get('/api/weight-settings')
        ]);
        setGovernoratesList(govRes.data.data.filter((g: Governorate) => g.isActive));
        setShippingTypesList(shipRes.data.data.filter((s: ShippingTypeData) => s.isActive));
        // Weight settings response is directly in data, not data.data
        setWeightSettings(weightRes.data);
        console.log('✅ Weight settings loaded:', weightRes.data);
      } catch (err) {
        setError('فشل في تحميل البيانات الأساسية.');
      } finally {
        setIsLoadingLists(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (merchantSearchQuery.trim().length > 1 && !selectedMerchant) {
        setIsSearchingMerchant(true);
        try {
            const res = await api.get(`/api/users/merchants/search?q=${merchantSearchQuery}`);
            setMerchantResults(res.data.data);
            setShowMerchantList(true);
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setIsSearchingMerchant(false);
        }
      } else {
        setMerchantResults([]);
        setShowMerchantList(false);
      }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [merchantSearchQuery, selectedMerchant]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGovernorateChange = async (governorateName: string) => {
    handleInputChange('governorateName', governorateName);
    handleInputChange('cityName', '');
    setAvailableCities([]);
    const selectedGov = governoratesList.find(g => g.govName === governorateName);
    console.log('🔍 Selected Governorate:', { governorateName, selectedGov });
    if (!selectedGov) {
      console.error('❌ No governorate found');
      toast.error('المحافظة غير موجودة');
      return;
    }
    try {
      console.log(`📡 Fetching cities for governorate ID: ${selectedGov._id}`);
      const res = await api.get(`/api/locations/governorates/${selectedGov._id}/cities?limit=100`);
      console.log('✅ API Response:', res.data);
      console.log('✅ Cities loaded:', res.data.data);
      
      if (!res.data.data || res.data.data.length === 0) {
        console.warn('⚠️ No cities found for this governorate');
        toast.warning(`لا توجد مدن مضافة لمحافظة ${governorateName} حتى الآن`);
        setAvailableCities([]);
        return;
      }
      
      const activeCities = res.data.data.filter((c: City) => c.isActive !== false);
      setAvailableCities(activeCities);
      console.log('📍 Available cities set:', activeCities.length);
      
      if (activeCities.length === 0) {
        toast.warning('جميع المدن في هذه المحافظة غير نشطة');
      }
    } catch (err) { 
      console.error('❌ Failed to load cities:', err);
      toast.error('فشل في تحميل المدن');
      setError('فشل في تحميل المدن'); 
    }
  };

  const handleCityChange = async (cityName: string) => {
    handleInputChange('cityName', cityName);
  };

  const calculateTotalWeight = () => products.reduce((t, p) => t + (p.quantity * p.weight), 0);

  const calculateOrderCost = async () => {
    const totalWeight = calculateTotalWeight();
    if (!formData.governorateName || !formData.cityName || !formData.shippingType || totalWeight <= 0) {
      setCalculatedCost(null);
      setCostBreakdown(null);
      return;
    }

    setIsCalculatingCost(true);
    try {
      const response = await api.post('/api/orders/calculate-cost', {
        governorate: formData.governorateName,
        city: formData.cityName,
        shippingType: formData.shippingType,
        totalWeight,
        isVillageDelivery: formData.villageDelivery
      });
      setCalculatedCost(response.data.data.calculatedCost);
      
      // حساب التفاصيل يدوياً
      const selectedCity = availableCities.find(c => c.cityName === formData.cityName);
      const selectedShippingType = shippingTypesList.find(st => st.name === formData.shippingType);
      
      console.log(' Cost Breakdown :', {
        selectedCity,
        selectedShippingType,
        weightSettings,
        availableCities,
        shippingTypesList,
        cityName: formData.cityName,
        shippingType: formData.shippingType
      });
      
      if (selectedCity && selectedShippingType && weightSettings) {
        const baseCost = selectedCity.shippingCost || 0;
        const extraWeight = Math.max(0, totalWeight - weightSettings.defaultWeightLimit);
        const extraWeightCost = Math.round(extraWeight * weightSettings.extraKgCost * 100) / 100;
        const shippingTypeAdjustment = selectedShippingType.adjustmentAmount || 0;
        const villageCost = formData.villageDelivery ? weightSettings.villageDeliveryCost : 0;
        
        setCostBreakdown({
          baseCost,
          extraWeightCost,
          shippingTypeAdjustment,
          villageCost,
          total: response.data.data.calculatedCost,
          details: `${baseCost} + ${extraWeightCost} + ${shippingTypeAdjustment} + ${villageCost}`
        });
        
        console.log('✅ Cost Breakdown Set:', {
          baseCost,
          extraWeightCost,
          shippingTypeAdjustment,
          villageCost,
          total: response.data.data.calculatedCost
        });
      } else {
        console.warn('⚠️ Cost breakdown not set - missing data:', {
          hasCity: !!selectedCity,
          hasShippingType: !!selectedShippingType,
          hasWeightSettings: !!weightSettings
        });
      }
    } catch (error) {
      console.error('Failed to calculate cost:', error);
      setCalculatedCost(null);
      setCostBreakdown(null);
    } finally {
      setIsCalculatingCost(false);
    }
  };

  const handleAddProduct = () => {
    if (newProduct.name && newProduct.quantity > 0 && newProduct.weight > 0) {
      const product: Product = {
        id: Date.now().toString(),
        name: newProduct.name,
        quantity: newProduct.quantity,
        weight: newProduct.weight
      };
      setProducts([...products, product]);
      handleInputChange('totalWeight', (calculateTotalWeight() + (newProduct.quantity * newProduct.weight)).toString());
      setNewProduct({ name: '', quantity: 1, weight: 0 });
      setIsAddingProduct(false);
    }
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    const newWeight = updated.reduce((t, p) => t + (p.quantity * p.weight), 0);
    handleInputChange('totalWeight', newWeight.toString());
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      calculateOrderCost();
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData.governorateName, formData.cityName, formData.shippingType, formData.villageDelivery, products]);

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);

    if (['admin', 'employee'].includes(user?.userType || '') && !selectedMerchant) {
        toast.error('يجب تحديد التاجر صاحب الطلب أولاً');
        return;
    }

    const requiredFields = ['type', 'customerName', 'phone', 'governorateName', 'cityName', 'street', 'shippingType', 'paymentType'];
    const missing = requiredFields.filter(f => !formData[f as keyof typeof formData]);
    
    if (missing.length > 0) {
      toast.error(`يرجى ملء الحقول المطلوبة: ${missing.join(', ')}`);
      return;
    }
    if (products.length === 0) {
      toast.error('يجب إضافة منتج واحد على الأقل');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        orderType: formData.type,
        customerName: formData.customerName,
        customerPhone1: formData.phone,
        customerPhone2: formData.phone2,
        customerEmail: formData.email,
        governorate: formData.governorateName,
        city: formData.cityName, 
        village: formData.village,
        street: formData.street,
        isVillageDelivery: formData.villageDelivery,
        shippingType: formData.shippingType,
        paymentType: formData.paymentType,
        totalWeight: calculateTotalWeight(),
        notes: formData.notes,
        products: products.map(p => ({ productName: p.name, quantity: p.quantity, weight: p.weight })),
        merchantId: selectedMerchant ? selectedMerchant._id : undefined,
        // assignedDriver removed - will be assigned by employee when status changes to Processing
      };
      
      await api.post<AddOrderResponse>('/api/orders/add', payload);
      toast.success('تم إنشاء الطلب بنجاح!');
      setTimeout(() => window.location.reload(), 2000);
      setLoading(false);
    } catch (err) {
      const error = err as ApiError;
      toast.error(error.response?.data?.message || 'خطأ في إنشاء الطلب');
      setLoading(false);
    }
  };

  const handleSelectMerchant = (merchant: MerchantResult) => {
      setSelectedMerchant(merchant);
      setMerchantSearchQuery(""); 
      setShowMerchantList(false);
  };

  const handleClearMerchant = () => {
      setSelectedMerchant(null);
      setMerchantSearchQuery("");
      setMerchantResults([]);
  };


  return {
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
  };
}

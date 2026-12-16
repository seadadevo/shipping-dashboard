import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../../../lib/api";
import type {
  Governorate,
  City,
  GetGovernoratesResponse,
  GetCitiesResponse,
  AddLocationResponse,
  ApiError,
} from "../../../types";

export function useRegionsManagement() {
const [governorates, setGovernorates] = useState<Governorate[]>([]);
const [cities, setCities] = useState<City[]>([]);
const [govCurrentPage, setGovCurrentPage] = useState(1);
const [govTotalPages, setGovTotalPages] = useState(1);
const [govTotalItems, setGovTotalItems] = useState(0);
const [govItemsPerPage, setGovItemsPerPage] = useState(10);
const [cityCurrentPage, setCityCurrentPage] = useState(1);
const [cityTotalPages, setCityTotalPages] = useState(1);
const [cityTotalItems, setCityTotalItems] = useState(0);
const [cityItemsPerPage, setCityItemsPerPage] = useState(10);

// States for loading
const [isLoadingGovs, setIsLoadingGovs] = useState(true);
const [isLoadingCities, setIsLoadingCities] = useState(true);
const [isSubmitting, setIsSubmitting] = useState(false);
const [isLoadingAction, setIsLoadingAction] = useState(false); // For small actions

// --- UPDATED: States for forms ---
const [isGovDialogOpen, setIsGovDialogOpen] = useState(false);
const [isCityDialogOpen, setIsCityDialogOpen] = useState(false);
const [isEditMode, setIsEditMode] = useState(false);
const [currentGov, setCurrentGov] = useState<Governorate | null>(null);
const [currentCity, setCurrentCity] = useState<City | null>(null);

// --- ADDED: Delete Alert State ---
const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
const [itemToDelete, setItemToDelete] = useState<{
  id: string;
  type: "governorate" | "city";
} | null>(null);

// New Governorate state
const [newGovernorateName, setNewGovernorateName] = useState("");
const [newGovernorateCode, setNewGovernorateCode] = useState("");

// New City state
const [newCityName, setNewCityName] = useState("");
const [newCityGovernorate, setNewCityGovernorate] = useState("");
const [newCityDeliveryFee, setNewCityDeliveryFee] = useState("");

// Village delivery cost state
const [villageDeliveryCost, setVillageDeliveryCost] = useState<number>(0);
const [isSavingVillageCost, setIsSavingVillageCost] = useState(false);
const [isLoadingVillageCost, setIsLoadingVillageCost] = useState(true);

// Error state
const [error, setError] = useState<string | null>(null);

// States for search/filter
const [searchQuery, setSearchQuery] = useState("");
const [selectedGovernorate, setSelectedGovernorate] = useState("");

// Fetch data on mount
useEffect(() => {
  fetchGovernorates();
  fetchCities();
  fetchVillageDeliveryCost();
}, []);

const fetchVillageDeliveryCost = async () => {
  setIsLoadingVillageCost(true);
  try {
    const response = await api.get('/api/weight-settings');
    setVillageDeliveryCost(response.data.villageDeliveryCost || 0);
  } catch (err) {
    console.error('Failed to fetch village delivery cost:', err);
  } finally {
    setIsLoadingVillageCost(false);
  }
};

const saveVillageDeliveryCost = async () => {
  setIsSavingVillageCost(true);
  try {
    await api.put('/api/weight-settings', { villageDeliveryCost });
    toast.success('تم حفظ رسوم توصيل القرية بنجاح');
  } catch (err) {
    toast.error('فشل في حفظ رسوم توصيل القرية');
  } finally {
    setIsSavingVillageCost(false);
  }
};

const fetchGovernorates = async (
  page = govCurrentPage,
  limit = govItemsPerPage
) => {
  setIsLoadingGovs(true);
  try {
    const response = await api.get<GetGovernoratesResponse>(
      `/api/locations/governorates?page=${page}&limit=${limit}`
    );
    const payload = response.data.data || [];
    setGovernorates(Array.isArray(payload) ? payload : payload);
    setGovCurrentPage(response.data?.meta?.page || page);
    setGovTotalPages(response.data?.meta?.totalPages || 1);
    setGovTotalItems(response.data?.meta?.total || payload.length);
    setGovItemsPerPage(response.data?.meta?.limit || limit);
  } catch (err) {
    setError("فشل في جلب المحافظات");
  } finally {
    setIsLoadingGovs(false);
  }
};

const fetchCities = async (
  page = cityCurrentPage,
  limit = cityItemsPerPage
) => {
  setIsLoadingCities(true);
  try {
    const response = await api.get<GetCitiesResponse>(
      `/api/locations/cities?page=${page}&limit=${limit}`
    );
    const payload = response.data.data || [];
    setCities(Array.isArray(payload) ? payload : payload);
    setCityCurrentPage(response.data?.meta?.page || page);
    setCityTotalPages(response.data?.meta?.totalPages || 1);
    setCityTotalItems(response.data?.meta?.total || payload.length);
    setCityItemsPerPage(response.data?.meta?.limit || limit);
  } catch (err) {
    setError("فشل في جلب المدن");
  } finally {
    setIsLoadingCities(false);
  }
};

// Filter cities based on search and selection
const filteredCities = cities.filter((city) => {
  const govName = city.governorate?.govName || ""; // Handle potential undefined gov
  const matchesSearch =
    city.cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    govName.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesGovernorate =
    !selectedGovernorate || city.governorate?._id === selectedGovernorate;
  return matchesSearch && matchesGovernorate;
});

// --- ADDED: Reset Gov Form ---
const resetGovForm = () => {
  setNewGovernorateName("");
  setNewGovernorateCode("");
  setCurrentGov(null);
  setIsEditMode(false);
  setError(null);
};

// --- ADDED: Reset City Form ---
const resetCityForm = () => {
  setNewCityName("");
  setNewCityGovernorate("");
  setNewCityDeliveryFee("");
  setCurrentCity(null);
  setIsEditMode(false);
  setError(null);
};

// --- ADDED: Open Handlers ---
const handleOpenAddGovDialog = () => {
  resetGovForm();
  setIsGovDialogOpen(true);
};

const handleOpenEditGovDialog = (gov: Governorate) => {
  resetGovForm();
  setIsEditMode(true);
  setCurrentGov(gov);
  setNewGovernorateName(gov.govName);
  setNewGovernorateCode(gov.govCode);
  setIsGovDialogOpen(true);
};

const handleOpenAddCityDialog = () => {
  resetCityForm();
  setIsCityDialogOpen(true);
};

const handleOpenEditCityDialog = (city: City) => {
  resetCityForm();
  setIsEditMode(true);
  setCurrentCity(city);
  setNewCityName(city.cityName);
  setNewCityGovernorate(city.governorate._id);
  setNewCityDeliveryFee(String(city.shippingCost));
  setIsCityDialogOpen(true);
};

// --- RENAMED & UPDATED: Handle Governorate Form Submit (Add & Edit) ---
const handleGovernorateFormSubmit = async () => {
  if (!newGovernorateName.trim() || !newGovernorateCode.trim()) {
    setError("الرجاء إدخال اسم ورمز المحافظة");
    return;
  }

  setIsSubmitting(true);
  setError(null);

  try {
    if (isEditMode && currentGov) {
      // --- EDIT LOGIC ---
      const response = await api.put<AddLocationResponse>(
        `/api/locations/governorates/${currentGov._id}`,
        {
          govName: newGovernorateName,
          govCode: newGovernorateCode,
        }
      );
      // Update state locally
      setGovernorates(
        governorates.map((g) =>
          g._id === currentGov._id ? (response.data.data as Governorate) : g
        )
      );
      toast.success('تم تحديث المحافظة بنجاح');
    } else {
      // --- ADD LOGIC ---
      const response = await api.post<AddLocationResponse>(
        "/api/locations/governorates",
        {
          govName: newGovernorateName,
          govCode: newGovernorateCode,
        }
      );
      setGovernorates([...governorates, response.data.data as Governorate]);
      toast.success('تم إضافة المحافظة بنجاح');
    }

    setIsGovDialogOpen(false);
    resetGovForm();
  } catch (err) {
    const apiError = err as ApiError;
    setError(apiError.response?.data?.message || "حدث خطأ ما");
  } finally {
    setIsSubmitting(false);
  }
};

// --- RENAMED & UPDATED: Handle City Form Submit (Add & Edit) ---
const handleCityFormSubmit = async () => {
  if (!newCityName.trim() || !newCityGovernorate || !newCityDeliveryFee) {
    setError("الرجاء ملء جميع حقول المدينة");
    return;
  }

  setIsSubmitting(true);
  setError(null);

  const cityData = {
    cityName: newCityName,
    governorateId: newCityGovernorate,
    shippingCost: parseFloat(newCityDeliveryFee),
  };

  try {
    if (isEditMode && currentCity) {
      // --- EDIT LOGIC ---
      const response = await api.put<AddLocationResponse>(
        `/api/locations/cities/${currentCity._id}`,
        cityData
      );
      // Update state locally
      setCities(
        cities.map((c) =>
          c._id === currentCity._id ? (response.data.data as City) : c
        )
      );
      toast.success('تم تحديث المدينة بنجاح');
    } else {
      // --- ADD LOGIC ---
      const response = await api.post<AddLocationResponse>(
        "/api/locations/cities",
        cityData
      );
      setCities([...cities, response.data.data as City]);
      toast.success('تم إضافة المدينة بنجاح');
    }

    setIsCityDialogOpen(false);
    resetCityForm();
  } catch (err) {
    const apiError = err as ApiError;
    setError(apiError.response?.data?.message || "حدث خطأ ما");
  } finally {
    setIsSubmitting(false);
  }
};

// --- ADDED: Toggle Status Handler ---
const handleToggleStatus = async (
  id: string,
  type: "governorate" | "city"
) => {
  setIsLoadingAction(true); // You might want a specific loader state per row
  const url =
    type === "governorate"
      ? `/api/locations/governorates/${id}/toggle-status`
      : `/api/locations/cities/${id}/toggle-status`;

  try {
    const response = await api.patch<AddLocationResponse>(url);
    const updatedItem = response.data.data;

    if (type === "governorate") {
      setGovernorates(
        governorates.map((g) =>
          g._id === id ? (updatedItem as Governorate) : g
        )
      );
    } else {
      setCities(
        cities.map((c) => (c._id === id ? (updatedItem as City) : c))
      );
    }
  } catch (err) {
    const apiError = err as ApiError;
    // Show a toast or alert here
    console.error(apiError.response?.data?.message || "فشل تغيير الحالة");
  } finally {
    setIsLoadingAction(false);
  }
};

// --- ADDED: Delete Handlers ---
const handleDeleteClick = (id: string, type: "governorate" | "city") => {
  setItemToDelete({ id, type });
  setIsDeleteAlertOpen(true);
};

const handleConfirmDelete = async () => {
  if (!itemToDelete) return;

  setIsSubmitting(true); // Use main submitter for modal
  setError(null);
  const { id, type } = itemToDelete;
  const url =
    type === "governorate"
      ? `/api/locations/governorates/${id}`
      : `/api/locations/cities/${id}`;

  try {
    await api.delete(url);

    if (type === "governorate") {
      setGovernorates(governorates.filter((g) => g._id !== id));
      toast.success('تم حذف المحافظة بنجاح');
    } else {
      setCities(cities.filter((c) => c._id !== id));
      toast.success('تم حذف المدينة بنجاح');
    }

    setIsDeleteAlertOpen(false);
    setItemToDelete(null);
  } catch (err) {
    const apiError = err as ApiError;
    const errorMsg = apiError.response?.data?.message || "فشل الحذف. قد تكون المنطقة مستخدمة.";
    toast.error(errorMsg);
    setError(errorMsg);
    console.error(apiError.response?.data?.message);
  } finally {
    setIsSubmitting(false);
  }
};

// Statistics - use total items from API for accurate counts
const totalGovs = govTotalItems;
const totalCities = cityTotalItems;
// Note: avgDeliveryFee and maxDeliveryFee are calculated from current page data
// For accurate stats, you may need a separate API call to get all cities
const avgDeliveryFee =
  cities.length > 0
    ? Math.round(
        cities.reduce((sum, city) => sum + city.shippingCost, 0) / cities.length
      )
    : 0;
const maxDeliveryFee =
  cities.length > 0 ? Math.max(...cities.map((city) => city.shippingCost)) : 0;

  return {
    governorates,
    setGovernorates,
    cities,
    setCities,
    govCurrentPage,
    setGovCurrentPage,
    govTotalPages,
    setGovTotalPages,
    govTotalItems,
    setGovTotalItems,
    govItemsPerPage,
    setGovItemsPerPage,
    cityCurrentPage,
    setCityCurrentPage,
    cityTotalPages,
    setCityTotalPages,
    cityTotalItems,
    setCityTotalItems,
    cityItemsPerPage,
    setCityItemsPerPage,
    isLoadingGovs,
    setIsLoadingGovs,
    isLoadingCities,
    setIsLoadingCities,
    isSubmitting,
    setIsSubmitting,
    isLoadingAction,
    setIsLoadingAction,
    isGovDialogOpen,
    setIsGovDialogOpen,
    isCityDialogOpen,
    setIsCityDialogOpen,
    isEditMode,
    setIsEditMode,
    currentGov,
    setCurrentGov,
    currentCity,
    setCurrentCity,
    isDeleteAlertOpen,
    setIsDeleteAlertOpen,
    itemToDelete,
    setItemToDelete,
    newGovernorateName,
    setNewGovernorateName,
    newGovernorateCode,
    setNewGovernorateCode,
    newCityName,
    setNewCityName,
    newCityGovernorate,
    setNewCityGovernorate,
    newCityDeliveryFee,
    setNewCityDeliveryFee,
    villageDeliveryCost,
    setVillageDeliveryCost,
    isSavingVillageCost,
    setIsSavingVillageCost,
    isLoadingVillageCost,
    setIsLoadingVillageCost,
    error,
    setError,
    searchQuery,
    setSearchQuery,
    selectedGovernorate,
    setSelectedGovernorate,
    fetchVillageDeliveryCost,
    response,
    saveVillageDeliveryCost,
    fetchGovernorates,
    payload,
    fetchCities,
    filteredCities,
    govName,
    matchesSearch,
    matchesGovernorate,
    resetGovForm,
    resetCityForm,
    handleOpenAddGovDialog,
    handleOpenEditGovDialog,
    handleOpenAddCityDialog,
    handleOpenEditCityDialog,
    handleGovernorateFormSubmit,
    apiError,
    handleCityFormSubmit,
    cityData,
    handleToggleStatus,
    url,
    updatedItem,
    handleDeleteClick,
    handleConfirmDelete,
    errorMsg,
    totalGovs,
    totalCities,
    avgDeliveryFee,
    maxDeliveryFee,
  };
}

import { useState, useEffect } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import { useVillageDeliveryCost } from "./useVillageDeliveryCost";
import { useRegionDelete } from "./useRegionDelete";
import type {
  Governorate,
  City,
  GetGovernoratesResponse,
  GetCitiesResponse,
  AddLocationResponse, // This can be reused for update/toggle
  ApiError,
} from "../types";

export function useRegionsData() {
  // States for data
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

  // New Governorate state
  const [newGovernorateName, setNewGovernorateName] = useState("");
  const [newGovernorateCode, setNewGovernorateCode] = useState("");

  // New City state
  const [newCityName, setNewCityName] = useState("");
  const [newCityGovernorate, setNewCityGovernorate] = useState("");
  const [newCityDeliveryFee, setNewCityDeliveryFee] = useState("");

  const {
    villageDeliveryCost,
    setVillageDeliveryCost,
    isSavingVillageCost,
    isLoadingVillageCost,
    fetchVillageDeliveryCost,
    saveVillageDeliveryCost,
  } = useVillageDeliveryCost();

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


  const {
    isDeleteAlertOpen,
    setIsDeleteAlertOpen,
    itemToDelete,
    handleDeleteClick,
    handleConfirmDelete,
  } = useRegionDelete({
    governorates,
    setGovernorates,
    cities,
    setCities,
    setError,
    setIsSubmitting,
  });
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
    isLoadingVillageCost,
    error,
    setError,
    searchQuery,
    setSearchQuery,
    selectedGovernorate,
    setSelectedGovernorate,
    fetchVillageDeliveryCost,
    saveVillageDeliveryCost,
    fetchGovernorates,
    fetchCities,
    resetGovForm,
    resetCityForm,
    handleOpenAddGovDialog,
    handleOpenEditGovDialog,
    handleOpenAddCityDialog,
    handleOpenEditCityDialog,
    handleGovernorateFormSubmit,
    handleCityFormSubmit,
    handleToggleStatus,
    handleDeleteClick,
    handleConfirmDelete,
  };
}

import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import type { ApiError, City, Governorate } from "../types";

interface UseRegionDeleteArgs {
  governorates: Governorate[];
  setGovernorates: Dispatch<SetStateAction<Governorate[]>>;
  cities: City[];
  setCities: Dispatch<SetStateAction<City[]>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
}

export function useRegionDelete({
  governorates,
  setGovernorates,
  cities,
  setCities,
  setError,
  setIsSubmitting,
}: UseRegionDeleteArgs) {
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    type: "governorate" | "city";
  } | null>(null);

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

  return {
    isDeleteAlertOpen,
    setIsDeleteAlertOpen,
    itemToDelete,
    setItemToDelete,
    handleDeleteClick,
    handleConfirmDelete,
  };
}

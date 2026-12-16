import { useEffect, useState } from "react";
import api from "../lib/api";
import { toast } from "sonner";

export function useVillageDeliveryCost() {
  const [villageDeliveryCost, setVillageDeliveryCost] = useState<number>(0);
  const [isSavingVillageCost, setIsSavingVillageCost] = useState(false);
  const [isLoadingVillageCost, setIsLoadingVillageCost] = useState(true);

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

  useEffect(() => {
    fetchVillageDeliveryCost();
  }, []);

  return {
    villageDeliveryCost,
    setVillageDeliveryCost,
    isSavingVillageCost,
    isLoadingVillageCost,
    fetchVillageDeliveryCost,
    saveVillageDeliveryCost,
  };
}

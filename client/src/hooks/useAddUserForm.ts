import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../lib/api";
import type { Governorate, City } from "../types";

export interface AddUserFormData {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  storeName: string;
  branchId: string;
  governorateId: string;
  cityId: string;
  pickupCost: string;
  rejectionFeePercentage: string;
}

export type AddUserType = "merchant" | "courier" | "employee";

export function useAddUserForm(onSave?: (userData: any) => void) {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<"merchant" | "courier" | "employee">(
    "employee"
  );

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    storeName: "",
    branchId: "",
    governorateId: "",
    cityId: "",
    pickupCost: "",
    rejectionFeePercentage: "",
  });

  // Data from API
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [availableCities, setAvailableCities] = useState<City[]>([]);

  // Loading states
  const [isLoadingGovernorates, setIsLoadingGovernorates] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(true);

  // Fetch governorates and cities on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [govResponse, citiesResponse] = await Promise.all([
          api.get("/api/locations/governorates?limit=100"),
          api.get("/api/locations/cities?limit=1000"),
        ]);

        setGovernorates(govResponse.data.data || []);
        setCities(citiesResponse.data.data || []);
      } catch (error) {
        console.error("Error fetching locations:", error);
      } finally {
        setIsLoadingGovernorates(false);
        setIsLoadingCities(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleGovernorateChange = (governorateId: string) => {
    // Filter cities by selected governorate
    const filteredCities = cities.filter(
      (city) =>
        city.governorate._id === governorateId && city.isActive !== false
    );
    setAvailableCities(filteredCities);
    handleInputChange("governorateId", governorateId);
    handleInputChange("cityId", ""); // Reset city when governorate changes
  };

  const handleSubmit = async () => {
    // ... (Submit logic remains unchanged)
    const requiredFields = ["name", "email", "password", "phone"];

    if (userType === "merchant") {
      requiredFields.push(
        "address",
        "governorateId",
        "cityId",
        "storeName",
        "pickupCost",
        "rejectionFeePercentage"
      );
    }

    if (userType === "courier") {
      requiredFields.push("address", "governorateId", "cityId");
    }

    const missingFields = requiredFields.filter(
      (field) => !formData[field as keyof typeof formData]
    );

    if (missingFields.length > 0) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      // Find selected governorate and city names
      const selectedGov = governorates.find(
        (g) => g._id === formData.governorateId
      );
      const selectedCity = cities.find((c) => c._id === formData.cityId);

      const newUser = {
        userType,
        fullName: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        address: formData.address || undefined,
        governorate: selectedGov?.govName || undefined,
        city: selectedCity?.cityName || undefined,
        storeName: formData.storeName || undefined,
        branchId: formData.branchId,
        pickupCost: formData.pickupCost || undefined,
        rejectionFeePercentage: formData.rejectionFeePercentage || undefined,
        // For courier: add assignedCities array
        ...(userType === "courier" && selectedGov && selectedCity
          ? {
              assignedCities: [
                {
                  governorate: selectedGov.govName,
                  city: selectedCity.cityName,
                },
              ],
            }
          : {}),
      };

      // إرسال الطلب إلى الخادم
      const { data } = await api.post("/api/users/add", newUser);

      toast.success(
        `تم إنشاء حساب ${
          userType === "merchant"
            ? "التاجر"
            : userType === "courier"
            ? "المندوب"
            : "الموظف"
        } بنجاح!`
      );
      // console.log("User created:", data);

      onSave?.(data);

      // ✅ إعادة تعيين الحقول بعد النجاح
      setFormData({
        name: "",
        email: "",
        password: "",
        phone: "",
        address: "",
        storeName: "",
        branchId: "",
        governorateId: "",
        cityId: "",
        pickupCost: "",
        rejectionFeePercentage: "",
      });

      setAvailableCities([]);

      navigate("/user-management");
    } catch (error: any) {
      console.error(error);
      if (error.response) {
        toast.error(error.response.data.message || "فشل في إضافة المستخدم");
      } else {
        toast.error("حدث خطأ أثناء الاتصال بالخادم");
      }
    }
  };

  const goBack = () => navigate("/user-management");

  return {
    userType,
    setUserType,
    showPassword,
    setShowPassword,
    formData,
    governorates,
    availableCities,
    isLoadingGovernorates,
    isLoadingCities,
    handleInputChange,
    handleGovernorateChange,
    handleSubmit,
    goBack,
  };
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

import { ArrowRight, Save, X, User, Mail, Lock, Phone, MapPin, Eye, EyeOff, Store, DollarSign, Percent, Loader2 } from "lucide-react";
import { toast } from "sonner";
import api from "../../lib/api";
import type { Governorate, City } from "../../types";
import { MerchantInfoCard } from "./add-user/MerchantInfoCard";
import { LocationCard } from "./add-user/LocationCard";
import { AddUserNotes } from "./add-user/AddUserNotes";

// ... (Interface and constant data remain unchanged)
interface AddUserProps {
  onSave?: (userData: any) => void;
}

// const branches = [
// 	{ id: "1", name: "الفرع الرئيسي - القاهرة" },
// 	{ id: "2", name: "فرع الجيزة" },
// 	{ id: "3", name: "فرع الإسكندرية" },
// 	{ id: "4", name: "فرع الدلتا - طنطا" },
// 	{ id: "5", name: "فرع الصعيد - أسيوط" },
// ];

export function AddUser({ onSave }: AddUserProps) {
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

  return (
    <div className="space-y-8">
      {/* ======================= قسم العنوان والعودة ======================= */}
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Button
            className="ml-3 cursor-pointer"
            variant="outline"
            onClick={() => navigate('/user-management')}
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            العودة
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              إضافة{" "}
              {userType === "merchant"
                ? "تاجر"
                : userType === "employee"
                ? "موظف"
                : "مندوب"}{" "}
              جديد
            </h1>
            <p className="text-sm text-muted-foreground">
              أدخل بيانات{" "}
              {userType === "merchant"
                ? "التاجر"
                : userType === "employee"
                ? "موظف"
                : "مندوب"}{" "}
              الجديد لإنشاء حساب في النظام
            </p>
          </div>
        </div>
      </div>

      <RoleSelector userType={userType} onSelect={setUserType} />

      {/* ======================= قسم البيانات الأساسية (الحدود إزيلت وأضيف الظل) ======================= */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>البيانات الأساسية</CardTitle>
          <CardDescription>
            المعلومات الشخصية ومعلومات تسجيل الدخول والفرع
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* المجموعة الأولى: الاسم والبريد الإلكتروني */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* الاسم الكامل */}
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center">
                <User className="h-4 w-4 ml-1 text-primary" />
                الاسم الكامل *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="أدخل الاسم الكامل"
                className="text-right"
                required
              />
            </div>

            {/* البريد الإلكتروني */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center">
                <Mail className="h-4 w-4 ml-1 text-primary" />
                البريد الإلكتروني *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="example@domain.com"
                className="text-right"
                required
              />
            </div>
          </div>

          {/* فاصل مرئي */}
          <div className="border-t pt-6" />

          {/* المجموعة الثانية: كلمة المرور ورقم الهاتف */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* كلمة المرور */}
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center">
                <Lock className="h-4 w-4 ml-1 text-primary" />
                كلمة المرور *
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  placeholder="أدخل كلمة مرور قوية"
                  className="text-right pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* رقم الهاتف */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center">
                <Phone className="h-4 w-4 ml-1 text-primary" />
                رقم الهاتف *
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="05xxxxxxxx"
                className="text-right"
                required
              />
            </div>
          </div>

          {/* فاصل مرئي */}
          <div className="border-t pt-6" />

          {(userType === "merchant" || userType === "courier") && (
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center">
                <MapPin className="h-4 w-4 ml-1 text-primary" />
                العنوان *
              </Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                placeholder="أدخل العنوان التفصيلي"
                className="text-right"
                rows={3}
                required
              />
            </div>
          )}
        </CardContent>
      </Card>

      <MerchantInfoCard formData={formData} onInputChange={handleInputChange} />

      <LocationCard
        formData={formData}
        governorates={governorates}
        onInputChange={handleInputChange}
        onGovernorateChange={handleGovernorateChange}
      />

      {/* ======================= قسم أزرار الإجراءات (الحدود إزيلت وأضيف الظل) ======================= */}
      <Card className="shadow-lg">
        <CardContent className="pt-6 flex justify-end gap-3">
          <Button
            className="cursor-pointer"
            variant="outline"
            onClick={() => navigate("/user-management")}
          >
            <X className="h-4 w-4 mr-2" />
            إلغاء
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-primary hover:bg-primary/90"
          >
            <Save className="h-4 w-4 mr-2" />
            حفظ البيانات
          </Button>
        </CardContent>
      </Card>

      <AddUserNotes />
    </div>
  );
}
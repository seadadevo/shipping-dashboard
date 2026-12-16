import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Switch } from "../ui/switch";
import { Alert, AlertDescription } from "../ui/alert";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Plus,
  Loader2,
  Search,
  Truck,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../lib/api";
import type { User, Governorate, City } from "../../types";

interface CitySelection {
  governorate: string;
  city: string;
}

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Pagination } from "../ui/pagination";
import { CoverageDialog } from "./driver-management/CoverageDialog";
import { DriverCard } from "./driver-management/DriverCard";

export default function DriverManagement() {
  const [drivers, setDrivers] = useState<User[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "unavailable"
  >("all");
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<User | null>(null);
  const [selectedCities, setSelectedCities] = useState<CitySelection[]>([]);
  const [initialSelectedCities, setInitialSelectedCities] = useState<
    CitySelection[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchDrivers();
    fetchLocations();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await api.get("/api/drivers/all");
      setDrivers(response.data.data);
      setFilteredDrivers(response.data.data);
    } catch (err: unknown) {
      if (
        (err as any).response &&
        (err as any).response.data &&
        (err as any).response.data.message
      ) {
        setError((err as any).response.data.message);
      } else {
        setError("Failed to fetch drivers");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = drivers;

    // Filter by Status
    if (statusFilter !== "all") {
      const isAvailable = statusFilter === "available";
      filtered = filtered.filter(
        (driver) => driver.isAvailable === isAvailable
      );
    }

    // Filter by Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (driver) =>
          driver.fullName.toLowerCase().includes(query) ||
          driver.phone?.toLowerCase().includes(query) ||
          driver.email?.toLowerCase().includes(query) ||
          driver.assignedCities?.some(
            (city) =>
              city.city.toLowerCase().includes(query) ||
              city.governorate.toLowerCase().includes(query)
          )
      );
    }

    setFilteredDrivers(filtered);
    setCurrentPage(1); // Reset to first page
  }, [searchQuery, drivers, statusFilter]);

  const fetchLocations = async () => {
    try {
      const [govRes, cityRes] = await Promise.all([
        api.get("/api/locations/governorates?limit=100"),
        api.get("/api/locations/cities?limit=1000"),
      ]);
      setGovernorates(govRes.data.data);
      setCities(cityRes.data.data);
    } catch (err: any) {
      console.error("Error fetching locations:", err);
    }
  };

  const openAssignDialog = (driver: User) => {
    setSelectedDriver(driver);
    const assigned = driver.assignedCities || [];
    setSelectedCities(assigned);
    setInitialSelectedCities(assigned);
    setIsDialogOpen(true);
    setError("");
    setSuccess("");
  };

  const handleCityToggle = (governorate: string, city: string) => {
    setSelectedCities((prev) => {
      const exists = prev.some(
        (c) => c.governorate === governorate && c.city === city
      );
      if (exists) {
        return prev.filter(
          (c) => !(c.governorate === governorate && c.city === city)
        );
      } else {
        return [...prev, { governorate, city }];
      }
    });
  };

  const isCitySelected = (governorate: string, city: string) => {
    return selectedCities.some(
      (c) => c.governorate === governorate && c.city === city
    );
  };

  const handleToggleAvailability = async (driver: User) => {
    try {
      const newStatus = !driver.isAvailable;
      await api.patch(`/api/drivers/${driver._id}/availability`, {
        isAvailable: newStatus,
      });

      toast.success(
        newStatus ? "تم تفعيل السائق بنجاح" : "تم تعطيل السائق بنجاح"
      );

      fetchDrivers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "فشل في تحديث حالة السائق");
    }
  };

  const handleSaveAssignment = async () => {
    if (!selectedDriver) return;

    try {
      await api.post(`/api/drivers/${selectedDriver._id}/assign-cities`, {
        cities: selectedCities,
      });
      setSuccess("تم تعيين المدن بنجاح");
      fetchDrivers();
      setTimeout(() => {
        setIsDialogOpen(false);
        setSuccess("");
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || "فشل تعيين المدن");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إدارة السائقين</h1>
          <p className="text-muted-foreground mt-2">تعيين المدن للسائقين</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث عن سائق بالاسم، الهاتف، أو المدينة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value: any) => setStatusFilter(value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="تصفية حسب الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">الكل</SelectItem>
            <SelectItem value="available">متاح</SelectItem>
            <SelectItem value="unavailable">غير متاح</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription className="text-green-600">
            {success}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-4">
        {filteredDrivers.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            {searchQuery ? "لا توجد نتائج للبحث" : "لا يوجد سائقين"}
          </div>
        ) : (
          filteredDrivers
            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
            .map((driver) => (
              <DriverCard
                key={driver._id}
                driver={driver}
                onAssign={openAssignDialog}
                onToggleAvailability={handleToggleAvailability}
              />
            ))
        )}
      </div>

      {filteredDrivers.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(filteredDrivers.length / itemsPerPage)}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalItems={filteredDrivers.length}
          onItemsPerPageChange={setItemsPerPage}
        />
      )}

      {drivers.length === 0 && (
        <Card>
          <CardContent className="text-center py-10">
            <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا يوجد سائقين مسجلين</p>
          </CardContent>
        </Card>
      )}

      {/* Assignment Dialog */}
      <CoverageDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        driver={selectedDriver}
        governorates={governorates}
        cities={cities}
        selectedCities={selectedCities}
        initialSelectedCities={initialSelectedCities}
        isCitySelected={isCitySelected}
        onCityToggle={handleCityToggle}
        onSave={handleSaveAssignment}
      />
    </div>
  );
}

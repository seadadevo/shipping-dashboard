import type { Dispatch, SetStateAction } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Badge } from "../../ui/badge";
import { TabsContent } from "../../ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Pagination } from "../../ui/pagination";
import {
  AlertCircle,
  CheckCircle,
  Edit,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import type { City, Governorate } from "../../../types";
import { CityFormDialog } from "./CityFormDialog";
import { CitiesTable } from "./CitiesTable";

interface CitiesTabProps {
  cities: City[];
  filteredCities: City[];
  governorates: Governorate[];
  isLoadingCities: boolean;
  error: string | null;
  isSubmitting: boolean;
  isEditMode: boolean;
  isCityDialogOpen: boolean;
  setIsCityDialogOpen: Dispatch<SetStateAction<boolean>>;
  resetCityForm: () => void;
  handleOpenAddCityDialog: () => void;
  handleOpenEditCityDialog: (city: City) => void;
  handleCityFormSubmit: () => void;
  handleToggleStatus: (id: string, type: "governorate" | "city") => void;
  handleDeleteClick: (id: string, type: "governorate" | "city") => void;
  newCityName: string;
  setNewCityName: Dispatch<SetStateAction<string>>;
  newCityGovernorate: string;
  setNewCityGovernorate: Dispatch<SetStateAction<string>>;
  newCityDeliveryFee: string;
  setNewCityDeliveryFee: Dispatch<SetStateAction<string>>;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  selectedGovernorate: string;
  setSelectedGovernorate: Dispatch<SetStateAction<string>>;
  cityCurrentPage: number;
  cityTotalPages: number;
  cityItemsPerPage: number;
  cityTotalItems: number;
  setCityCurrentPage: Dispatch<SetStateAction<number>>;
  setCityItemsPerPage: Dispatch<SetStateAction<number>>;
  fetchCities: (page?: number, limit?: number) => void;
}

export function CitiesTab({
  cities,
  filteredCities,
  governorates,
  isLoadingCities,
  error,
  isSubmitting,
  isEditMode,
  isCityDialogOpen,
  setIsCityDialogOpen,
  resetCityForm,
  handleOpenAddCityDialog,
  handleOpenEditCityDialog,
  handleCityFormSubmit,
  handleToggleStatus,
  handleDeleteClick,
  newCityName,
  setNewCityName,
  newCityGovernorate,
  setNewCityGovernorate,
  newCityDeliveryFee,
  setNewCityDeliveryFee,
  searchQuery,
  setSearchQuery,
  selectedGovernorate,
  setSelectedGovernorate,
  cityCurrentPage,
  cityTotalPages,
  cityItemsPerPage,
  cityTotalItems,
  setCityCurrentPage,
  setCityItemsPerPage,
  fetchCities,
}: CitiesTabProps) {
  return (
    <TabsContent value="cities" className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>قائمة المدن</CardTitle>
              <CardDescription>إدارة المدن ورسوم التوصيل</CardDescription>
            </div>
            {/* --- UPDATED: Cities Dialog Trigger --- */}
          <CityFormDialog
            isCityDialogOpen={isCityDialogOpen}
            setIsCityDialogOpen={setIsCityDialogOpen}
            resetCityForm={resetCityForm}
            handleOpenAddCityDialog={handleOpenAddCityDialog}
            handleCityFormSubmit={handleCityFormSubmit}
            governorates={governorates}
            error={error}
            isEditMode={isEditMode}
            isSubmitting={isSubmitting}
            newCityName={newCityName}
            setNewCityName={setNewCityName}
            newCityGovernorate={newCityGovernorate}
            setNewCityGovernorate={setNewCityGovernorate}
            newCityDeliveryFee={newCityDeliveryFee}
            setNewCityDeliveryFee={setNewCityDeliveryFee}
          />
          </div>
        </CardHeader>
        <CardContent>
          {/* ... (Search and Filter UI remains the same) ... */}
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث في المدن..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-right"
              />
            </div>

            <Select
              value={selectedGovernorate}
              onValueChange={(value) =>
                setSelectedGovernorate(value === "all" ? "" : value)
              }
              dir="rtl"
            >
              <SelectTrigger className="w-48 mr-2">
                <SelectValue placeholder="تصفية بالمحافظة" />
              </SelectTrigger>
              <SelectContent className="bg-background">
                <SelectItem value="all">كل المحافظات</SelectItem>
                {governorates.map((gov) => (
                  <SelectItem key={gov._id} value={gov._id}>
                    {gov.govName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          </CardContent>
          <CitiesTable
            cities={cities}
            filteredCities={filteredCities}
            isLoadingCities={isLoadingCities}
            handleOpenEditCityDialog={handleOpenEditCityDialog}
            handleToggleStatus={handleToggleStatus}
            handleDeleteClick={handleDeleteClick}
            cityCurrentPage={cityCurrentPage}
            cityTotalPages={cityTotalPages}
            cityItemsPerPage={cityItemsPerPage}
            cityTotalItems={cityTotalItems}
            setCityCurrentPage={setCityCurrentPage}
            setCityItemsPerPage={setCityItemsPerPage}
            fetchCities={fetchCities}
          />
      </Card>
    </TabsContent>
  );
}


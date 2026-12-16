import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { MapPin, Building, Search, Loader2, AlertCircle } from "lucide-react";
import { Table } from "../ui/table";
import { Dialog } from "../ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Pagination } from "../ui/pagination";
import { GovernoratesTable } from "./regions/GovernoratesTable";
import { CitiesTable } from "./regions/CitiesTable";
import { GovernorateDialog } from "./regions/GovernorateDialog";
import { CityDialog } from "./regions/CityDialog";
import { RegionsStats } from "./regions/RegionsStats";
import { VillageSettingsCard } from "./regions/VillageSettingsCard";
import { useRegionsManagement } from "./regions/useRegionsManagement";


export function RegionsManagement() {
  // States for data
  const {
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
  } = useRegionsManagement();

  return (
    <div className="space-y-6">
      {/* ... (Header and Statistics Cards remain the same) ... */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">إدارة المناطق والمدن</h1>
          <p className="text-muted-foreground">
            إدارة المحافظات والمدن وتحديد رسوم التوصيل
          </p>
        </div>
      </div>

      {/* ... (إحصائيات سريعة - remains the same) ... */}
      <RegionsStats
        totalGovs={totalGovs}
        totalCities={totalCities}
        avgDeliveryFee={avgDeliveryFee}
        maxDeliveryFee={maxDeliveryFee}
        villageDeliveryCost={villageDeliveryCost}
      />

      <VillageSettingsCard
        value={villageDeliveryCost}
        onChange={setVillageDeliveryCost}
        onSave={saveVillageDeliveryCost}
        isSaving={isSavingVillageCost}
      />

      {/* Tabs */}
      <Tabs defaultValue="governorates" className="space-y-4" dir="rtl">
        {/* ... (TabsList remains the same) ... */}
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="governorates" className="flex items-center">
            <MapPin className="h-4 w-4 mr-2" />
            المحافظات
          </TabsTrigger>
          <TabsTrigger value="cities" className="flex items-center">
            <Building className="h-4 w-4 mr-2" />
            المدن
          </TabsTrigger>
        </TabsList>

        {/* Governorates Tab */}
        <TabsContent value="governorates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>قائمة المحافظات</CardTitle>
                  <CardDescription>
                    إدارة المحافظات المتاحة للشحن
                  </CardDescription>
                </div>
                {/* --- UPDATED: Governorates Dialog Trigger --- */}
                <GovernorateDialog
                  open={isGovDialogOpen}
                  onOpenChange={(isOpen) => {
                    setIsGovDialogOpen(isOpen);
                    if (!isOpen) resetGovForm();
                  }}
                  isEditMode={isEditMode}
                  isSubmitting={isSubmitting}
                  name={newGovernorateName}
                  code={newGovernorateCode}
                  onNameChange={setNewGovernorateName}
                  onCodeChange={setNewGovernorateCode}
                  onOpenAdd={handleOpenAddGovDialog}
                  onReset={resetGovForm}
                  onSubmit={handleGovernorateFormSubmit}
                  error={error}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <GovernoratesTable
                  governorates={governorates}
                  isLoading={isLoadingGovs}
                  onEdit={handleOpenEditGovDialog}
                  onDelete={handleDeleteClick}
                  onToggleStatus={handleToggleStatus}
                />
              </div>
            </CardContent>
            <div className="p-4">
              <Pagination
                currentPage={govCurrentPage}
                totalPages={govTotalPages}
                onPageChange={(p) => {
                  setGovCurrentPage(p);
                  fetchGovernorates(p, govItemsPerPage);
                }}
                itemsPerPage={govItemsPerPage}
                totalItems={govTotalItems}
                onItemsPerPageChange={(n) => {
                  setGovItemsPerPage(n);
                  setGovCurrentPage(1);
                  fetchGovernorates(1, n);
                }}
              />
            </div>
          </Card>
        </TabsContent>

        {/* Cities Tab */}
        <TabsContent value="cities" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>قائمة المدن</CardTitle>
                  <CardDescription>إدارة المدن ورسوم التوصيل</CardDescription>
                </div>
                {/* --- UPDATED: Cities Dialog Trigger --- */}
                <CityDialog
                  open={isCityDialogOpen}
                  onOpenChange={(isOpen) => {
                    setIsCityDialogOpen(isOpen);
                    if (!isOpen) resetCityForm();
                  }}
                  isEditMode={isEditMode}
                  isSubmitting={isSubmitting}
                  governorates={governorates}
                  cityName={newCityName}
                  governorateId={newCityGovernorate}
                  deliveryFee={newCityDeliveryFee}
                  onCityNameChange={setNewCityName}
                  onGovernorateChange={setNewCityGovernorate}
                  onDeliveryFeeChange={setNewCityDeliveryFee}
                  onOpenAdd={handleOpenAddCityDialog}
                  onReset={resetCityForm}
                  onSubmit={handleCityFormSubmit}
                  error={error}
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

              {/* Cities Table */}
              <div className="rounded-md border">
                <CitiesTable
                  cities={cities}
                  isLoading={isLoadingCities}
                  onEdit={handleOpenEditCityDialog}
                  onDelete={handleDeleteCityClick}
                  onToggleStatus={handleToggleCityStatus}
                />
              </div>
            </CardContent>
            <div className="p-4">
              <Pagination
                currentPage={cityCurrentPage}
                totalPages={cityTotalPages}
                onPageChange={(p) => {
                  setCityCurrentPage(p);
                  fetchCities(p, cityItemsPerPage);
                }}
                itemsPerPage={cityItemsPerPage}
                totalItems={cityTotalItems}
                onItemsPerPageChange={(n) => {
                  setCityItemsPerPage(n);
                  setCityCurrentPage(1);
                  fetchCities(1, n);
                }}
              />
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* --- ADDED: Delete Confirmation Dialog --- */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="bg-background" dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right text-blue-600">هل أنت متأكد؟</AlertDialogTitle>
            <AlertDialogDescription className="text-right text-primary">
              هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف العنصر نهائياً.
              {itemToDelete?.type === "governorate" &&
                " (ملاحظة: لا يمكن حذف المحافظة إذا كانت تحتوي على مدن)."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle className="h-4 w-4 ml-2" />
              <p className="text-sm">{error}</p>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteAlertOpen(false);
                setError(null);
              }}
              disabled={isSubmitting}
            >
              إلغاء
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "نعم، قم بالحذف"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

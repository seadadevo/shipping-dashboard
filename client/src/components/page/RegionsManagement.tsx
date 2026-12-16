import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { Building, MapPin } from "lucide-react";
import type {
  Governorate,
  City,
  GetGovernoratesResponse,
  GetCitiesResponse,
  AddLocationResponse, // This can be reused for update/toggle
  ApiError,
} from "../../types";
import { useRegionsData } from "../../hooks/useRegionsData";
import { RegionStatsCards } from "./regions/RegionStatsCards";
import { VillageDeliveryCostCard } from "./regions/VillageDeliveryCostCard";
import { GovernoratesTab } from "./regions/GovernoratesTab";
import { CitiesTab } from "./regions/CitiesTab";
import { DeleteRegionDialog } from "./regions/DeleteRegionDialog";

export function RegionsManagement() {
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
  } = useRegionsData();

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

  // Statistics - use total items from API for accurate counts
  const totalGovs = govTotalItems;
  const totalCities = cityTotalItems;
  // Note: avgDeliveryFee and maxDeliveryFee are calculated from current page data
  const maxDeliveryFee =
    cities.length > 0 ? Math.max(...cities.map((city) => city.shippingCost)) : 0;
  const avgDeliveryFee =
    cities.length > 0
      ? Math.round(
          cities.reduce((sum, city) => sum + city.shippingCost, 0) / cities.length
        )
      : 0;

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

      <RegionStatsCards
        totalGovs={totalGovs}
        totalCities={totalCities}
        avgDeliveryFee={avgDeliveryFee}
        maxDeliveryFee={maxDeliveryFee}
        villageDeliveryCost={villageDeliveryCost}
        isLoadingGovs={isLoadingGovs}
        isLoadingCities={isLoadingCities}
        isLoadingVillageCost={isLoadingVillageCost}
      />

      <VillageDeliveryCostCard
        villageDeliveryCost={villageDeliveryCost}
        setVillageDeliveryCost={setVillageDeliveryCost}
        isSavingVillageCost={isSavingVillageCost}
        saveVillageDeliveryCost={saveVillageDeliveryCost}
      />

      {/* Tabs */}
      <Tabs defaultValue="governorates" className="space-y-4" dir="rtl">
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

        <GovernoratesTab
          governorates={governorates}
          isLoadingGovs={isLoadingGovs}
          error={error}
          isSubmitting={isSubmitting}
          isEditMode={isEditMode}
          isGovDialogOpen={isGovDialogOpen}
          setIsGovDialogOpen={setIsGovDialogOpen}
          resetGovForm={resetGovForm}
          handleOpenAddGovDialog={handleOpenAddGovDialog}
          handleOpenEditGovDialog={handleOpenEditGovDialog}
          handleGovernorateFormSubmit={handleGovernorateFormSubmit}
          handleToggleStatus={handleToggleStatus}
          handleDeleteClick={handleDeleteClick}
          newGovernorateName={newGovernorateName}
          setNewGovernorateName={setNewGovernorateName}
          newGovernorateCode={newGovernorateCode}
          setNewGovernorateCode={setNewGovernorateCode}
          govCurrentPage={govCurrentPage}
          govTotalPages={govTotalPages}
          govItemsPerPage={govItemsPerPage}
          govTotalItems={govTotalItems}
          setGovCurrentPage={setGovCurrentPage}
          setGovItemsPerPage={setGovItemsPerPage}
          fetchGovernorates={fetchGovernorates}
        />

        <CitiesTab
          cities={cities}
          filteredCities={filteredCities}
          governorates={governorates}
          isLoadingCities={isLoadingCities}
          error={error}
          isSubmitting={isSubmitting}
          isEditMode={isEditMode}
          isCityDialogOpen={isCityDialogOpen}
          setIsCityDialogOpen={setIsCityDialogOpen}
          resetCityForm={resetCityForm}
          handleOpenAddCityDialog={handleOpenAddCityDialog}
          handleOpenEditCityDialog={handleOpenEditCityDialog}
          handleCityFormSubmit={handleCityFormSubmit}
          handleToggleStatus={handleToggleStatus}
          handleDeleteClick={handleDeleteClick}
          newCityName={newCityName}
          setNewCityName={setNewCityName}
          newCityGovernorate={newCityGovernorate}
          setNewCityGovernorate={setNewCityGovernorate}
          newCityDeliveryFee={newCityDeliveryFee}
          setNewCityDeliveryFee={setNewCityDeliveryFee}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedGovernorate={selectedGovernorate}
          setSelectedGovernorate={setSelectedGovernorate}
          cityCurrentPage={cityCurrentPage}
          cityTotalPages={cityTotalPages}
          cityItemsPerPage={cityItemsPerPage}
          cityTotalItems={cityTotalItems}
          setCityCurrentPage={setCityCurrentPage}
          setCityItemsPerPage={setCityItemsPerPage}
          fetchCities={fetchCities}
        />
      </Tabs>

      <DeleteRegionDialog
        isDeleteAlertOpen={isDeleteAlertOpen}
        setIsDeleteAlertOpen={setIsDeleteAlertOpen}
        itemToDelete={itemToDelete}
        error={error}
        isSubmitting={isSubmitting}
        setError={setError}
        handleConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}

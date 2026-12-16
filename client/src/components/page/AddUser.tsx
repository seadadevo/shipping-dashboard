import { useAddUserForm } from "../../hooks/useAddUserForm";
import { AddUserHeader } from "./users/AddUserHeader";
import { UserTypeSelector } from "./users/UserTypeSelector";
import { BasicInfoCard } from "./users/BasicInfoCard";
import { MerchantInfoCard } from "./users/MerchantInfoCard";
import { LocationCard } from "./users/LocationCard";
import { AddUserActionsCard } from "./users/AddUserActionsCard";
import { AddUserNotesCard } from "./users/AddUserNotesCard";

interface AddUserProps {
  onSave?: (userData: any) => void;
}

export function AddUser({ onSave }: AddUserProps) {
  const {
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
  } = useAddUserForm(onSave);

  return (
    <div className="space-y-8">
      <AddUserHeader userType={userType} onBack={goBack} />

      <UserTypeSelector userType={userType} setUserType={setUserType} />

      <BasicInfoCard
        userType={userType}
        formData={formData}
        handleInputChange={handleInputChange}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
      />

      {userType === "merchant" && (
        <MerchantInfoCard
          formData={formData}
          handleInputChange={handleInputChange}
        />
      )}

      {(userType === "merchant" || userType === "courier") && (
        <LocationCard
          formData={formData}
          handleInputChange={handleInputChange}
          handleGovernorateChange={handleGovernorateChange}
          governorates={governorates}
          availableCities={availableCities}
          isLoadingGovernorates={isLoadingGovernorates}
          isLoadingCities={isLoadingCities}
        />
      )}

      <AddUserActionsCard onCancel={goBack} onSubmit={handleSubmit} />

      <AddUserNotesCard userType={userType} />
    </div>
  );
}

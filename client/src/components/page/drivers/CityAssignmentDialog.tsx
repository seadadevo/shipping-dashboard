import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { City, Governorate, User } from "../../../types";
import type { CitySelection } from "./types";

interface CityAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDriver: User | null;
  governorates: Governorate[];
  cities: City[];
  selectedCities: CitySelection[];
  initialSelectedCities: CitySelection[];
  isCitySelected: (governorate: string, city: string) => boolean;
  onCityToggle: (governorate: string, city: string) => void;
  onSave: () => void;
}

export function CityAssignmentDialog({
  open,
  onOpenChange,
  selectedDriver,
  governorates,
  cities,
  selectedCities,
  initialSelectedCities,
  isCitySelected,
  onCityToggle,
  onSave,
}: CityAssignmentDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-4xl h-[85vh] flex flex-col p-0 gap-0 bg-background"
          dir="rtl"
        >
          <DialogHeader className="p-6 border-b shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl font-bold flex items-center gap-2 text-blue-600">
                  تعيين مناطق التغطية
                  <Badge variant="outline" className="text-base font-normal">
                    {selectedDriver?.fullName}
                  </Badge>
                </DialogTitle>
                <p className="text-muted-foreground mt-1 text-sm">
                  حدد المدن والمناطق التي يغطيها السائق.
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-8 bg-background">
            <div className="space-y-8">
              {governorates.map((gov) => {
                const govCities = cities.filter((city) =>
                  typeof city.governorate === "object"
                    ? city.governorate._id === gov._id
                    : city.governorate === gov._id
                );

                if (govCities.length === 0) return null;

                const selectedInGov = govCities.filter((city) =>
                  isCitySelected(gov.govName, city.cityName)
                ).length;

                return (
                  <div key={gov._id}>
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="font-bold text-lg text-foreground">
                        {gov.govName}
                      </h3>
                      {selectedInGov > 0 && (
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                          {selectedInGov}
                        </span>
                      )}
                      <div className="h-px bg-border flex-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {govCities.map((city) => {
                        const isSelected = isCitySelected(
                          gov.govName,
                          city.cityName
                        );
                        return (
                          <div
                            key={city._id}
                            onClick={() =>
                              onCityToggle(gov.govName, city.cityName)
                            }
                            className={`
                                  flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 select-none
                                  ${
                                    isSelected
                                      ? "bg-primary/5 border-primary shadow-sm"
                                      : "bg-card border-transparent hover:bg-accent hover:border-border"
                                  }
                                `}
                          >
                            <div
                              className={`
                                    w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0
                                    ${
                                      isSelected
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-muted-foreground/30"
                                    }
                                `}
                            >
                              {isSelected && (
                                <div className="w-2.5 h-2.5 bg-white rounded-sm" />
                              )}
                            </div>
                            <span
                              className={`text-sm font-medium ${
                                isSelected ? "text-primary" : "text-foreground"
                              }`}
                            >
                              {city.cityName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <DialogFooter className="p-6 border-t bg-background shrink-0">
            <div className="flex items-center justify-between w-full">
              <div className="text-sm text-muted-foreground">
                تم تحديد{" "}
                <span className="font-bold text-foreground">
                  {selectedCities.length}
                </span>{" "}
                مدينة
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => onOpenChange(false)}
                  variant="ghost"
                  className="min-w-[80px]"
                >
                  إلغاء
                </Button>
                {(() => {
                  // Simple change detection logic
                  const sortedCurrent = [...selectedCities].sort((a, b) =>
                    a.city.localeCompare(b.city)
                  );
                  const sortedInitial = [...initialSelectedCities].sort(
                    (a, b) => a.city.localeCompare(b.city)
                  );
                  const hasChanges =
                    JSON.stringify(sortedCurrent) !==
                    JSON.stringify(sortedInitial);

                  return (
                    <Button
                      onClick={onSave}
                      disabled={!hasChanges}
                      className={`min-w-[120px] rounded-full transition-all duration-300 ${
                        !hasChanges
                          ? "opacity-50 grayscale"
                          : "shadow-lg shadow-primary/20"
                      }`}
                    >
                      حفظ التغييرات
                    </Button>
                  );
                })()}
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}

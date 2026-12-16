import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { Switch } from "../../ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { ChevronDown, MapPin, Phone, Truck } from "lucide-react";
import type { User } from "../../../types";

interface DriverCardProps {
  driver: User;
  onToggleAvailability: (driver: User) => void;
  onOpenAssign: (driver: User) => void;
}

export function DriverCard({
  driver,
  onToggleAvailability,
  onOpenAssign,
}: DriverCardProps) {
  const cities = driver.assignedCities || [];
  const visibleCities = cities.slice(0, 3);
  const hiddenCitiesCount = cities.length - visibleCities.length;

  return (
    <Card className="rounded-xl border-border shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
              driver.isAvailable
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Truck className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-foreground">
                {driver.fullName}
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  driver.isAvailable
                    ? "bg-status-delivered/10 text-status-delivered"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    driver.isAvailable ? "bg-status-delivered" : "bg-muted-foreground"
                  }`}
                />
                {driver.isAvailable ? "متاح للعمل" : "غير متاح"}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {driver.phone && (
                <span className="flex items-center gap-1.5" dir="ltr">
                  <Phone className="h-3.5 w-3.5" />
                  {driver.phone}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {cities.length > 0
                  ? `${cities.length} مدن معينة`
                  : "لا مدن معينة"}
              </span>
            </div>

            {visibleCities.length > 0 && (
              <div className="mt-2 hidden flex-wrap items-center gap-1.5 sm:flex">
                {visibleCities.map((cityObj, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs text-foreground/80"
                  >
                    {cityObj.city}
                  </span>
                ))}
                {hiddenCitiesCount > 0 && (
                  <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs text-muted-foreground">
                    +{hiddenCitiesCount}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
            <span className="text-sm text-muted-foreground">التوفر</span>
            <Switch
              aria-label="تغيير حالة توفر السائق"
              checked={driver.isAvailable || false}
              onCheckedChange={() => onToggleAvailability(driver)}
              className="cursor-pointer"
            />
          </label>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-9 flex-1 justify-between gap-2 rounded-lg bg-background hover:bg-accent sm:min-w-[150px] sm:flex-none"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{cities.length} مدن</span>
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[220px] max-h-60 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent"
              >
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  المدن المغطاة
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {cities.length > 0 ? (
                  <div className="grid gap-1 p-1">
                    {cities.map((cityObj, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-end rounded-md px-2 py-1.5 text-sm text-foreground/80 select-none hover:bg-muted/50"
                      >
                        <span>
                          {cityObj.city}
                          <span className="mr-1 text-xs text-muted-foreground opacity-70">
                            {typeof cityObj.governorate === "string"
                              ? ""
                              : `(${cityObj.governorate})`}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">
                    لا يوجد مدن
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={() => onOpenAssign(driver)}
              size="sm"
              variant="outline"
              className="h-9 rounded-lg"
            >
              تعديل المدن
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

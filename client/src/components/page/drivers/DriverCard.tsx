import { Badge } from "../../ui/badge";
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
  return (
              <Card
                key={driver._id}
                className={`overflow-hidden transition-all duration-200 hover:shadow-md border-s-4 ${
                  driver.isAvailable
                    ? "border-s-status-delivered"
                    : "border-s-border"
                }`}
              >
                <div className="p-4 flex flex-wrap items-center justify-between gap-4">
                  {/* 1. Driver Info */}
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <div
                      className={`p-2 rounded-full ${
                        driver.isAvailable
                          ? "bg-status-delivered/10 text-status-delivered"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {driver.fullName}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {driver.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {driver.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. Availability Status */}
                  <div className="flex items-center gap-3 bg-secondary/30 p-2 rounded-lg border border-border/50">
                    <span className="text-sm font-medium">
                      {driver.isAvailable ? "متاح للعمل" : "غير متاح"}
                    </span>
                    <Switch
                      checked={driver.isAvailable || false}
                      onCheckedChange={() => onToggleAvailability(driver)}
                      className="cursor-pointer"
                    />
                    <Badge
                      variant={driver.isAvailable ? "default" : "secondary"}
                      className={`${
                        driver.isAvailable
                          ? "bg-primary hover:bg-primary/90"
                          : "bg-gray-400"
                      } shadow-none`}
                    >
                      {driver.isAvailable ? "نشط" : "غير نشط"}
                    </Badge>
                  </div>

                  {/* 3. Assigned Cities (Dropdown) */}
                  <div className="flex items-center gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-9 gap-2 min-w-[150px] justify-between bg-background hover:bg-accent cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {driver.assignedCities?.length || 0} مدن معينة
                            </span>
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
                        {driver.assignedCities &&
                        driver.assignedCities.length > 0 ? (
                          <div className="grid gap-1 p-1">
                            {driver.assignedCities.map((cityObj, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-end px-2 py-1.5 text-sm text-foreground/80 hover:bg-muted/50 rounded-md select-none"
                              >
                                <span>
                                  {cityObj.city}
                                  <span className="text-xs text-muted-foreground mr-1 opacity-70">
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
                  </div>

                  {/* 4. Action Button */}
                  <Button
                    onClick={() => onOpenAssign(driver)}
                    size="sm"
                    variant="outline"
                    className="min-w-[120px] cursor-pointer"
                  >
                    تعديل المدن
                  </Button>
                </div>
              </Card>
  );
}

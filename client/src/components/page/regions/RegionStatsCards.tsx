import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Loader2 } from "lucide-react";

interface RegionStatsCardsProps {
  totalGovs: number;
  totalCities: number;
  avgDeliveryFee: number;
  maxDeliveryFee: number;
  villageDeliveryCost: number;
  isLoadingGovs: boolean;
  isLoadingCities: boolean;
  isLoadingVillageCost: boolean;
}

export function RegionStatsCards({
  totalGovs,
  totalCities,
  avgDeliveryFee,
  maxDeliveryFee,
  villageDeliveryCost,
  isLoadingGovs,
  isLoadingCities,
  isLoadingVillageCost,
}: RegionStatsCardsProps) {
  return (
  <div className="grid gap-4 md:grid-cols-5">
    {/* ... Card 1 ... */}
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">إجمالي المحافظات</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoadingGovs ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <div className="text-2xl font-bold">{totalGovs}</div>
        )}
      </CardContent>
    </Card>

    {/* ... Card 2 ... */}
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">إجمالي المدن</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoadingCities ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <div className="text-2xl font-bold">{totalCities}</div>
        )}
      </CardContent>
    </Card>

    {/* ... Card 3 ... */}
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">متوسط رسوم التوصيل</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoadingCities ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <div className="text-2xl font-bold">{avgDeliveryFee} جنيه</div>
        )}
      </CardContent>
    </Card>

    {/* ... Card 4 ... */}
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">أعلى رسوم توصيل</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoadingCities ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <div className="text-2xl font-bold">{maxDeliveryFee} جنيه</div>
        )}
      </CardContent>
    </Card>

    {/* ... Card 2 ... */}
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">تكلفة توصيل القرى</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoadingVillageCost ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <div className="text-2xl font-bold">{villageDeliveryCost} جنيه</div>
        )}
      </CardContent>
    </Card>
  </div>
  );
}


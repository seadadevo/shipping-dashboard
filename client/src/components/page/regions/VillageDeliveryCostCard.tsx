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
import { Loader2, MapPin } from "lucide-react";

interface VillageDeliveryCostCardProps {
  villageDeliveryCost: number;
  setVillageDeliveryCost: Dispatch<SetStateAction<number>>;
  isSavingVillageCost: boolean;
  saveVillageDeliveryCost: () => void;
}

export function VillageDeliveryCostCard({
  villageDeliveryCost,
  setVillageDeliveryCost,
  isSavingVillageCost,
  saveVillageDeliveryCost,
}: VillageDeliveryCostCardProps) {
  return (
  <Card className="border-border">
    <CardHeader className="pb-3">
      <CardTitle className="text-lg flex items-center text-foreground">
        <MapPin className="h-5 w-5 ml-2" />
        إعدادات توصيل القرى
      </CardTitle>
      <CardDescription>رسوم التوصيل الإضافية للقرى (قيمة موحدة لجميع المدن)</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="villageDeliveryCost" className="text-sm font-medium">
            رسوم توصيل القرية (جنيه)
          </Label>
          <Input
            id="villageDeliveryCost"
            type="number"
            min="0"
            step="1"
            value={villageDeliveryCost}
            onChange={(e) => setVillageDeliveryCost(parseFloat(e.target.value) || 0)}
            className="text-right max-w-xs"
            placeholder="20"
          />
          <p className="text-xs text-muted-foreground">
            سعر ثابت يُضاف على إجمالي الشحنة إذا تم تحديد "توصيل لقرية"
          </p>
        </div>
        <Button 
          onClick={saveVillageDeliveryCost}
          disabled={isSavingVillageCost}
          className="bg-primary hover:bg-primary/90"
        >
          {isSavingVillageCost ? (
            <Loader2 className="h-4 w-4 animate-spin ml-2" />
          ) : null}
          حفظ
        </Button>
      </div>
    </CardContent>
  </Card>
  );
}


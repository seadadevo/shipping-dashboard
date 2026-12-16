import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Loader2, MapPin } from "lucide-react";

interface VillageSettingsCardProps {
  value: number;
  onChange: (value: number) => void;
  onSave: () => void;
  isSaving: boolean;
}

export function VillageSettingsCard({ value, onChange, onSave, isSaving }: VillageSettingsCardProps) {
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
        <Label htmlFor="value" className="text-sm font-medium">
          رسوم توصيل القرية (جنيه)
        </Label>
        <Input
          id="value"
          type="number"
          min="0"
          step="1"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="text-right max-w-xs"
          placeholder="20"
        />
        <p className="text-xs text-muted-foreground">
          سعر ثابت يُضاف على إجمالي الشحنة إذا تم تحديد "توصيل لقرية"
        </p>
      </div>
      <Button 
        onClick={onSave}
        disabled={isSaving}
        className="bg-primary hover:bg-primary/90"
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin ml-2" />
        ) : null}
        حفظ
      </Button>
    </div>
  </CardContent>
</Card>
  );
}

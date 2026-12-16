import { Card, CardContent } from "../../ui/card";
import { Button } from "../../ui/button";
import { Save, X } from "lucide-react";

interface AddUserActionsCardProps {
  onCancel: () => void;
  onSubmit: () => void;
}

export function AddUserActionsCard({ onCancel, onSubmit }: AddUserActionsCardProps) {
  return (
      <Card className="shadow-lg">
        <CardContent className="pt-6 flex justify-end gap-3">
          <Button
            className="cursor-pointer"
            variant="outline"
            onClick={onCancel}
          >
            <X className="h-4 w-4 mr-2" />
            إلغاء
          </Button>
          <Button
            onClick={onSubmit}
            className="bg-primary hover:bg-primary/90"
          >
            <Save className="h-4 w-4 mr-2" />
            حفظ البيانات
          </Button>
        </CardContent>
      </Card>
  );
}

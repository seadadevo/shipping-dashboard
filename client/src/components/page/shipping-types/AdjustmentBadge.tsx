import { Badge } from "../../ui/badge";

interface AdjustmentBadgeProps {
  amount: number;
}

export function AdjustmentBadge({ amount }: AdjustmentBadgeProps) {
  if (amount > 0) {
    return (
      <Badge variant="outline" className="num text-xs text-foreground">
        +{amount.toFixed(2)} جنيه
      </Badge>
    );
  }
  if (amount < 0) {
    return (
      <Badge variant="outline" className="num text-xs text-success">
        {amount.toFixed(2)} جنيه
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="text-xs">
      مجاني
    </Badge>
  );
}

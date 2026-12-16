import type { Product } from "./types";
import { Button } from "../../../ui/button";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CheckCircle } from "lucide-react";
import { Loader2 } from "lucide-react";

interface SubmitActionsCardProps {
  loading: any;
  products: Product[];
  handleSubmit: any;
}

export function SubmitActionsCard({
  loading,
  products,
  handleSubmit
}: SubmitActionsCardProps) {
  return (
<Card className="bg-secondary border-t bottom-4 shadow-lg ">
  <CardContent className="p-4 flex justify-between items-center">
      <Button variant="ghost" size="lg" onClick={() => window.history.back()} disabled={loading} className="text-gray-600">
          إلغاء ورجوع
      </Button>
      <Button 
          onClick={handleSubmit} 
          size="lg"
          className="min-w-[200px] bg-primary text-base font-bold hover:bg-primary/90" 
          disabled={products.length === 0 || loading}
      >
          {loading ? (
              <><Loader2 className="h-5 w-5 mr-2 animate-spin"/> جاري الحفظ...</> 
          ) : (
              <><CheckCircle className="h-5 w-5 mr-2"/> تأكيد وإنشاء الطلب</>
          )}
      </Button>
  </CardContent>
</Card>
  );
}

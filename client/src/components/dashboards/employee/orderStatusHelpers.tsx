import { CheckCircle, Truck, Clock, Package } from "lucide-react";

export const getOrderStatusIcon = (status: string) => {
    switch (status) {
      case "تم التسليم":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "تم التسليم للمندوب":
        return <Truck className="h-5 w-5 text-primary" />;
      case "قيد الانتظار":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "طلب جديد":
        return <Package className="h-5 w-5 text-blue-600" />;
      default:
        return <Package className="h-5 w-5 text-gray-600" />;
    }
  };

export const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "تم التسليم":
        return "bg-green-100 text-green-800";
      case "تم التسليم للمندوب":
        return "bg-primary/10 text-foreground";
      case "قيد الانتظار":
        return "bg-yellow-100 text-yellow-800";
      case "طلب جديد":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

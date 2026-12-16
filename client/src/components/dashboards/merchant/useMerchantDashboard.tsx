import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export function useMerchantDashboard() {
const navigate = useNavigate();

const [allOrders, setAllOrders] = useState<Order[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

const fetchMyOrders = async () => {
  setLoading(true);
  setError(null);
  try {
    const response = await api.get<GetOrdersResponse>("/api/orders/my-orders");
    setAllOrders(response.data.data.orders);
  } catch (err) {
    const error = err as ApiError;
    setError(error.response?.data?.message || "فشل في جلب الطلبات.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchMyOrders();
}, []);


    const [shippingTypes, setShippingTypes] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [weightSettings, setWeightSettings] = useState<any[]>([]);

  useEffect(() => {
    // جلب أنواع الشحن
    api.get("/api/shipping-types").then(res => setShippingTypes(res.data.data));
    // جلب المدن
    api.get("/api/locations/cities")
    .then(res => setCities(res.data.data || []))
    .catch(err => {
        console.error("خطأ في جلب المدن:", err);
        setCities([]);
    });
    // جلب إعدادات الوزن
    api.get("/api/weight-settings").then(res => {
      const weightData = Array.isArray(res.data) ? res.data : [res.data];
      setWeightSettings(weightData);
    });
  }, []);

  
// --- (نهاية جلب البيانات) ---

const getTotalOrders = () => allOrders.length;

const getSuccessRate = () => {
  const delivered = allOrders.filter((o) => o.status === "Delivered").length;
  const total = getTotalOrders();
  return total > 0 ? Math.round((delivered / total) * 100) : 0;
};

const getActiveOrders = () => {
  return allOrders.filter((o) =>
    ["Pending", "Processing", "On the Way"].includes(o.status)
  ).length;
};

const getTotalSales = () => {
  return allOrders
    .filter((o) => o.status === "Delivered")
    .reduce((total, order) => total + order.orderCost, 0);
};

const statusCounts = {
  Pending: allOrders.filter((o) => o.status === "Pending").length,
  Processing: allOrders.filter((o) => o.status === "Processing").length,
  "On the Way": allOrders.filter((o) => o.status === "On the Way").length,
  Delivered: allOrders.filter((o) => o.status === "Delivered").length,
  Cancelled: allOrders.filter((o) => o.status === "Cancelled").length,
};

const getOrderStatusIcon = (status: string) => {
  switch (status) {
    case "Delivered":
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    case "On the Way":
      return <Truck className="h-5 w-5 text-primary" />;
    case "Processing":
      return <Clock className="h-5 w-5 text-yellow-600" />;
    case "Pending":
      return <Package className="h-5 w-5 text-blue-600" />;
    case "Cancelled":
      return <XCircle className="h-5 w-5 text-red-600" />;
    default:
      return <Package className="h-5 w-5 text-gray-600" />;
  }
};

const getOrderStatusColor = (status: string) => {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-800";
    case "On the Way":
      return "bg-primary/10 text-foreground";
    case "Processing":
      return "bg-yellow-100 text-yellow-800";
    case "Pending":
      return "bg-blue-100 text-blue-800";
    case "Cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

if (loading) {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-12 w-12 text-orange-600 animate-spin" />
    </div>
  );
}

if (error) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="text-red-800">حدث خطأ</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-red-700">{error}</p>
        <Button onClick={fetchMyOrders} className="mt-4">
          إعادة المحاولة
        </Button>
      </CardContent>
    </Card>
  );
}

  return {
    allOrders,
    setAllOrders,
    loading,
    setLoading,
    error,
    setError,
    shippingTypes,
    setShippingTypes,
    cities,
    setCities,
    weightSettings,
    setWeightSettings,
    navigate,
    fetchMyOrders,
    response,
    weightData,
    getTotalOrders,
    getSuccessRate,
    delivered,
    total,
    getActiveOrders,
    getTotalSales,
    statusCounts,
    getOrderStatusIcon,
    getOrderStatusColor,
  };
}

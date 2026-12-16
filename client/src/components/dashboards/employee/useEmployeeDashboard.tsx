import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

export function useEmployeeDashboard() {
const navigate = useNavigate();
const [loading, setLoading] = useState(true);

// get day of last 7 days
function getDayOfLast7Days(dateString: string): boolean {
  const date = new Date(dateString);

  // Start of today (UTC)
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0); // set to start of today UTC
  start.setUTCDate(start.getUTCDate() - 6); // subtract number of days

  // End of today (UTC)
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

// get all users
const [users, setUsers] = useState<User[]>([]);

// get all order to processing operations
const [orders, setOrders] = useState<Order[]>([]);

useEffect(() => {
  const fetchData = async () => {
    try {
      const [usersRes, ordersRes] = await Promise.all([
        api.get("/api/users?limit=1000"),
        api.get("/api/orders?limit=1000"),
      ]);

      const usersList = usersRes.data?.data?.users || usersRes.data || [];
      setUsers(Array.isArray(usersList) ? usersList : []);

      const ordersList = ordersRes.data?.data?.orders || [];
      setOrders(Array.isArray(ordersList) ? ordersList : []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);

// merchant count derived from users
const merchantsCount = useMemo(() => {
  return users.reduce(
    (acc, u) => acc + (u.userType?.toLowerCase() === "merchant" ? 1 : 0),
    0
  );
}, [users]);

type StatusSummary = {
  id: string;
  name: string;
  count: number;
  icon: any;
  color: string;
  iconColor: string;
};

const { ordersRate, allProcessingOrders, allRecentOrders, orderStatuses } =
  useMemo(() => {
    let delivered = 0;
    let processing = 0;
    let pending = 0;
    let onTheWay = 0;
    let cancelled = 0;
    let unreachable = 0;
    let postponed = 0;
    let rejectedWithPayment = 0;
    let rejectedNoPayment = 0;
    const recent: Order[] = [];

    for (const order of orders) {
      const status = order.status?.toLowerCase();
      if (status === "delivered") delivered++;
      else if (status === "processing") processing++;
      else if (status === "pending") pending++;
      else if (status === "on the way") onTheWay++;
      else if (status === "cancelled") cancelled++;
      else if (status === "unreachable") unreachable++;
      else if (status === "postponed") postponed++;
      else if (status === "rejected_with_payment") rejectedWithPayment++;
      else if (status === "rejected_no_payment") rejectedNoPayment++;

      if (getDayOfLast7Days(order.createdAt)) recent.push(order);
    }

    const rate = orders.length
      ? Math.round((delivered / orders.length) * 100)
      : 0;

    // Sort recent orders by date desc for stable display
    recent.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const statuses: StatusSummary[] = [
      {
        id: "new",
        name: "الطلبات الجديدة",
        count: orders.length,
        icon: Package,
        color: "bg-blue-100 text-blue-800",
        iconColor: "text-blue-600",
      },
      {
        id: "pending",
        name: "قيد الانتظار",
        count: pending,
        icon: Clock,
        color: "bg-yellow-100 text-yellow-800",
        iconColor: "text-yellow-600",
      },
      {
        id: "processing",
        name: "قيد المعالجة",
        count: processing,
        icon: Package,
        color: "bg-blue-100 text-blue-800",
        iconColor: "text-blue-600",
      },
      {
        id: "on_the_way",
        name: "في الطريق",
        count: onTheWay,
        icon: Truck,
        color: "bg-primary/10 text-foreground",
        iconColor: "text-primary",
      },
      {
        id: "delivered",
        name: "تم التسليم",
        count: delivered,
        icon: CheckCircle,
        color: "bg-green-100 text-green-800",
        iconColor: "text-green-600",
      },
      {
        id: "unreachable",
        name: "لا يمكن الوصول",
        count: unreachable,
        icon: XCircle,
        color: "bg-red-100 text-red-800",
        iconColor: "text-red-600",
      },
      {
        id: "postponed",
        name: "تم التأجيل",
        count: postponed,
        icon: Pause,
        color: "bg-gray-100 text-gray-800",
        iconColor: "text-gray-600",
      },
      {
        id: "cancelled_by_recipient",
        name: "تم الإلغاء من قبل المستلم",
        count: cancelled,
        icon: XCircle,
        color: "bg-red-100 text-red-800",
        iconColor: "text-red-600",
      },
      {
        id: "rejected_with_payment",
        name: "تم الرفض مع الدفع",
        count: rejectedWithPayment,
        icon: DollarSign,
        color: "bg-green-100 text-green-800",
        iconColor: "text-green-600",
      },
      {
        id: "rejected_no_payment",
        name: "رفض ولم يتم الدفع",
        count: rejectedNoPayment,
        icon: XCircle,
        color: "bg-red-100 text-red-800",
        iconColor: "text-red-600",
      },
    ];

    return {
      ordersRate: rate,
      allProcessingOrders: processing,
      allRecentOrders: recent,
      orderStatuses: statuses,
    };
  }, [orders]);

if (loading) {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-12 w-12 text-primary animate-spin" />
    </div>
  );
}

///////////////////////////////////////////////////////////
const getOrderStatusIcon = (status: string) => {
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

const getOrderStatusColor = (status: string) => {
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

  return {
    loading,
    setLoading,
    users,
    setUsers,
    orders,
    setOrders,
    usersRes,
    ordersRes,
    navigate,
    date,
    start,
    end,
    fetchData,
    usersList,
    ordersList,
    merchantsCount,
    status,
    rate,
    getOrderStatusIcon,
    getOrderStatusColor,
  };
}

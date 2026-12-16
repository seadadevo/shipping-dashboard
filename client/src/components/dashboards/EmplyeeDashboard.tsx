import {
  Package,
  CheckCircle,
  Clock,
  Truck,
  Eye,
  XCircle,
  Pause,
  DollarSign,
  TrendingUp,
  Activity,
  Users,
  Phone,
  MapPin,
  Loader2,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Order, User } from "../../types";
import api from "../../lib/api.ts";
import { useEmployeeDashboard } from "./employee/useEmployeeDashboard";

export function EmployeeDashboard() {
  const {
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
  } = useEmployeeDashboard();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>لوحة تحكم الموظف</h1>
          <p className="text-muted-foreground">متابعة ومعالجة طلبات الشحن</p>
        </div>
        {/*<Button className="bg-blue-600 hover:bg-blue-700">*/}
        {/*  <Plus className="h-4 w-4 mr-2" />*/}
        {/*  معالجة طلب جديد*/}
        {/*</Button>*/}
      </div>

      {/* إحصائيات عامة */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي الطلبات
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
            <p className="text-xs text-muted-foreground">جميع الطلبات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معدل النجاح</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {ordersRate}%
            </div>
            <p className="text-xs text-muted-foreground">من إجمالي الطلبات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              طلبات تحتاج معالجة
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {allProcessingOrders}
            </div>
            <p className="text-xs text-muted-foreground">تحتاج تدخل النظام</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              التجار النشطين
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{merchantsCount}</div>
            <p className="text-xs text-muted-foreground">تاجر نشط اليوم</p>
          </CardContent>
        </Card>
      </div>

      {/* تقرير حالات الطلبات */}
      <Card>
        <CardHeader>
          <CardTitle>تقرير حالات الطلبات</CardTitle>
          <CardDescription>
            عرض تفصيلي لجميع حالات الطلبات الحالية في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {orderStatuses.map((status) => {
              const Icon = status.icon;
              return (
                <div
                  key={status.id}
                  className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-muted-foreground">{status.name}</p>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-[8px] bg-muted ${status.iconColor}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="num mt-3 text-[24px] font-bold leading-none text-foreground">{status.count}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* الطلبات الحديثة */}
      <Card>
        <CardHeader>
          <CardTitle>الطلبات الحديثة</CardTitle>
          <CardDescription>آخر خمس طلبات تم ادخالها في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {allRecentOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary transition-colors"
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="h-10 w-10 ml-3 rounded-full flex items-center justify-center bg-gray-50">
                    {getOrderStatusIcon(order.status)}
                  </div>
                  <div>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-blue-600">{order.shippingType}</p>
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3 mr-1" />
                      {order.governorate +
                        ", " +
                        order.city +
                        ", " +
                        order.street}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground mt-1">
                      <span>رقم الطلب: {order._id.slice(-8)} </span>
                      <span className="mx-2">•</span>
                      <Phone className="h-3 w-3 mr-1" /> .{" "}
                      {order.customerPhone1}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="text-left">
                    <Badge
                      className={
                        order.status.toLowerCase() === "delivered"
                          ? getOrderStatusColor("تم التسليم")
                          : order.status.toLowerCase() === "pending"
                          ? getOrderStatusColor("قيد الانتظار")
                          : order.status.toLowerCase() === "on the way"
                          ? getOrderStatusColor("في الطريق")
                          : getOrderStatusColor("طلب جديد")
                      }
                    >
                      {order.status.toLowerCase() === "delivered"
                        ? "تم التسليم"
                        : order.status.toLowerCase() === "pending"
                        ? "قيد الانتظار"
                        : order.status.toLowerCase() === "on the way"
                        ? "في الطريق"
                        : "طلب جديد"}
                    </Badge>
                    <p className="text-sm font-medium mt-1">
                      {order.orderCost} جنية{" "}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/*<div className="mt-4 text-center">*/}
          {/*  <Button variant="outline">عرض جميع الطلبات</Button>*/}
          {/*</div>*/}
        </CardContent>
      </Card>

      {/* إجراءات سريعة */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">
              معالجة الطلبات قيد المعالجة
            </CardTitle>
            <CardDescription className="text-blue-700">
              متابعة الطلبات التي قيد المعالجة حالياً
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              size="lg"
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={() => navigate("/order-management?status=Processing")}
            >
              <Package className="h-5 w-5 mr-2" />
              معالجة{" "}
              {orderStatuses.find((s) => s.id === "processing")?.count || 0} طلب
            </Button>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">
              الطلبات قيد الانتظار
            </CardTitle>
            <CardDescription className="text-orange-700">
              مراجعة الطلبات التي في انتظار المعالجة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              size="lg"
              className="w-full bg-orange-600 hover:bg-orange-700"
              onClick={() => navigate("/order-management?status=Pending")}
            >
              <Clock className="h-5 w-5 mr-2" />
              متابعة {orderStatuses.find((s) => s.id === "pending")?.count ||
                0}{" "}
              طلب
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
/* eslint-disable react-hooks/rules-of-hooks */
import React, {useEffect, useState} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Package,
  Plus,
  CheckCircle,
  Clock,
  Truck,
  Eye,
  XCircle,
  DollarSign,
  TrendingUp,
  Activity,
  Download,
  Loader2, // (إضافة)
} from "lucide-react";
import api from "../../lib/api"; // (إضافة)
import type { Order, GetOrdersResponse, ApiError } from "../../types"; // (إضافة)
import { exportMerchantReport } from "../../lib/exportUtils";
import { useNavigate } from 'react-router-dom';
import { useMerchantDashboard } from "./merchant/useMerchantDashboard";

const statusLabels: Record<string, string> = {
  Pending: "قيد الانتظار",
  Processing: "قيد المعالجة",
  "On the Way": "في الطريق",
  Delivered: "تم التسليم",
  Cancelled: "ملغي",
};

export function MerchantDashboard() {
  const {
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
  } = useMerchantDashboard();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>لوحة تحكم التاجر</h1>
          <p className="text-muted-foreground">
            متابعة شحناتك وإدارة طلباتك
          </p>
        </div>
        <div className="flex space-x-2 space-x-reverse">
          <Button className="bg-primary hover:bg-primary/90"
          onClick={() => navigate('/create-order')}
          >
            <Plus className="h-4 w-4 mr-2" />
            إنشاء طلب جديد
          </Button>
          <Button variant="outline" className="mr-2"
            onClick={() => {
                exportMerchantReport({
                  orders: allOrders,
                  stats: {
                    "إجمالي الطلبات": getTotalOrders(),
                    "معدل النجاح": getSuccessRate(),
                    "الطلبات النشطة": getActiveOrders(),
                    "إجمالي تكاليف التوصيلات (المكتملة)": getTotalSales().toFixed(2),
                  },
                  shippingTypes: shippingTypes,
                  cities: cities,
                  weightSettings: weightSettings
                });
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            تصدير البيانات
          </Button>
        </div>            
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الطلبات</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalOrders()}</div>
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
              {getSuccessRate()}%
            </div>
            <p className="text-xs text-muted-foreground">من إجمالي الطلبات</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الطلبات النشطة</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveOrders()}</div>
            <p className="text-xs text-muted-foreground">قيد المعالجة والشحن</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي تكاليف التوصيلات (المكتملة)
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getTotalSales().toFixed(2)} جنيه
            </div>
            <p className="text-xs text-muted-foreground">
              فقط من الطلبات التي "تم تسليمها"
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تقرير حالات الطلبات</CardTitle>
          <CardDescription>
            عرض تفصيلي لجميع حالات الطلبات الحالية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <StatusCard
              icon={Package}
              title="قيد الانتظار"
              count={statusCounts.Pending}
              color="bg-orange-100 text-orange-800"
              iconColor="text-orange-600"
            />
            <StatusCard
              icon={Clock}
              title="قيد المعالجة"
              count={statusCounts.Processing}
              color="bg-yellow-100 text-yellow-800"
              iconColor="text-yellow-600"
            />
            <StatusCard
              icon={Truck}
              title="في الطريق"
              count={statusCounts["On the Way"]}
              color="bg-blue-100 text-blue-800"
              iconColor="text-blue-600"
            />
            <StatusCard
              icon={CheckCircle}
              title="تم التسليم"
              count={statusCounts.Delivered}
              color="bg-green-100 text-green-800"
              iconColor="text-green-600"
            />
            <StatusCard
              icon={XCircle}
              title="ملغي"
              count={statusCounts.Cancelled}
              color="bg-red-100 text-red-800"
              iconColor="text-red-600"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-surface">
        <CardHeader>
          <CardTitle className="text-foreground">إنشاء طلب شحن جديد</CardTitle>
          <CardDescription className="text-muted-foreground">
            ابدأ بإنشاء طلب شحن جديد بخطوات بسيطة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            size="lg" 
            className="w-full bg-primary hover:bg-primary/90"
            onClick={() => navigate('/create-order')}
          >
            <Plus className="h-5 w-5 mr-2" />
            إنشاء طلب جديد
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>أحدث طلباتي</CardTitle>
          <CardDescription>آخر 5 طلبات شحن قمت بإنشائها</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {allOrders.length === 0 ? (
              <p className="text-center text-muted-foreground">
                لا توجد طلبات لعرضها.
              </p>
            ) : (
              allOrders.slice(0, 5).map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-4 border rounded-lg text-primary hover:bg-gray-200 hover:text-black transition-colors"
                >
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <div className="h-10 w-10 ml-2 rounded-full flex items-center justify-center bg-white shadow">
                      {getOrderStatusIcon(order.status)}
                    </div>
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-sm text-blue-600">{order.shippingType}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.governorate}, {order.city}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        رقم الطلب: #{order._id.slice(-8)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 space-x-reverse">
                    <div className="text-left">
                      <Badge className={getOrderStatusColor(order.status)}>
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <p className="text-sm font-medium mt-1">
                        {order.orderCost.toFixed(2)} جنيه
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("ar-EG")}
                      </p>
                    </div>

                    <Button className="mr-2" variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
}

const StatusCard = ({ icon: Icon, title, count, iconColor }: any) => (
  <div className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
    <div className="flex items-start justify-between gap-2">
      <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
      <span className={`flex h-8 w-8 items-center justify-center rounded-[8px] bg-muted ${iconColor}`}>
        <Icon className="h-4 w-4" />
      </span>
    </div>
    <p className="num mt-3 text-[24px] font-bold leading-none text-foreground">{count}</p>
  </div>
);
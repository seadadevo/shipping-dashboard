import { Clock, DollarSign, MapPin, Package, Store, User } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { getStatusColor, statusLabels } from "./statusDisplay";

interface OrderDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedOrder: any;
}

export function OrderDetailsDialog({
  open,
  onOpenChange,
  selectedOrder,
}: OrderDetailsDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className=" bg-background max-w-4xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-blue-600">
              تفاصيل الطلب #{selectedOrder?._id.slice(-8)}
            </DialogTitle>
            <DialogDescription>
              عرض جميع تفاصيل الطلب والحالة الحالية
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
              {/* معلومات أساسية */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-blue-200">
                  <CardHeader className="pb-3 bg-blue-50">
                    <CardTitle className="text-sm flex items-center text-blue-800">
                      <User className="h-4 w-4 ml-2" /> معلومات العميل
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        الاسم
                      </span>
                      <span className="font-medium">
                        {selectedOrder.customerName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        الهاتف 1
                      </span>
                      <span className="font-medium">
                        {selectedOrder.customerPhone1}
                      </span>
                    </div>
                    {selectedOrder.customerPhone2 && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          الهاتف 2
                        </span>
                        <span className="font-medium">
                          {selectedOrder.customerPhone2}
                        </span>
                      </div>
                    )}
                    {selectedOrder.customerEmail && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          البريد الإلكتروني
                        </span>
                        <span className="font-medium text-sm">
                          {selectedOrder.customerEmail}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-green-200">
                  <CardHeader className="pb-3 bg-green-50">
                    <CardTitle className="text-sm flex items-center text-green-800">
                      <MapPin className="h-4 w-4 ml-2" /> معلومات العنوان
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        المحافظة
                      </span>
                      <span className="font-medium">
                        {selectedOrder.governorate}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        المدينة
                      </span>
                      <span className="font-medium">{selectedOrder.city}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        الشارع
                      </span>
                      <span className="font-medium">
                        {selectedOrder.street}
                      </span>
                    </div>
                    {selectedOrder.village && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          القرية
                        </span>
                        <span className="font-medium">
                          {selectedOrder.village}
                        </span>
                      </div>
                    )}
                    {selectedOrder.isVillageDelivery && (
                      <Badge variant="outline" className="w-fit">
                        توصيل لقرية
                      </Badge>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-border">
                  <CardHeader className="pb-3 bg-primary/10">
                    <CardTitle className="text-sm flex items-center text-foreground">
                      <Store className="h-4 w-4 ml-2" />
                      بيانات التاجر (المرسل)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          اسم التاجر/الموظف
                        </span>
                        <span className="font-medium">
                          {selectedOrder.createdBy.fullName}
                        </span>
                        <Badge variant="secondary" className="mt-1 w-fit">
                          {selectedOrder.createdBy.userType}
                        </Badge>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          البريد الإلكتروني
                        </span>
                        <span className="font-medium text-sm break-all">
                          {selectedOrder.createdBy.email}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          رقم الهاتف
                        </span>
                        <span className="font-medium">
                          {selectedOrder.createdBy.phone || "غير متوفر"}
                        </span>
                      </div>

                      {/* عرض اسم المتجر لو كان تاجر */}
                      {selectedOrder.createdBy.storeName && (
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-muted-foreground">
                            اسم المتجر
                          </span>
                          <span className="font-medium">
                            {selectedOrder.createdBy.storeName}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* تفاصيل الطلب */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="border-orange-200">
                  <CardHeader className="pb-3 bg-orange-50">
                    <CardTitle className="text-sm flex items-center text-orange-800">
                      <Package className="h-4 w-4 ml-2" />
                      تفاصيل الشحن
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        نوع الطلب
                      </span>
                      <span className="font-medium">
                        {selectedOrder.orderType}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        نوع الشحن
                      </span>
                      <span className="font-medium">
                        {selectedOrder.shippingType}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        الفرع
                      </span>
                      <span className="font-medium">
                        {selectedOrder.branch}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-teal-200">
                  <CardHeader className="pb-3 bg-teal-50">
                    <CardTitle className="text-sm flex items-center text-teal-800">
                      <DollarSign className="h-4 w-4 ml-2" />
                      الدفع والوزن
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        نوع الدفع
                      </span>
                      <span className="font-medium">
                        {selectedOrder.paymentType}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        تكلفة الطلب
                      </span>
                      <span className="font-medium text-lg">
                        {selectedOrder.orderCost.toFixed(2)} جنيه
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        إجمالي الوزن
                      </span>
                      <span className="font-medium">
                        {selectedOrder.totalWeight} كجم
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border">
                  <CardHeader className="pb-3 bg-primary/10">
                    <CardTitle className="text-sm flex items-center text-foreground">
                      <Clock className="h-4 w-4 ml-2" />
                      الحالة والتتبع
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        حالة الطلب
                      </span>
                      <Badge
                        className={`${getStatusColor(
                          selectedOrder.status
                        )} w-fit text-sm px-3 py-1`}
                      >
                        {statusLabels[selectedOrder.status] ||
                          selectedOrder.status}
                      </Badge>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        أنشئ بواسطة
                      </span>
                      <span className="font-medium">
                        {selectedOrder.createdBy.fullName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        تاريخ الإنشاء
                      </span>
                      <span className="font-medium text-sm">
                        {new Date(selectedOrder.createdAt).toLocaleString(
                          "ar-EG"
                        )}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* المنتجات */}
              <Card className="border-slate-200">
                <CardHeader className="bg-slate-50">
                  <CardTitle className="text-sm flex items-center text-slate-800">
                    <Package className="h-4 w-4 ml-2" />
                    المنتجات ({selectedOrder.products.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-secondary">
                          <TableHead className="text-right font-semibold">
                            اسم المنتج
                          </TableHead>
                          <TableHead className="text-center font-semibold">
                            الكمية
                          </TableHead>
                          <TableHead className="text-center font-semibold">
                            الوزن (كجم)
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedOrder.products.map((product: any) => (
                          <TableRow key={product._id}>
                            <TableCell className="font-medium">
                              {product.productName}
                            </TableCell>
                            <TableCell className="text-center">
                              {product.quantity}
                            </TableCell>
                            <TableCell className="text-center">
                              {product.weight}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
  );
}

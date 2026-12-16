import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Package, MapPin, User, CheckCircle2 } from "lucide-react";
import type { Order } from '../../../types';
import { formatDate, calculateDeliveryTime, formatDeliveryTime } from './helpers';

interface DeliveryViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}

export function DeliveryViewDialog({
  open,
  onOpenChange,
  order,
}: DeliveryViewDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-background" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl text-right text-blue-600">تفاصيل التوصيل #{order?.orderNumber || order?._id.slice(-6)}</DialogTitle>
            <DialogDescription className="text-right text-primary">
              معلومات كاملة عن التوصيل المكتمل
            </DialogDescription>
          </DialogHeader>

          {order && (
            <div className="space-y-4 text-right">
              {/* Delivery Timeline */}
              <Card className="border-green-200 ">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2 text-green-500 ">
                    <CheckCircle2 className="h-4 w-4" />
                    تم التسليم بنجاح
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">تاريخ الإنشاء</span>
                      <span className="font-medium">
                        {formatDate(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">تاريخ التسليم</span>
                      <span className="font-medium">
                        {formatDate(new Date(order.updatedAt), 'dd/MM/yyyy HH:mm')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-sm font-semibold">إجمالي الوقت</span>
                      <Badge className="bg-green-600">
                        {formatDeliveryTime(calculateDeliveryTime(order))}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Customer Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-blue-200">
                  <CardHeader className="pb-3 bg-blue-50">
                    <CardTitle className="text-sm flex items-center text-blue-800">
                      <User className="h-4 w-4 ml-2" /> معلومات العميل
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">الاسم</span>
                      <span className="font-medium">{order.customerName}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">الهاتف</span>
                      <span className="font-medium">{order.customerPhone1}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-green-200">
                  <CardHeader className="pb-3 bg-green-50">
                    <CardTitle className="text-sm flex items-center text-green-800">
                      <MapPin className="h-4 w-4 ml-2" /> العنوان
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">المحافظة</span>
                      <span className="font-medium">{order.governorate}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">المدينة</span>
                      <span className="font-medium">{order.city}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">الشارع</span>
                      <span className="font-medium">{order.street}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Details */}
              <Card className="border-orange-200">
                <CardHeader className="pb-3 bg-orange-50">
                  <CardTitle className="text-sm flex items-center text-orange-800">
                    <Package className="h-4 w-4 ml-2" /> تفاصيل الطلب
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">نوع الطلب</span>
                      <span className="font-medium">{order.orderType}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">نوع الشحن</span>
                      <span className="font-medium">{order.shippingType}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">التكلفة</span>
                      <span className="font-medium text-lg">{order.orderCost.toFixed(2)} جنيه</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">الوزن الإجمالي</span>
                      <span className="font-medium">{order.totalWeight} كجم</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products */}
              {order.products && order.products.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">المنتجات ({order.products.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {order.products.map((product) => (
                        <div key={product._id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">{product.productName}</p>
                            <p className="text-sm text-muted-foreground">الكمية: {product.quantity}</p>
                          </div>
                          <Badge variant="outline">{product.weight} كجم</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
  );
}

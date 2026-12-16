import { Badge } from "../../ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { Order } from "../../../types";

interface OrderDetailsDialogProps {
  open: boolean;
  order: Order | null;
  onOpenChange: (open: boolean) => void;
  getStatusColor: (status: string) => string;
}

export function OrderDetailsDialog({
  open,
  order,
  onOpenChange,
  getStatusColor,
}: OrderDetailsDialogProps) {
  return (
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="bg-background max-w-4xl" dir="rtl">
    <DialogHeader>
      <DialogTitle className="text-blue-600  text-right">
        تفاصيل الطلب #{order?._id.slice(-8)}
      </DialogTitle>
      <DialogDescription  className="text-primary text-right">
        عرض جميع تفاصيل الطلب والحالة الحالية
      </DialogDescription>
    </DialogHeader>

    {order && (
      <div className="space-y-6 max-h-[70vh] overflow-y-auto p-2">
        {/* معلومات أساسية */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center">
                <User className="h-5 w-5 mr-2" /> معلومات العميل
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>الاسم:</strong> {order.customerName}
              </p>
              <p>
                <strong>الهاتف 1:</strong> {order.customerPhone1}
              </p>
              {order.customerPhone2 && (
                <p>
                  <strong>الهاتف 2:</strong>{" "}
                  {order.customerPhone2}
                </p>
              )}
              {order.customerEmail && (
                <p>
                  <strong>الإيميل:</strong> {order.customerEmail}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center">
                <MapPin className="h-5 w-5 mr-2" /> معلومات العنوان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>المحافظة:</strong> {order.governorate}
              </p>
              <p>
                <strong>المدينة:</strong> {order.city}
              </p>
              <p>
                <strong>الشارع:</strong> {order.street}
              </p>
              {order.village && (
                <p>
                  <strong>القرية:</strong> {order.village}
                </p>
              )}
              {order.isVillageDelivery && (
                <Badge variant="outline">توصيل لقرية</Badge>
              )}
            </CardContent>
          </Card>
        </div>

        {/* تفاصيل الطلب */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">تفاصيل الشحن</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>نوع الطلب:</strong> {order.orderType}
              </p>
              <p>
                <strong>نوع الشحن:</strong> {order.shippingType}
              </p>
              <p>
                <strong>الفرع:</strong> {order.branch}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">الدفع والوزن</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>نوع الدفع:</strong> {order.paymentType}
              </p>
              <p>
                <strong>تكلفة الطلب:</strong>{" "}
                {order.orderCost.toFixed(2)} جنيه
              </p>
              <p>
                <strong>إجمالي الوزن:</strong> {order.totalWeight}{" "}
                كجم
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">الحالة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Badge
                className={`${getStatusColor(
                  order.status
                )} text-base p-2`}
              >
                {statusLabels[order.status] ||
                  order.status}
              </Badge>
              <p>
                <strong>أنشئ بواسطة:</strong>{" "}
                {order.createdBy.fullName}
              </p>
              <p>
                <strong>تاريخ الإنشاء:</strong>{" "}
                {new Date(order.createdAt).toLocaleString(
                  "ar-EG"
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* المنتجات */}
        <Card>
          <CardHeader>
            <CardTitle>
              المنتجات ({order.products.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">اسم المنتج</TableHead>
                  <TableHead className="text-center">الكمية</TableHead>
                  <TableHead className="text-center">
                    الوزن (كجم)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.products.map((product) => (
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
          </CardContent>
        </Card>
      </div>
    )}
  </DialogContent>
</Dialog>
  );
}

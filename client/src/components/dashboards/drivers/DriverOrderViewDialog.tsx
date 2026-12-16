import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Button } from "../../ui/button";
import type { Order } from "../../../types";
import type { ReactNode } from "react";

interface DriverOrderViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  getStatusBadge: (status: string) => ReactNode;
}

export function DriverOrderViewDialog({
  open,
  onOpenChange,
  order,
  getStatusBadge,
}: DriverOrderViewDialogProps) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto bg-secondary"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle className="text-right text-blue-600">
              تفاصيل الطلب #
              {order?.orderNumber || order?._id.slice(-6)}
            </DialogTitle>
            <DialogDescription className="text-right">
              عرض كامل تفاصيل الطلب ومعلومات العميل
            </DialogDescription>
          </DialogHeader>
          {order && (
            <div className="space-y-4 text-right">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">معلومات العميل</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">الاسم:</span>{" "}
                      <span className="font-medium">
                        {order.customerName}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الهاتف 1:</span>{" "}
                      <span className="font-medium">
                        {order.customerPhone1}
                      </span>
                    </div>
                    {order.customerPhone2 && (
                      <div>
                        <span className="text-muted-foreground">الهاتف 2:</span>{" "}
                        <span className="font-medium">
                          {order.customerPhone2}
                        </span>
                      </div>
                    )}
                    {order.customerEmail && (
                      <div>
                        <span className="text-muted-foreground">البريد:</span>{" "}
                        <span className="font-medium">
                          {order.customerEmail}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">معلومات التوصيل</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">المحافظة:</span>{" "}
                      <span className="font-medium">
                        {order.governorate}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">المدينة:</span>{" "}
                      <span className="font-medium">{order.city}</span>
                    </div>
                    {order.village && (
                      <div>
                        <span className="text-muted-foreground">القرية:</span>{" "}
                        <span className="font-medium">
                          {order.village}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">العنوان:</span>{" "}
                      <span className="font-medium">
                        {order.street}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الحالة:</span>{" "}
                      {getStatusBadge(order.status)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">معلومات الطلب</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">نوع الطلب:</span>{" "}
                    <span className="font-medium">
                      {order.orderType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">نوع الشحن:</span>{" "}
                    <span className="font-medium">
                      {order.shippingType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">نوع الدفع:</span>{" "}
                    <span className="font-medium">
                      {order.paymentType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">الفرع:</span>{" "}
                    <span className="font-medium">{order.branch}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">التكلفة:</span>{" "}
                    <span className="font-medium">
                      {order.orderCost} ج.م
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">الوزن الكلي:</span>{" "}
                    <span className="font-medium">
                      {order.totalWeight} كجم
                    </span>
                  </div>
                </div>
              </div>

              {order.notes && (
                <div>
                  <h4 className="font-medium mb-2">ملاحظات</h4>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg text-right">
                    {order.notes}
                  </p>
                </div>
              )}

              {order.products && order.products.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">المنتجات</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">المنتج</TableHead>
                          <TableHead className="text-right">الكمية</TableHead>
                          <TableHead className="text-right">الوزن</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {order.products.map((product, index) => (
                          <TableRow key={index}>
                            <TableCell className="text-right">
                              {product.productName}
                            </TableCell>
                            <TableCell className="text-right">
                              {product.quantity}
                            </TableCell>
                            <TableCell className="text-right">
                              {product.weight} كجم
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}

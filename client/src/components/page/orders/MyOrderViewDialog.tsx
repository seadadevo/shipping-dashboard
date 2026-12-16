import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { MapPin, User } from "lucide-react";
import type { Order } from '../../../types';
import { statusLabels } from './statusMeta';

interface MyOrderViewDialogProps {
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (open: boolean) => void;
  selectedOrder: Order | null;
  getStatusColor: (status: string) => string;
}

export function MyOrderViewDialog({
  isViewDialogOpen,
  setIsViewDialogOpen,
  selectedOrder,
  getStatusColor,
}: MyOrderViewDialogProps) {
  return (
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-background max-w-4xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-blue-600  text-right">
              تفاصيل الطلب #{selectedOrder?._id.slice(-8)}
            </DialogTitle>
            <DialogDescription  className="text-primary text-right">
              عرض جميع تفاصيل الطلب والحالة الحالية
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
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
                      <strong>الاسم:</strong> {selectedOrder.customerName}
                    </p>
                    <p>
                      <strong>الهاتف 1:</strong> {selectedOrder.customerPhone1}
                    </p>
                    {selectedOrder.customerPhone2 && (
                      <p>
                        <strong>الهاتف 2:</strong>{" "}
                        {selectedOrder.customerPhone2}
                      </p>
                    )}
                    {selectedOrder.customerEmail && (
                      <p>
                        <strong>الإيميل:</strong> {selectedOrder.customerEmail}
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
                      <strong>المحافظة:</strong> {selectedOrder.governorate}
                    </p>
                    <p>
                      <strong>المدينة:</strong> {selectedOrder.city}
                    </p>
                    <p>
                      <strong>الشارع:</strong> {selectedOrder.street}
                    </p>
                    {selectedOrder.village && (
                      <p>
                        <strong>القرية:</strong> {selectedOrder.village}
                      </p>
                    )}
                    {selectedOrder.isVillageDelivery && (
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
                      <strong>نوع الطلب:</strong> {selectedOrder.orderType}
                    </p>
                    <p>
                      <strong>نوع الشحن:</strong> {selectedOrder.shippingType}
                    </p>
                    <p>
                      <strong>الفرع:</strong> {selectedOrder.branch}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">الدفع والوزن</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p>
                      <strong>نوع الدفع:</strong> {selectedOrder.paymentType}
                    </p>
                    <p>
                      <strong>تكلفة الطلب:</strong>{" "}
                      {selectedOrder.orderCost.toFixed(2)} جنيه
                    </p>
                    <p>
                      <strong>إجمالي الوزن:</strong> {selectedOrder.totalWeight}{" "}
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
                        selectedOrder.status
                      )} text-base p-2`}
                    >
                      {statusLabels[selectedOrder.status] ||
                        selectedOrder.status}
                    </Badge>
                    <p>
                      <strong>أنشئ بواسطة:</strong>{" "}
                      {selectedOrder.createdBy.fullName}
                    </p>
                    <p>
                      <strong>تاريخ الإنشاء:</strong>{" "}
                      {new Date(selectedOrder.createdAt).toLocaleString(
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
                    المنتجات ({selectedOrder.products.length})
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
                      {selectedOrder.products.map((product) => (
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

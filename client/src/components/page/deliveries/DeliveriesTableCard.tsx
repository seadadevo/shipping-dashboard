import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Input } from '../../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Pagination } from '../../ui/pagination';
import { Package, Search, MapPin, User, Eye, Filter } from "lucide-react";
import type { Order } from '../../../types';
import { formatDate, calculateDeliveryTime, formatDeliveryTime } from './helpers';

interface DeliveriesTableCardProps {
  deliveries: Order[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  totalPages: number;
  totalCount: number;
  onViewDetails: (order: Order) => void;
}

export function DeliveriesTableCard({
  deliveries,
  searchQuery,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
  currentPage,
  onPageChange,
  totalPages,
  totalCount,
  onViewDetails,
}: DeliveriesTableCardProps) {
  return (
      <Card>
        <CardHeader>
          <CardTitle>سجل التوصيلات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="ابحث برقم الطلب أو اسم العميل..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={dateFilter} onValueChange={onDateFilterChange} dir="rtl">
              <SelectTrigger className="w-full md:w-48">
                <Filter className="h-4 w-4 ml-2" />
                <SelectValue placeholder="تصفية حسب التاريخ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل التوصيلات</SelectItem>
                <SelectItem value="today">اليوم</SelectItem>
                <SelectItem value="week">هذا الأسبوع</SelectItem>
                <SelectItem value="month">هذا الشهر</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {deliveries.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">لا توجد توصيلات مكتملة</p>
            </div>
          ) : (
            <>
              <div className="hidden rounded-md border md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-right font-semibold">رقم الطلب</TableHead>
                      <TableHead className="text-right font-semibold">العميل</TableHead>
                      <TableHead className="text-right font-semibold">المدينة</TableHead>
                      <TableHead className="text-right font-semibold">التكلفة</TableHead>
                      <TableHead className="text-right font-semibold">تاريخ التسليم</TableHead>
                      <TableHead className="text-right font-semibold">مدة التوصيل</TableHead>
                      <TableHead className="text-center font-semibold">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deliveries.map((order) => {
                      const deliveredDate = new Date(order.updatedAt);
                      const hoursDiff = calculateDeliveryTime(order);
                      const isFast = hoursDiff < 24;

                      return (
                        <TableRow key={order._id}>
                          <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              {order.customerName}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              {order.city}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-semibold">
                              {order.orderCost.toFixed(2)} ج.م
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm">
                                {formatDate(deliveredDate, 'dd MMM yyyy')}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(deliveredDate, 'hh:mm a')}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={isFast ? "default" : "secondary"}
                              className={isFast ? "bg-green-100 text-green-800" : ""}
                            >
                              {formatDeliveryTime(hoursDiff)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onViewDetails(order)}
                              className="gap-2"
                            >
                              <Eye className="h-4 w-4" />
                              عرض
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {deliveries.map((order) => {
                  const deliveredDate = new Date(order.updatedAt);
                  const hoursDiff = calculateDeliveryTime(order);
                  const isFast = hoursDiff < 24;

                  return (
                    <div
                      key={order._id}
                      className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            #{order.orderNumber}
                          </p>
                          <p className="mt-1 truncate text-sm text-muted-foreground">
                            {order.customerName}
                          </p>
                        </div>
                        <Badge variant="outline" className="font-semibold">
                          {order.orderCost.toFixed(2)} ج.م
                        </Badge>
                      </div>

                      <dl className="mt-3 space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-muted-foreground">المدينة</dt>
                          <dd className="text-foreground">{order.city}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-muted-foreground">تاريخ التسليم</dt>
                          <dd className="text-left text-foreground">
                            {formatDate(deliveredDate, 'dd MMM yyyy')} ·{" "}
                            {formatDate(deliveredDate, 'hh:mm a')}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <dt className="text-muted-foreground">مدة التوصيل</dt>
                          <dd>
                            <Badge
                              variant={isFast ? "default" : "secondary"}
                              className={isFast ? "bg-green-100 text-green-800" : ""}
                            >
                              {formatDeliveryTime(hoursDiff)}
                            </Badge>
                          </dd>
                        </div>
                      </dl>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewDetails(order)}
                        className="mt-3 w-full justify-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        عرض
                      </Button>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                    itemsPerPage={10}
                    totalItems={totalCount}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
  );
}

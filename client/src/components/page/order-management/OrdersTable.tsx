import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { CheckCircle, Clock, Eye, Loader2, MoreHorizontal, Trash2, Truck } from "lucide-react";
import { getStatusDropdownOptions, isStatusSelectDisabled, getDisabledSelectTooltip } from "../../../lib/orderStateManager";

interface OrdersTableProps {
  allOrders: any;
  loading: any;
  error: any;
  isDeleting: any;
  isUpdatingStatus: any;
  getStatusIcon: any;
  getStatusColor: any;
  handleViewOrder: any;
  handleDeleteClick: any;
  handleStatusChange: any;
  order: any;
}

export function OrdersTable({
  allOrders,
  loading,
  error,
  isDeleting,
  isUpdatingStatus,
  getStatusIcon,
  getStatusColor,
  handleViewOrder,
  handleDeleteClick,
  handleStatusChange,
  order,
}: OrdersTableProps) {
  return (
<Table>
  <TableHeader>
    <TableRow>
      <TableHead className="text-right">الطلب</TableHead>
      <TableHead className="text-right">العميل</TableHead>
      <TableHead className="text-right">الوجهة</TableHead>
      <TableHead className="text-right">الموظف/التاجر</TableHead>
      <TableHead className="text-right">الحالة</TableHead>
      <TableHead className="text-right">التكلفة</TableHead>
      <TableHead className="text-right">تاريخ الإنشاء</TableHead>
      <TableHead className="text-right">الإجراءات</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {loading ? (
      <TableRow>
        <TableCell colSpan={8} className="text-center py-12">
          <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-muted-foreground mt-2">
            جاري تحميل الطلبات...
          </p>
        </TableCell>
      </TableRow>
    ) : error ? (
      <TableRow>
        <TableCell colSpan={8} className="text-center py-12">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto" />
          <p className="text-red-600 mt-2">{error}</p>
        </TableCell>
      </TableRow>
    ) : 
    allOrders.length > 0 ? (
      allOrders.map((order) => (
        <TableRow key={order._id}>
          <TableCell className="font-medium">
            <div>
              <p>{order._id.slice(-8)}</p>
              <p className="text-xs text-muted-foreground">
                {order.orderType}
              </p>
            </div>
          </TableCell>
          <TableCell>
            <div>
              <p className="font-medium">{order.customerName}</p>
              <p className="text-xs text-muted-foreground">
                {order.customerPhone1}
              </p>
            </div>
          </TableCell>
          <TableCell>
            <div className="text-sm">
              <p>
                <strong>{order.governorate}</strong>
              </p>
              <p className="text-xs text-muted-foreground">
                {order.city}
              </p>
            </div>
          </TableCell>
          <TableCell>
            <div>
              <p className="font-medium">
                {order.createdBy?.fullName || 'غير معروف'}
              </p>
              <p className="text-xs text-muted-foreground">
                {order.createdBy?.userType || '-'}
              </p>
            </div>
          </TableCell>
          <TableCell>
            <Badge
              className={`${getStatusColor(
                order.status
              )} flex items-center w-fit`}
            >
              {getStatusIcon(order.status)}
              <span className="mr-1">
                {statusLabels[order.status] || order.status}
              </span>
            </Badge>
          </TableCell>
          <TableCell className="font-medium">
            {order.orderCost?.toFixed(2) ?? "-"} جنيه
          </TableCell>
          <TableCell>
            {new Date(order.createdAt).toLocaleDateString("ar-EG")}
          </TableCell>
          <TableCell>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="bg-background"
                align="end"
              >
                <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => handleViewOrder(order)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  عرض التفاصيل
                </DropdownMenuItem>

                {(() => {
                  return (
                    user?.userType === "merchant" &&
                    (order.status === "Pending" ||
                      order.status === "Processing")
                  );
                })() && (
                  <DropdownMenuItem
                    className="text-red-600 focus:text-red-600"
                    onClick={() =>
                      handleStatusChange(order._id, "Cancelled")
                    }
                    disabled={isUpdatingStatus === order._id}
                  >
                    {isUpdatingStatus === order._id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="mr-2 h-4 w-4" />
                    )}
                    إلغاء الطلب
                  </DropdownMenuItem>
                )}

                {user?.userType !== "merchant" && (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger
                      disabled={
                        isUpdatingStatus === order._id ||
                        isStatusSelectDisabled(
                          user?.userType as UserRole,
                          order.status as OrderState
                        )
                      }
                      title={
                        isStatusSelectDisabled(
                          user?.userType as UserRole,
                          order.status as OrderState
                        )
                          ? getDisabledSelectTooltip(
                              user?.userType as UserRole,
                              order.status as OrderState
                            )
                          : undefined
                      }
                    >
                      {isUpdatingStatus === order._id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="mr-2 h-4 w-4" />
                      )}
                      تغيير الحالة
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent
                        className="bg-background"
                      >
                        {getStatusDropdownOptions(
                          user?.userType as UserRole,
                          order.status as OrderState
                        ).map((status) => (
                          <DropdownMenuItem
                            key={status.value}
                            onClick={() =>
                              !status.disabled &&
                              handleStatusChange(
                                order._id,
                                status.value
                              )
                            }
                            disabled={
                              status.disabled || !!isUpdatingStatus
                            }
                            title={status.reason}
                          >
                            {status.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                )}

                {user?.userType === "admin" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600 focus:text-red-600"
                      onClick={() => handleDeleteClick(order)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      حذف الطلب
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>
      ))
    ) : (
      <TableRow>
        <TableCell colSpan={8} className="text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            لا توجد طلبات تطابق معايير البحث
          </p>
        </TableCell>
      </TableRow>
    )}
  </TableBody>
</Table>
  );
}

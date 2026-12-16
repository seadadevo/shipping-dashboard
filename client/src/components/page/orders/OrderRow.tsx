import { AlertCircle, CheckCircle, Clock, Eye, Loader2, MoreHorizontal, Package, RefreshCw, Trash2, Truck, XCircle } from "lucide-react";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { TableCell, TableRow } from "../../ui/table";
import { getStatusColor, getStatusIcon, statusLabels } from "./statusDisplay";
import {
  getDisabledSelectTooltip,
  getStatusDropdownOptions,
  isStatusSelectDisabled,
} from "../../../lib/orderStateManager";
import type { OrderState, UserRole } from "../../../types";

interface OrderRowProps {
  order: any;
  user: { userType?: string } | null;
  isUpdatingStatus: string | null;
  isDeleting: boolean;
  onView: (order: any) => void;
  onDelete: (order: any) => void;
  onStatusChange: (orderId: string, newStatus: string) => void;
}

export function OrderRow({
  order,
  user,
  isUpdatingStatus,
  isDeleting,
  onView,
  onDelete,
  onStatusChange,
}: OrderRowProps) {
  return (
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
                              onClick={() => onView(order)}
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
                                className="text-destructive focus:text-destructive"
                                onClick={() =>
                                  onStatusChange(order._id, "Cancelled")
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
                                          onStatusChange(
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
                                  className="text-destructive focus:text-destructive"
                                  onClick={() => onDelete(order)}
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
  );
}

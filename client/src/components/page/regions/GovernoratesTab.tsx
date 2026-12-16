import type { Dispatch, SetStateAction } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Badge } from "../../ui/badge";
import { TabsContent } from "../../ui/tabs";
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
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Pagination } from "../../ui/pagination";
import {
  AlertCircle,
  CheckCircle,
  Edit,
  Loader2,
  MoreHorizontal,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import type { Governorate } from "../../../types";

interface GovernoratesTabProps {
  governorates: Governorate[];
  isLoadingGovs: boolean;
  error: string | null;
  isSubmitting: boolean;
  isEditMode: boolean;
  isGovDialogOpen: boolean;
  setIsGovDialogOpen: Dispatch<SetStateAction<boolean>>;
  resetGovForm: () => void;
  handleOpenAddGovDialog: () => void;
  handleOpenEditGovDialog: (gov: Governorate) => void;
  handleGovernorateFormSubmit: () => void;
  handleToggleStatus: (id: string, type: "governorate" | "city") => void;
  handleDeleteClick: (id: string, type: "governorate" | "city") => void;
  newGovernorateName: string;
  setNewGovernorateName: Dispatch<SetStateAction<string>>;
  newGovernorateCode: string;
  setNewGovernorateCode: Dispatch<SetStateAction<string>>;
  govCurrentPage: number;
  govTotalPages: number;
  govItemsPerPage: number;
  govTotalItems: number;
  setGovCurrentPage: Dispatch<SetStateAction<number>>;
  setGovItemsPerPage: Dispatch<SetStateAction<number>>;
  fetchGovernorates: (page?: number, limit?: number) => void;
}

export function GovernoratesTab({
  governorates,
  isLoadingGovs,
  error,
  isSubmitting,
  isEditMode,
  isGovDialogOpen,
  setIsGovDialogOpen,
  resetGovForm,
  handleOpenAddGovDialog,
  handleOpenEditGovDialog,
  handleGovernorateFormSubmit,
  handleToggleStatus,
  handleDeleteClick,
  newGovernorateName,
  setNewGovernorateName,
  newGovernorateCode,
  setNewGovernorateCode,
  govCurrentPage,
  govTotalPages,
  govItemsPerPage,
  govTotalItems,
  setGovCurrentPage,
  setGovItemsPerPage,
  fetchGovernorates,
}: GovernoratesTabProps) {
  return (
    <TabsContent value="governorates" className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>قائمة المحافظات</CardTitle>
              <CardDescription>
                إدارة المحافظات المتاحة للشحن
              </CardDescription>
            </div>
            {/* --- UPDATED: Governorates Dialog Trigger --- */}
            <Dialog
              open={isGovDialogOpen}
              onOpenChange={(isOpen) => {
                setIsGovDialogOpen(isOpen);
                if (!isOpen) resetGovForm(); // Reset on close
              }}
            >
              <DialogTrigger asChild>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleOpenAddGovDialog}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة محافظة
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-background">
                <DialogHeader>
                  <DialogTitle className="text-blue-600 text-center">
                    {isEditMode ? "تعديل محافظة" : "إضافة محافظة جديدة"}
                  </DialogTitle>
                  <DialogDescription className="text-foreground text-center">
                    {isEditMode
                      ? "قم بتحديث بيانات المحافظة"
                      : "أدخل بيانات المحافظة الجديدة"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4" dir="rtl">
                  {error && (
                    <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-md">
                      <AlertCircle className="h-4 w-4 ml-2" />
                      <p className="text-sm">{error}</p>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="govName">اسم المحافظة</Label>
                    <Input
                      id="govName"
                      value={newGovernorateName}
                      onChange={(e) =>
                        setNewGovernorateName(e.target.value)
                      }
                      placeholder="أدخل اسم المحافظة"
                      className="text-right"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="govCode">رمز المحافظة</Label>
                    <Input
                      id="govCode"
                      value={newGovernorateCode}
                      onChange={(e) =>
                        setNewGovernorateCode(e.target.value.toUpperCase())
                      }
                      placeholder="مثال: CAI"
                      className="text-right"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="flex justify-end space-x-2 space-x-reverse">
                    <Button
                      className="ml-2"
                      variant="outline"
                      onClick={() => setIsGovDialogOpen(false)}
                      disabled={isSubmitting}
                    >
                      إلغاء
                    </Button>
                    <Button
                      onClick={handleGovernorateFormSubmit}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isEditMode ? (
                        "تحديث"
                      ) : (
                        "إضافة"
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">اسم المحافظة</TableHead>
                  <TableHead className="text-right">الرمز</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* ... (Loading and Empty states remain the same) ... */}
                {isLoadingGovs ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto my-4" />
                      <p>جاري تحميل المحافظات...</p>
                    </TableCell>
                  </TableRow>
                ) : governorates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      <p className="text-muted-foreground">
                        لم تتم إضافة أي محافظات بعد
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  governorates.map((governorate) => (
                    <TableRow
                      key={governorate._id}
                      className={
                        !governorate.isActive ? "bg-gray-600 opacity-60" : ""
                      }
                    >
                      <TableCell className="font-medium">
                        {governorate.govName}
                      </TableCell>
                      <TableCell>{governorate.govCode}</TableCell>
                      {/* --- UPDATED: Status Badge --- */}
                      <TableCell>
                        <Badge
                          variant={
                            governorate.isActive ? "default" : "outline"
                          }
                          className={
                            governorate.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }
                        >
                          {governorate.isActive ? "نشط" : "غير نشط"}
                        </Badge>
                      </TableCell>
                      {/* --- UPDATED: Dropdown Menu --- */}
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
                              onClick={() =>
                                handleOpenEditGovDialog(governorate)
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              تعديل
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleToggleStatus(
                                  governorate._id,
                                  "governorate"
                                )
                              }
                            >
                              {governorate.isActive ? (
                                <>
                                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                                  إلغاء التفعيل
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                  تفعيل
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() =>
                                handleDeleteClick(
                                  governorate._id,
                                  "governorate"
                                )
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <div className="p-4">
          <Pagination
            currentPage={govCurrentPage}
            totalPages={govTotalPages}
            onPageChange={(p) => {
              setGovCurrentPage(p);
              fetchGovernorates(p, govItemsPerPage);
            }}
            itemsPerPage={govItemsPerPage}
            totalItems={govTotalItems}
            onItemsPerPageChange={(n) => {
              setGovItemsPerPage(n);
              setGovCurrentPage(1);
              fetchGovernorates(1, n);
            }}
          />
        </div>
      </Card>
    </TabsContent>
  );
}


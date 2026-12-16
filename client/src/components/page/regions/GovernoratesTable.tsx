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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { CheckCircle, Loader2, MoreHorizontal, Pencil, Trash2, XCircle } from "lucide-react";

interface GovernoratesTableProps {
  governorates: any[];
  isLoading: boolean;
  onEdit: (gov: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
}

export function GovernoratesTable({
  governorates,
  isLoading,
  onEdit,
  onDelete,
  onToggleStatus,
}: GovernoratesTableProps) {
  return (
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
    {isLoading ? (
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
                    onEdit(governorate)
                  }
                >
                  <Edit className="mr-2 h-4 w-4" />
                  تعديل
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    onToggleStatus(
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
                    onDelete(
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
  );
}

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

interface CitiesTableProps {
  cities: any[];
  isLoading: boolean;
  onEdit: (city: any) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
}

export function CitiesTable({
  cities,
  isLoading,
  onEdit,
  onDelete,
  onToggleStatus,
}: CitiesTableProps) {
  return (
<Table>
  <TableHeader>
    <TableRow>
      <TableHead className="text-right">اسم المدينة</TableHead>
      <TableHead className="text-right">المحافظة</TableHead>
      <TableHead className="text-right">رسوم التوصيل</TableHead>
      <TableHead className="text-right">الحالة</TableHead>
      <TableHead className="text-right">الإجراءات</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {/* ... (Loading and Empty states remain the same) ... */}
    {isLoading ? (
      <TableRow>
        <TableCell colSpan={5} className="text-center">
          <Loader2 className="h-6 w-6 animate-spin mx-auto my-4" />
          <p>جاري تحميل المدن...</p>
        </TableCell>
      </TableRow>
    ) : filteredCities.length === 0 ? (
      <TableRow>
        <TableCell colSpan={5} className="text-center py-8">
          <p className="text-muted-foreground">
            {cities.length === 0
              ? "لم تتم إضافة أي مدن بعد"
              : "لا توجد نتائج تطابق البحث"}
          </p>
        </TableCell>
      </TableRow>
    ) : (
      filteredCities.map((city) => (
        <TableRow
          key={city._id}
          className={
            !city.isActive ? "bg-gray-50 opacity-60" : ""
          }
        >
          <TableCell className="font-medium">
            {city.cityName}
          </TableCell>
          <TableCell>
            {city.governorate?.govName || "N/A"}
          </TableCell>
          <TableCell>{city.shippingCost} جنيه</TableCell>
          {/* --- UPDATED: Status Badge --- */}
          <TableCell>
            <Badge
              variant={city.isActive ? "default" : "outline"}
              className={
                city.isActive
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }
            >
              {city.isActive ? "نشط" : "غير نشط"}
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
                  onClick={() => onEdit(city)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  تعديل
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleToggleStatus(city._id, "city")
                  }
                >
                  {city.isActive ? (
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
                    handleDeleteClick(city._id, "city")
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

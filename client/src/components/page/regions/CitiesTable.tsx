import type { Dispatch, SetStateAction } from "react";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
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
import { Pagination } from "../../ui/pagination";
import {
  CheckCircle,
  Edit,
  Loader2,
  MoreHorizontal,
  Trash2,
  XCircle,
} from "lucide-react";
import type { City } from "../../../types";

interface CitiesTableProps {
  cities: City[];
  filteredCities: City[];
  isLoadingCities: boolean;
  handleOpenEditCityDialog: (city: City) => void;
  handleToggleStatus: (id: string, type: "governorate" | "city") => void;
  handleDeleteClick: (id: string, type: "governorate" | "city") => void;
  cityCurrentPage: number;
  cityTotalPages: number;
  cityItemsPerPage: number;
  cityTotalItems: number;
  setCityCurrentPage: Dispatch<SetStateAction<number>>;
  setCityItemsPerPage: Dispatch<SetStateAction<number>>;
  fetchCities: (page?: number, limit?: number) => void;
}

export function CitiesTable({
  cities,
  filteredCities,
  isLoadingCities,
  handleOpenEditCityDialog,
  handleToggleStatus,
  handleDeleteClick,
  cityCurrentPage,
  cityTotalPages,
  cityItemsPerPage,
  cityTotalItems,
  setCityCurrentPage,
  setCityItemsPerPage,
  fetchCities,
}: CitiesTableProps) {
  return (
    <>
    <div className="rounded-md border">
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
          {isLoadingCities ? (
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
                        onClick={() => handleOpenEditCityDialog(city)}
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
    </div>

      <div className="p-4">
    <Pagination
      currentPage={cityCurrentPage}
      totalPages={cityTotalPages}
      onPageChange={(p) => {
        setCityCurrentPage(p);
        fetchCities(p, cityItemsPerPage);
      }}
      itemsPerPage={cityItemsPerPage}
      totalItems={cityTotalItems}
      onItemsPerPageChange={(n) => {
        setCityItemsPerPage(n);
        setCityCurrentPage(1);
        fetchCities(1, n);
      }}
    />
  </div>
    </>
  );
}
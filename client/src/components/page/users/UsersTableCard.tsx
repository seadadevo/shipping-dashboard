import { Edit, Eye, MoreHorizontal, Search, Trash2 } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Input } from "../../ui/input";
import { Pagination } from "../../ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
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
import type { User } from "../../../types";

interface UsersTableCardProps {
  filteredUsers: User[];
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
  getRoleLabel: (role: string) => string;
  getRoleBadgeVariant: (role: string) => "default" | "secondary" | "destructive" | "outline";
  onEdit: (user: User) => void;
  onView: (user: User) => void;
  onDelete: (user: User) => void;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function UsersTableCard({
  filteredUsers,
  searchQuery,
  setSearchQuery,
  roleFilter,
  setRoleFilter,
  getRoleLabel,
  getRoleBadgeVariant,
  onEdit,
  onView,
  onDelete,
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange,
}: UsersTableCardProps) {
  return (
      <Card>
        <CardHeader>
          <CardTitle>قائمة المستخدمين</CardTitle>
          <CardDescription>
            إدارة جميع المستخدمين المسجلين في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 space-x-reverse mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث عن مستخدم..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-right"
              />
            </div>

            <Select value={roleFilter} onValueChange={setRoleFilter} dir="rtl">
              <SelectTrigger className="w-48 mr-2">
                <SelectValue placeholder="تصفية حسب الدور" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأدوار</SelectItem>
                <SelectItem value="admin">مدير</SelectItem>
                <SelectItem value="employee">موظف</SelectItem>
                <SelectItem value="merchant">تاجر</SelectItem>
                <SelectItem value="courier">مندوب توصيل</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الاسم الكامل</TableHead>
                  <TableHead className="text-right">
                    البريد الإلكتروني
                  </TableHead>
                  <TableHead className="text-right">الدور</TableHead>
                  <TableHead className="text-right">الهاتف</TableHead>
                  <TableHead className="text-center">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>{user.fullName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.userType)}>
                        {getRoleLabel(user.userType)}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-gray-100 transition-all"
                          >
                            <MoreHorizontal className="h-4 w-4 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="end"
                          sideOffset={6}
                          className="w-52 rounded-xl border border-gray-200 bg-background shadow-lg ring-1 ring-gray-100"
                        >
                          <DropdownMenuLabel className="text-foreground text-sm font-medium px-3 py-1">
                            الإجراءات
                          </DropdownMenuLabel>

                          <DropdownMenuSeparator className="my-1" />

                          {/* ✏️ Edit */}
                          <DropdownMenuItem
                            onClick={() => onEdit(user)}
                            className="flex items-center gap-2 px-3 py-2 text-foreground hover:bg-blue-50 hover:text-blue-600 cursor-pointer rounded-md transition"
                          >
                            <Edit className="h-4 w-4 text-blue-500" />
                            تعديل المستخدم
                          </DropdownMenuItem>

                          {/* 👁️ View */}
                          <DropdownMenuItem
                            onClick={() => onView(user)}
                            className="flex items-center gap-2 px-3 py-2 text-foreground hover:bg-green-50 hover:text-green-600 cursor-pointer rounded-md transition"
                          >
                            <Eye className="h-4 w-4 text-green-500" />
                            عرض التفاصيل
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="my-1" />

                          {/*  Delete (with confirmation) */}
                          <DropdownMenuItem
                            onClick={() => onDelete(user)}
                            className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 cursor-pointer rounded-md transition font-medium"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                            حذف المستخدم
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد نتائج تطابق البحث
            </div>
          )}

          {/* Pagination controls */}
          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              itemsPerPage={itemsPerPage}
              totalItems={totalItems}
              onItemsPerPageChange={onItemsPerPageChange}
            />
          </div>
        </CardContent>
      </Card>
  );
}

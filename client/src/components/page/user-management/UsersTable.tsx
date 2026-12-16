import { Badge } from "../../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Loader2 } from "lucide-react";
import type { User } from "../../../types";

interface UsersTableProps {
  users: User[];
  loading: boolean;
  getRoleLabel: (role: string) => string;
  getRoleBadge: (role: string) => string;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export function UsersTable({
  users,
  loading,
  getRoleLabel,
  getRoleBadge,
  onView,
  onEdit,
  onDelete,
}: UsersTableProps) {
  return (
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
                onClick={() => {
                  setSelectedUser(user);
                  setEditModalOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 text-foreground hover:bg-blue-50 hover:text-blue-600 cursor-pointer rounded-md transition"
              >
                <Edit className="h-4 w-4 text-blue-500" />
                تعديل المستخدم
              </DropdownMenuItem>

              {/* 👁️ View */}
              <DropdownMenuItem
                onClick={() => {
                  setSelectedUser(user);
                  setViewModalOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 text-foreground hover:bg-green-50 hover:text-green-600 cursor-pointer rounded-md transition"
              >
                <Eye className="h-4 w-4 text-green-500" />
                عرض التفاصيل
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1" />

              {/*  Delete (with confirmation) */}
              <DropdownMenuItem
                onClick={() => setUserToDelete(user)}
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
  );
}

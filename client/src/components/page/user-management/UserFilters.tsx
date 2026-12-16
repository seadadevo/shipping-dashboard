import { Input } from "../../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Search } from "lucide-react";

interface UserFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleChange: (value: string) => void;
}

export function UserFilters({
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleChange,
}: UserFiltersProps) {
  return (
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
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import validator from "validator";
import api from "../../lib/api";
import type { User } from "../../types";
import { Button } from "../ui/button";
import { UserDeleteDialog } from "./users/UserDeleteDialog";
import { UserEditDialog } from "./users/UserEditDialog";
import { UsersTableCard } from "./users/UsersTableCard";
import { UserViewDialog } from "./users/UserViewDialog";
import { UserStatsCards } from "./users/UserStatsCards";

export function UserManagement() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [users, setUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]); // Store all users for stats
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    email?: string;
  }>({});
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  

  const getUsers = async (
    page = 1,
    limit = itemsPerPage,
    role = roleFilter
  ) => {
    try {
      setLoading(true);
      
      // If filtering by role or searching, fetch all users and paginate client-side
      // Otherwise, use server-side pagination
      const useClientSidePagination = role !== "all" || searchQuery.trim();
      
      let url: string;
      if (useClientSidePagination) {
        // Fetch all users for client-side filtering
        url = `/api/users?page=1&limit=10000`;
      } else {
        // Use server-side pagination
        url = `/api/users?page=${page}&limit=${limit}`;
      }

      const res = await api.get(url);
      // response shape: { status, results, meta, data: { users }}
      let fetchedUsers = res.data?.data?.users || [];
      const serverMeta = res.data?.meta;

      if (useClientSidePagination) {
        // Apply role filter if not "all"
        if (role !== "all") {
          fetchedUsers = fetchedUsers.filter((u: User) => u.userType === role);
        }
        
        // Apply search filter
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          fetchedUsers = fetchedUsers.filter((u: User) => 
            u.fullName?.toLowerCase().includes(query) ||
            u.email?.toLowerCase().includes(query) ||
            u.phone?.includes(query)
          );
        }

        // Apply client-side pagination
        const total = fetchedUsers.length;
        const totalPagesCalc = Math.ceil(total / limit) || 1;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedUsers = fetchedUsers.slice(startIndex, endIndex);

        setUsers(paginatedUsers);
        setCurrentPage(page);
        setTotalPages(totalPagesCalc);
        setTotalItems(total);
        setItemsPerPage(limit);
      } else {
        // Use server pagination data
        setUsers(fetchedUsers);
        setCurrentPage(serverMeta?.page || page);
        setTotalPages(serverMeta?.totalPages || 1);
        setTotalItems(serverMeta?.total || fetchedUsers.length);
        setItemsPerPage(serverMeta?.limit || limit);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all users for statistics
  const fetchAllUsersForStats = async () => {
    try {
      setStatsLoading(true);
      const res = await api.get("/api/users?page=1&limit=10000");
      setAllUsers(res.data?.data?.users || []);
    } catch (err) {
      console.error("Failed to fetch all users for stats:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    getUsers(currentPage, itemsPerPage, roleFilter).catch(console.error);
    fetchAllUsersForStats();
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      getUsers(1, itemsPerPage, roleFilter).catch(console.error);
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Refetch when filter changes
  useEffect(() => {
    setCurrentPage(1);
    getUsers(1, itemsPerPage, roleFilter).catch(console.error);
  }, [roleFilter]);

  // Role translation
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "مدير";
      case "merchant":
        return "تاجر";
      case "courier":
        return "مندوب توصيل";
      case "employee":
        return "موظف";
      default:
        return role;
    }
  };

  // Badge style
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "merchant":
        return "secondary";
      case "courier":
        return "default";
      case "employee":
        return "outline";
      default:
        return "outline";
    }
  };

  const validateUserForm = (
    formData: { fullName: string; email: string },
    users: User[],
    currentUserId?: string
  ) => {
    const errors: { fullName?: string; email?: string } = {};

    // Full Name
    if (!formData.fullName.trim()) {
      errors.fullName = "الاسم الكامل مطلوب";
    } else if (
      users.some(
        (u) =>
          u.fullName.trim() === formData.fullName.trim() &&
          u._id !== currentUserId
      )
    ) {
      errors.fullName = "الاسم موجود بالفعل";
    }

    // Email
    if (!formData.email.trim()) {
      errors.email = "البريد الإلكتروني مطلوب";
    } else if (!validator.isEmail(formData.email)) {
      errors.email = "صيغة البريد الإلكتروني غير صحيحة";
    } else if (
      users.some((u) => u.email === formData.email && u._id !== currentUserId)
    ) {
      errors.email = "البريد الإلكتروني موجود بالفعل";
    }

    return errors;
  };

  const [formData, setFormData] = useState({
    fullName: selectedUser?.fullName || "",
    email: selectedUser?.email || "",
  });

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
    });
    setFormErrors({});
    setEditModalOpen(true);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Run validation for the changed field only
    const errors = validateUserForm(
      { ...formData, [field]: value },
      users,
      selectedUser?._id
    );
    setFormErrors(errors);
  };

  // update user
  const updateUser = async (id: string) => {
    try {
      // Validate form using already fetched users
      const errors = validateUserForm(formData, users, id);
      if (Object.keys(errors).length > 0) {
        Object.values(errors).forEach((err) => toast.error(err));
        return;
      }
      await api.put(`/api/users/${id}`, {
        fullName: formData.fullName,
        email: formData.email,
      });
      toast.success("تم تحديث المستخدم بنجاح");

      // ✅ Close popup after success
      setEditModalOpen(false);

      // ✅ Reset all fields
      setFormData({
        fullName: "",
        email: "",
      });

      // ✅ Refresh the user list immediately
      await getUsers(); // 🔹 Re-fetch updated users from the server
      await fetchAllUsersForStats(); // Update stats
    } catch (error) {
      toast.error("حدث خطأ أثناء تحديث المستخدم");
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/api/users/${userToDelete._id}`);
      toast.success("تم حذف المستخدم بنجاح");
      setUsers((prev) => prev.filter((u) => u._id !== userToDelete._id));
      await fetchAllUsersForStats();
      setUserToDelete(null);
    } catch (err) {
      setDeleteError("فشل في حذف المستخدم");
    } finally {
      setIsDeleting(false);
    }
  };

  // 🔹 Delete user
  const handleDeleteUser = async (id: string) => {
    try {
      setLoading(true);
      await api.delete(`/api/users/${id}`);
      toast.success("تم حذف المستخدم بنجاح");
      setUsers((prev) => prev.filter((u) => u._id !== id));
      await fetchAllUsersForStats(); // Update stats after deletion
    } catch {
      toast.error("فشل في حذف المستخدم");
    } finally {
      setLoading(false);
    }
  };

  // Use users directly since filtering is now handled in getUsers
  const filteredUsers = users;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">إدارة المستخدمين</h1>
          <p className="text-muted-foreground">
            إدارة حسابات المستخدمين وصلاحياتهم
          </p>
        </div>
        <Button
          className="cursor-pointer bg-blue-400 hover:bg-blue-500"
          onClick={() => navigate("/add-user")}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          إضافة مستخدم جديد
        </Button>
      </div>
      {/* إحصائيات سريعة */}
      <UserStatsCards allUsers={allUsers} statsLoading={statsLoading} />
      {/* Filters */}
      <UsersTableCard
        filteredUsers={filteredUsers}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        getRoleLabel={getRoleLabel}
        getRoleBadgeVariant={getRoleBadgeVariant}
        onEdit={handleOpenEdit}
        onView={(user) => {
          setSelectedUser(user);
          setViewModalOpen(true);
        }}
        onDelete={(user) => setUserToDelete(user)}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        totalItems={totalItems}
        onPageChange={(p) => {
          setCurrentPage(p);
          getUsers(p, itemsPerPage, roleFilter);
        }}
        onItemsPerPageChange={(n) => {
          setItemsPerPage(n);
          setCurrentPage(1);
          getUsers(1, n, roleFilter);
        }}
      />

      <UserViewDialog
        open={viewModalOpen}
        onOpenChange={setViewModalOpen}
        selectedUser={selectedUser}
        getRoleLabel={getRoleLabel}
      />

      <UserEditDialog
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        selectedUser={selectedUser}
        formData={formData}
        formErrors={formErrors}
        onChange={handleChange}
        onSave={updateUser}
      />

      <UserDeleteDialog
        userToDelete={userToDelete}
        onOpenChange={(isOpen) => !isOpen && setUserToDelete(null)}
        onConfirm={handleConfirmDeleteUser}
        isDeleting={isDeleting}
        deleteError={deleteError}
      />
    </div>
  );
}

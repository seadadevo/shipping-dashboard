import React, { useState, useEffect } from "react";
import api from "../../lib/api";
import { Pagination } from "../ui/pagination";
import type { ApiError } from "../../types"; // افترض أن لديك هذا النوع

// --- استيراد مكونات UI ---
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";

// --- استيراد الأيقونات ---
import {
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Truck,
  DollarSign,
  FileText,
  Clock,
} from "lucide-react";
import { ShippingTypeDialog } from "./shipping-types/ShippingTypeDialog";
import { ShippingTypesTable } from "./shipping-types/ShippingTypesTable";

// --- تعريف نوع البيانات ---
interface ShippingType {
  _id: string;
  name: string;
  adjustmentAmount: number;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  description?: string;
  isActive: boolean;
}

// --- بيانات الفورم المبدئية ---
const initialState = {
  name: "",
  adjustmentAmount: 0,
  minDeliveryDays: 2,
  maxDeliveryDays: 5,
  description: "",
};

export function ShippingTypeManagement() {
  const [types, setTypes] = useState<ShippingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // --- حالات لإدارة الـ Dialog ---
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<ShippingType | null>(null);
  const [formData, setFormData] = useState(initialState);

  // --- حالات لتأكيد الحذف ---
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<string | null>(null);

  // --- 1. جلب البيانات ---
  const fetchTypes = async (page = 1, limit = itemsPerPage) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/shipping-types?page=${page}&limit=${limit}`);
      const payload = res.data?.data || [];
      setTypes(Array.isArray(payload) ? payload : payload);
      setCurrentPage(res.data?.meta?.page || page);
      setTotalPages(res.data?.meta?.totalPages || 1);
      setTotalItems(res.data?.meta?.total || payload.length);
      setItemsPerPage(res.data?.meta?.limit || limit);
    } catch (err) {
      setError("فشل جلب أنواع الشحن.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes(currentPage, itemsPerPage);
  }, []);

  // --- 2. فتح الـ Dialog (إما للإضافة أو التعديل) ---
  const handleOpenDialog = (type: ShippingType | null = null) => {
    setError(null);
    setSuccess(null);
    if (type) {
      // وضع التعديل
      setEditingType(type);
      setFormData({
        name: type.name,
        adjustmentAmount: type.adjustmentAmount,
        minDeliveryDays: type.minDeliveryDays || 2,
        maxDeliveryDays: type.maxDeliveryDays || 5,
        description: type.description || "",
      });
    } else {
      // وضع الإضافة
      setEditingType(null);
      setFormData(initialState);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingType(null);
  };

  // --- 3. حفظ التغييرات (إضافة أو تعديل) ---
  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // تحويل القيم إلى أرقام قبل الإرسال
      const minDays = Number(formData.minDeliveryDays);
      const maxDays = Number(formData.maxDeliveryDays);
      
      // التحقق من صحة القيم قبل الإرسال
      if (maxDays < minDays) {
        setError("الحد الأقصى للأيام يجب أن يكون أكبر من أو يساوي الحد الأدنى");
        setLoading(false);
        return;
      }
      
      const dataToSend = {
        name: formData.name,
        adjustmentAmount: Number(formData.adjustmentAmount),
        minDeliveryDays: minDays,
        maxDeliveryDays: maxDays,
        description: formData.description,
      };
      
      console.log("📤 Sending data:", dataToSend);
      console.log("📤 Form data before conversion:", formData);
      
      if (editingType) {
        // --- تحديث (PUT) ---
        const res = await api.put(
          `/api/shipping-types/${editingType._id}`,
          dataToSend
        );
        // تحديث العنصر في القائمة محلياً
        setTypes(
          types.map((t) => (t._id === editingType._id ? res.data.data : t))
        );
        setSuccess("تم تحديث النوع بنجاح");
      } else {
        // --- إضافة (POST) ---
        const res = await api.post("/api/shipping-types", dataToSend);
        // إضافة العنصر الجديد للقائمة محلياً
        setTypes([...types, res.data.data]);
        setSuccess("تم إضافة النوع بنجاح");
      }
      handleCloseDialog();
    } catch (err) {
      const apiError = err as ApiError;
      console.error("❌ Save error:", err);
      console.error("❌ Response data:", apiError.response?.data);
      setError(apiError.response?.data?.message || "حدث خطأ أثناء الحفظ");
    } finally {
      setLoading(false);
    }
  };

  // --- 4. تفعيل / تعطيل (Toggle) ---
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    // تحديث الواجهة أولاً (Optimistic Update)
    setTypes(
      (
        prevTypes // <-- بدلاً من (types)
      ) =>
        prevTypes.map((t) =>
          t._id === id ? { ...t, isActive: !currentStatus } : t
        )
    );

    try {
      await api.patch(`/api/shipping-types/toggle/${id}`);
    } catch (err) {
      // إعادة الحالة عند الفشل
      setTypes(
        (
          prevTypes // <-- بدلاً من (types)
        ) =>
          prevTypes.map((t) =>
            t._id === id ? { ...t, isActive: currentStatus } : t
          )
      );
      setError("فشل تحديث الحالة. يرجى المحاولة مرة أخرى.");
    }
  };

  // --- 5. الحذف ---
  const openDeleteConfirm = (id: string) => {
    setTypeToDelete(id);
    setIsDeleteAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!typeToDelete) return;

    setLoading(true);
    try {
      await api.delete(`/api/shipping-types/${typeToDelete}`);
      setTypes(types.filter((t) => t._id !== typeToDelete));
      setSuccess("تم الحذف بنجاح");
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || "فشل الحذف");
    } finally {
      setLoading(false);
      setIsDeleteAlertOpen(false);
      setTypeToDelete(null);
    }
  };

  // --- دالة مساعدة لتنسيق السعر ---
  const formatAdjustment = (amount: number) => {
    if (amount > 0) {
      return (
        <Badge variant="destructive" className="text-xs text-black">
          +{amount.toFixed(2)} جنيه
        </Badge>
      );
    }
    if (amount < 0) {
      return (
        <Badge variant="default" className="text-xs bg-green-600">
          {amount.toFixed(2)} جنيه
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="text-xs">
        مجاني
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* --- العنوان --- */}
      <div>
        <h1>إدارة أنواع الشحن</h1>
        <p className="text-muted-foreground">
          إضافة وتعديل أنواع الشحن (عادي، سريع، إلخ) وقيمة التعديل الخاصة بها
        </p>
      </div>

      {/* --- رسائل الخطأ والنجاح --- */}
      {success && (
        <Alert
          variant="default"
          className="bg-green-50 border-green-200 text-green-800"
        >
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>نجاح</AlertTitle>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>خطأ</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* --- جدول العرض --- */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <Truck className="h-5 w-5 ml-2" />
              أنواع الشحن الحالية
            </CardTitle>
            <CardDescription>
              عرض وتعديل الأنواع المتاحة في النظام
            </CardDescription>
          </div>
          <Button onClick={() => handleOpenDialog(null)}>
            <Plus className="h-4 w-4 mr-2" />
            إضافة نوع جديد
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
          <ShippingTypesTable
            types={types}
            loading={loading}
            formatAdjustment={formatAdjustment}
            onEdit={handleOpenDialog}
            onToggleStatus={handleToggleStatus}
            onDelete={openDeleteConfirm}
          />
          </div>
        </CardContent>
        <div className="p-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => {
              setCurrentPage(p);
              fetchTypes(p, itemsPerPage);
            }}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
            onItemsPerPageChange={(n) => {
              setItemsPerPage(n);
              setCurrentPage(1);
              fetchTypes(1, n);
            }}
          />
        </div>
      </Card>

      {/* --- Dialog للإضافة والتعديل --- */}
      <ShippingTypeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingType={editingType}
        formData={formData}
        setFormData={setFormData}
        onSave={handleSave}
        onClose={handleCloseDialog}
      />

      {/* --- AlertDialog لتأكيد الحذف --- */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent  className="bg-background"  dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground text-right">هل أنت متأكد؟</AlertDialogTitle>
            <AlertDialogDescription className='text-right text-primary'>
              هل تريد بالتأكيد حذف نوع الشحن هذا؟ لا يمكن التراجع عن هذا
              الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
              disabled={loading}
            >
              {loading ? "جاري الحذف..." : "حذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

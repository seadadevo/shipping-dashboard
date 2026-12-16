import { orderTypes } from "./constants";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Select } from "../../../ui/select";
import { SelectContent } from "../../../ui/select";
import { SelectItem } from "../../../ui/select";
import { SelectTrigger } from "../../../ui/select";
import { SelectValue } from "../../../ui/select";
import { UserIcon } from "lucide-react";

interface CustomerInfoCardProps {
  formData: any;
  handleInputChange: any;
}

export function CustomerInfoCard({
  formData,
  handleInputChange
}: CustomerInfoCardProps) {
  return (
<Card className="shadow-sm">
    <CardHeader className="bg-secondary border-b pb-4 mb-4">
        <CardTitle className='flex items-center text-lg'><UserIcon className='h-5 w-5 mx-2 text-blue-600'/>  معلومات العميل (المستلم)</CardTitle>
    </CardHeader>
    <CardContent className='space-y-5'>
        <div className='grid gap-6 md:grid-cols-2'>
            <div className='space-y-2'>
                <Label className="text-base">نوع الطلب <span className="text-red-500">*</span></Label>
                <Select value={formData.type} onValueChange={(v) => handleInputChange('type', v)} dir="rtl">
                    <SelectTrigger className="h-11"><SelectValue placeholder="اختر نوع الطلب" /></SelectTrigger>
                    <SelectContent className='bg-background'>{orderTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className='space-y-2'>
                <Label className="text-base">اسم العميل (المستلم) <span className="text-red-500">*</span></Label>
                <Input 
                    value={formData.customerName} 
                    onChange={(e)=>handleInputChange('customerName', e.target.value)} 
                    className='text-right h-11' 
                    placeholder='مثال: محمد أحمد محمود'
                />
            </div>
        </div>
        <div className='grid gap-6 md:grid-cols-3'>
            <div className='space-y-2'>
                <Label className="text-base">رقم الهاتف <span className="text-red-500">*</span></Label>
                <Input 
                    value={formData.phone} 
                    onChange={(e)=>handleInputChange('phone', e.target.value)} 
                    className='text-right h-11' 
                    placeholder='010xxxxxxxxx'
                />
            </div>
            <div className='space-y-2'>
                <Label className="text-base">رقم هاتف 2 (اختياري)</Label>
                <Input 
                    value={formData.phone2} 
                    onChange={(e)=>handleInputChange('phone2', e.target.value)} 
                    className='text-right h-11' 
                    placeholder='011xxxxxxxxx'
                />
            </div>
            <div className='space-y-2'>
                <Label className="text-base">البريد الإلكتروني (اختياري)</Label>
                <Input 
                    value={formData.email} 
                    onChange={(e)=>handleInputChange('email', e.target.value)} 
                    className='text-right h-11' 
                    placeholder='client@example.com'
                />
            </div>
        </div>
    </CardContent>
</Card>
  );
}

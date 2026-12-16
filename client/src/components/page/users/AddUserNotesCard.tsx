import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import type { AddUserType } from "../../../hooks/useAddUserForm";

interface AddUserNotesCardProps {
  userType: AddUserType;
}

export function AddUserNotesCard({ userType }: AddUserNotesCardProps) {
  return (
      <Card className="border-s-4 border-warning/60 bg-warning/5 shadow-sm">
        <CardHeader>
          <CardTitle className="text-foreground text-lg">
            ملاحظات هامة قبل الحفظ
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          <ul className="list-disc list-inside space-y-2 text-sm pr-4">
            <li>
              تأكد من صحة البريد الإلكتروني حيث سيتم إرسال تفاصيل الحساب إليه.
            </li>
            <li>كلمة المرور يجب أن تكون قوية وتحتوي على أحرف وأرقام ورموز.</li>
            <li>رقم الهاتف مطلوب للتواصل وإرسال الإشعارات.</li>
            {userType === "merchant" && (
              <>
                <hr className="my-3 border-orange-200" />
                <li>
                  **تكلفة الاستلام الخاص:** ستُطبق على جميع طلبات هذا التاجر
                  بدلاً من التكلفة العامة.
                </li>
                <li>
                  **نسبة تحمل الرفض:** تحدد النسبة المئوية للتكلفة التي يتحملها
                  التاجر عند رفض العميل للطلب.
                </li>
              </>
            )}
          </ul>
        </CardContent>
      </Card>
  );
}

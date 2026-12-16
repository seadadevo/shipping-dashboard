import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import type { User } from "../../../types";

interface UserStatsCardsProps {
  allUsers: User[];
  statsLoading: boolean;
}

export function UserStatsCards({ allUsers, statsLoading }: UserStatsCardsProps) {
  return (
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي المستخدمين
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                allUsers.length
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">المديرين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="num text-2xl font-bold text-foreground">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              ) : (
                allUsers.filter((user) => user.userType === "admin").length
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">العمال</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="num text-2xl font-bold text-foreground">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              ) : (
                allUsers.filter((user) => user.userType === "employee").length
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">التجار</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="num text-2xl font-bold text-foreground">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              ) : (
                allUsers.filter((user) => user.userType === "merchant").length
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              مندوبي التوصيل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="num text-2xl font-bold text-foreground">
              {statsLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-green-600" />
              ) : (
                allUsers.filter((user) => user.userType === "courier").length
              )}
            </div>
          </CardContent>
        </Card>
      </div>
  );
}

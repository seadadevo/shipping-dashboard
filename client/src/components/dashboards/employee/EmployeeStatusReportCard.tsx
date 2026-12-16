import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";

export interface StatusSummary {
  id: string;
  name: string;
  count: number;
  icon: any;
  color: string;
  iconColor: string;
}

interface EmployeeStatusReportCardProps {
  orderStatuses: StatusSummary[];
}

export function EmployeeStatusReportCard({
  orderStatuses,
}: EmployeeStatusReportCardProps) {
  return (
      <Card>
        <CardHeader>
          <CardTitle>تقرير حالات الطلبات</CardTitle>
          <CardDescription>
            عرض تفصيلي لجميع حالات الطلبات الحالية في النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {orderStatuses.map((status) => {
              const Icon = status.icon;
              return (
                <div
                  key={status.id}
                  className="rounded-[12px] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-muted-foreground">{status.name}</p>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-[8px] bg-muted ${status.iconColor}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="num mt-3 text-[24px] font-bold leading-none text-foreground">{status.count}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
  );
}

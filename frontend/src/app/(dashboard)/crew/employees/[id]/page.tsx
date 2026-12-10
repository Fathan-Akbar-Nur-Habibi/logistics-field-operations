import Link from "next/link";
import { EmployeeDetail } from "@/features/crew/components/employee-detail";

interface EmployeeDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EmployeeDetailPage({
  params,
}: EmployeeDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Employee Detail
          </h1>

          <p className="text-muted-foreground">
            View detailed employee information and employment status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/crew/employees"
            className="inline-flex w-fit items-center rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Back to Employees
          </Link>

          <Link
            href={`/crew/employees/${id}/edit`}
            className="inline-flex w-fit items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Edit Employee
          </Link>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <EmployeeDetail employeeId={id} />
      </div>
    </div>
  );
}

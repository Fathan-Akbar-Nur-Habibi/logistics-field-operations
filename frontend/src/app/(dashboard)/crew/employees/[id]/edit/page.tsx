import Link from "next/link";
import { EditEmployeeForm } from "@/features/crew/components/edit-employee-form";

interface EditEmployeePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditEmployeePage({
  params,
}: EditEmployeePageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Edit Employee
          </h1>

          <p className="text-muted-foreground">
            Update employee information and employment status.
          </p>
        </div>

        <Link
          href="/crew/employees"
          className="inline-flex w-fit items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Back to Employees
        </Link>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <EditEmployeeForm employeeId={id} />
      </div>
    </div>
  );
}

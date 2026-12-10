import Link from "next/link";
import { EmployeeForm } from "@/features/crew/components/employee-form";

export default function CreateEmployeePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Create Employee
          </h1>
          <p className="text-muted-foreground">
            Add a new employee to the crew directory.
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
        <EmployeeForm />
      </div>
    </div>
  );
}
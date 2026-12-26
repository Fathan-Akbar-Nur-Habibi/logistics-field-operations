import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EmployeeTable } from "@/features/crew/components/employee-table";

export default function EmployeesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Crew Management
          </h1>

          <p className="text-muted-foreground">
            Manage employee information and crew availability
            for field operations.
          </p>
        </div>

        <Link
          href="/crew"
          className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Crew & Field Operations
        </Link>
      </div>

      <EmployeeTable />
    </div>
  );
}

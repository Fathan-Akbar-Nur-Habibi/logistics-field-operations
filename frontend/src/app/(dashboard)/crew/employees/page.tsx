import { EmployeeTable } from "@/features/crew/components/employee-table";

export default function EmployeesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Crew Management
        </h1>

        <p className="text-muted-foreground">
          Manage employee information and crew availability
          for field operations.
        </p>
      </div>

      <EmployeeTable />
    </div>
  );
}

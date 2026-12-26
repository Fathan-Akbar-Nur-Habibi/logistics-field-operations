import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FieldAssignmentTable } from "@/features/crew/components/field-assignment-table";

export default function FieldAssignmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Field Assignment
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage field assignments, operational locations, schedules, and assignment priorities.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/crew"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Crew & Field Operations
          </Link>

          <Link
            href="/crew/field-assignments/create"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Create Assignment
          </Link>
        </div>
      </div>

      <FieldAssignmentTable />
    </div>
  );
}

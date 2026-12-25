import Link from "next/link";
import { FieldAssignmentCreateForm } from "@/features/crew/components/field-assignment-create-form";

export default function CreateFieldAssignmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Create Field Assignment
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a new field assignment for your operational activities.
          </p>
        </div>

        <Link
          href="/crew/field-assignments"
          className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
        >
          Back to Field Assignments
        </Link>
      </div>

      <FieldAssignmentCreateForm />
    </div>
  );
}

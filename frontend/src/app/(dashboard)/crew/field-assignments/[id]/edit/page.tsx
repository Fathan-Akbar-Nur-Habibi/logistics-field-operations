"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FieldAssignmentEditForm } from "@/features/crew/components/field-assignment-edit-form";
import { useFieldAssignment } from "@/features/crew/hooks/use-field-assignments";

export default function EditFieldAssignmentPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const {
    data: assignment,
    isLoading,
    isError,
    error,
    refetch,
  } = useFieldAssignment(id);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Loading field assignment...
      </div>
    );
  }

  if (isError || !assignment) {
    return (
      <div className="space-y-4 rounded-lg border bg-card p-8 text-center">
        <p className="text-sm text-red-600">
          {error instanceof Error
            ? error.message
            : "Field assignment not found."}
        </p>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
          >
            Try Again
          </button>

          <Link
            href="/crew/field-assignments"
            className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
          >
            Back to Field Assignments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Edit Field Assignment
        </h1>
        <p className="text-sm text-muted-foreground">
          Update assignment {assignment.assignmentNumber}.
        </p>
      </div>

      <FieldAssignmentEditForm
        key={assignment.id}
        assignment={assignment}
      />
    </div>
  );
}

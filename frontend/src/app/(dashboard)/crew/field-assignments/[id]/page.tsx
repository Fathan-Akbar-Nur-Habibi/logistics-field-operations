"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useFieldAssignment } from "@/features/crew/hooks/use-field-assignments";
import { FieldAssignmentMemberForm } from "@/features/crew/components/field-assignment-member-form";
import { FieldAssignmentMemberActions } from "@/features/crew/components/field-assignment-member-actions";
import { FieldAssignmentStatusSelector } from "@/features/crew/components/field-assignment-status-selector";
import { FieldAssignmentProgress } from "@/features/crew/components/field-assignment-progress";
import { FieldAssignmentMemberSummary } from "@/features/crew/components/field-assignment-member-summary";
import { FieldAssignmentDetailSkeleton } from "@/features/crew/components/field-assignment-skeleton";

function formatDateTime(value: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


function getPriorityStyle(priority: string) {
  switch (priority.toUpperCase()) {
    case "URGENT":
      return "bg-purple-100 text-purple-700 ring-1 ring-purple-200";
    case "HIGH":
      return "bg-red-100 text-red-700 ring-1 ring-red-200";
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200";
    case "LOW":
      return "bg-green-100 text-green-700 ring-1 ring-green-200";
    default:
      return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  }
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "PLANNED":
      return "bg-blue-100 text-blue-700 ring-1 ring-blue-200";
    case "IN_PROGRESS":
      return "bg-amber-100 text-amber-700 ring-1 ring-amber-200";
    case "COMPLETED":
      return "bg-green-100 text-green-700 ring-1 ring-green-200";
    case "CANCELLED":
      return "bg-red-100 text-red-700 ring-1 ring-red-200";
    default:
      return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  }
}

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}


function getMemberStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "CHECKED_IN":
      return "bg-green-100 text-green-700";
    case "CHECKED_OUT":
      return "bg-blue-100 text-blue-700";
    case "ASSIGNED":
      return "bg-yellow-100 text-yellow-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="wrap-break-word text-sm font-medium">{value || "-"}</p>
    </div>
  );
}

export default function FieldAssignmentDetailPage() {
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
  return <FieldAssignmentDetailSkeleton />;
  }

  if (isError || !assignment) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-10 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
        <span className="text-2xl font-bold text-red-600">!</span>
      </div>

      <div>
        <h2 className="text-lg font-semibold">
          Unable to Load Field Assignment
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Field assignment not found or an unexpected error occurred."}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Try Again
        </button>

        <Link
          href="/crew/field-assignments"
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Back to List
        </Link>
      </div>
    </div>
  );
}

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Field Assignment Detail
          </h1>
          <p className="text-sm text-muted-foreground">
            Assignment {assignment.assignmentNumber}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/crew/field-assignments"
            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
          >
            Back to List
          </Link>

          <Link
            href={`/crew/field-assignments/${assignment.id}/edit`}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Edit Assignment
          </Link>
        </div>
      </div>

      {/* Assignment Overview */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Assignment Number
            </p>
            <h2 className="mt-1 text-xl font-semibold">
              {assignment.assignmentNumber}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {assignment.title}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                assignment.status
              )}`}
            >
              {formatStatus(assignment.status)}
            </span>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getPriorityStyle(
                assignment.priority
              )}`}
            >
              {formatStatus(assignment.priority)} Priority
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label="Assignment Title"
            value={assignment.title}
          />

          <InfoItem
            label="Location"
            value={`${assignment.locationName} (${assignment.locationCode})`}
          />

          <InfoItem
            label="Priority"
            value={assignment.priority}
          />

          <InfoItem
            label="Start Date"
            value={formatDateTime(assignment.startDate)}
          />

          <InfoItem
            label="End Date"
            value={formatDateTime(assignment.endDate)}
          />

          <InfoItem
            label="Status"
            value={assignment.status.replaceAll("_", " ")}
          />

          <InfoItem
            label="Created At"
            value={formatDateTime(assignment.createdAt)}
          />

          <InfoItem
            label="Updated At"
            value={formatDateTime(assignment.updatedAt)}
          />

          <InfoItem
            label="Total Members"
            value={String(assignment.members?.length ?? 0)}
          />

          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
            <p className="text-sm text-muted-foreground">Description</p>
            <p className="whitespace-pre-wrap text-sm">
              {assignment.description || "-"}
            </p>
          </div>
        </div>
      </div>
      {/* Assignment Progress */}
      <FieldAssignmentProgress members={assignment.members ?? []} />
      {/* Member Summary & Attendance */}
      <FieldAssignmentMemberSummary members={assignment.members ?? []}/>
      {/* Assignment Status Management */}
      <FieldAssignmentStatusSelector
        assignmentId={assignment.id}
        currentStatus={assignment.status}
      />
      {/* Add Assignment Member */}
      {!["COMPLETED", "CANCELLED"].includes(
        assignment.status.toUpperCase()
      ) && (
        <FieldAssignmentMemberForm assignmentId={assignment.id} />
      )}
      {/* Assigned Members */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="border-b p-5">
          <h2 className="text-lg font-semibold">Assigned Members</h2>
          <p className="text-sm text-muted-foreground">
            Employees assigned to this field assignment.
          </p>
        </div>

        {!assignment.members || assignment.members.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <span className="text-2xl">👥</span>
          </div>
          <div>
            <h3 className="font-semibold">No Members Assigned</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              No employees have been assigned to this field assignment yet.
            </p>
          </div>
        {!["COMPLETED", "CANCELLED"].includes(
            assignment.status.toUpperCase()
        ) && (
            <p className="text-xs text-muted-foreground">
              Use the Add Assignment Member section to assign employees.
            </p>
          )}
        </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b text-left">
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Employee Number
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Employee Name
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Responsibility
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Check-in Time
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Check-out Time
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium"> 
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {assignment.members.map((member) => (
                  <tr
                    key={member.id}
                    className="border-b last:border-0 hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {member.employeeNumber}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {member.employeeName}
                    </td>

                    <td className="px-4 py-3">
                      {member.responsibility || "-"}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getMemberStatusStyle(
                          member.status
                        )}`}
                      >
                        {member.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDateTime(member.checkInTime)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDateTime(member.checkOutTime)}
                    </td>
                    <td className="px-4 py-3">
                      <FieldAssignmentMemberActions
                        assignmentId={assignment.id}
                        memberId={member.id}
                        checkInTime={member.checkInTime}
                        checkOutTime={member.checkOutTime}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

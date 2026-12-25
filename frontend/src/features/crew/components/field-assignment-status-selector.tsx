"use client";
import { useState } from "react";
import { useUpdateFieldAssignmentStatus } from "../hooks/use-update-field-assignment-status";
import { ApiError } from "@/lib/api/api-client";

interface FieldAssignmentStatusSelectorProps {
  assignmentId: string;
  currentStatus: string;
}

const STATUS_OPTIONS = [
  { value: "PLANNED", label: "Planned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function FieldAssignmentStatusSelector({
  assignmentId,
  currentStatus,
}: FieldAssignmentStatusSelectorProps) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const updateStatus = useUpdateFieldAssignmentStatus();
  const normalizedStatus = currentStatus.toUpperCase();
  const handleUpdateStatus = () => {
    if (
      !selectedStatus ||
      selectedStatus === normalizedStatus ||
      updateStatus.isPending
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to change assignment status from ${normalizedStatus} to ${selectedStatus}?`
    );

    if (!confirmed) return;

    updateStatus.mutate(
      {
        assignmentId,
        payload: {
          status: selectedStatus,
        },
      },
      {
        onSuccess: () => {
          setSelectedStatus(selectedStatus);
        },
      }
    );
  };

  const isFinalStatus = ["COMPLETED", "CANCELLED"].includes(
    normalizedStatus
  );

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">
          Assignment Status Management
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Update the current status of this field assignment.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="assignment-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            New Status
          </label>

          <select
            id="assignment-status"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            disabled={isFinalStatus || updateStatus.isPending}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleUpdateStatus}
          disabled={
            isFinalStatus ||
            selectedStatus === normalizedStatus ||
            updateStatus.isPending
          }
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {updateStatus.isPending ? "Updating..." : "Update Status"}
        </button>
      </div>

      {isFinalStatus && (
        <p className="text-xs text-amber-600">
          This assignment has a final status and can no longer be updated.
        </p>
      )}

      {updateStatus.isSuccess && (
        <p className="text-xs text-green-600">
          Assignment status updated successfully.
        </p>
      )}

      {updateStatus.isError && (
        <p className="text-xs text-red-600">
          {updateStatus.error instanceof ApiError
            ? updateStatus.error.message
            : "Failed to update assignment status."}
        </p>
      )}
    </div>
  );
}

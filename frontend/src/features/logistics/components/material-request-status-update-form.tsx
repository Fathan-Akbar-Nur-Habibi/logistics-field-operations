"use client";
import { useState } from "react";
import type { FormEvent } from "react";

import { useUpdateMaterialRequestStatus } from "../hooks/use-material-requests";

interface MaterialRequestStatusUpdateFormProps {
  id: string;
  currentStatus: string;
}

const STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["REJECTED", "CANCELLED"],
  APPROVED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: [],
};

export function MaterialRequestStatusUpdateForm({
  id,
  currentStatus,
}: MaterialRequestStatusUpdateFormProps) {
  const availableStatuses = STATUS_TRANSITIONS[currentStatus] ?? [];

  const updateStatusMutation = useUpdateMaterialRequestStatus(id);

  const [selectedStatus, setSelectedStatus] = useState(
    availableStatuses[0] ?? ""
  );

  const [notes, setNotes] = useState("");

  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!selectedStatus || !availableStatuses.includes(selectedStatus)) {
      setValidationError("Please select a valid status.");
      return;
    }

    try {
      await updateStatusMutation.mutateAsync({
        status: selectedStatus,
        notes: notes.trim() || null,
      });

      setNotes("");
    } catch {
      // API error is displayed below.
    }
  }

  if (availableStatuses.length === 0) {
    return null;
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-gray-900">
          Update Material Request Status
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Current status:{" "}
          <span className="font-semibold text-gray-700">
            {currentStatus}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="material-request-status"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            New Status
          </label>

          <select
            id="material-request-status"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="material-request-status-notes"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Notes
          </label>

          <textarea
            id="material-request-status-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Enter status update notes (optional)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {notes.length}/1000 characters
          </p>
        </div>

        {(validationError || updateStatusMutation.isError) && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {validationError ||
              (updateStatusMutation.error instanceof Error
                ? updateStatusMutation.error.message
                : "Failed to update material request status. Please try again.")}
          </div>
        )}

        {updateStatusMutation.isSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            Material request status updated successfully.
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updateStatusMutation.isPending}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateStatusMutation.isPending
              ? "Updating..."
              : "Update Status"}
          </button>
        </div>
      </form>
    </section>
  );
}

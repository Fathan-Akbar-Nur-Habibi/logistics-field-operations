"use client";

import { useState } from "react";
import { useUpdateMaintenanceWorkOrderStatus } from "../hooks/use-maintenance";
import type {
  MaintenanceWorkOrder,
  MaintenanceWorkOrderStatus,
} from "../types/maintenance";

interface MaintenanceWorkOrderStatusUpdateProps {
  workOrder: MaintenanceWorkOrder;
  onUpdated: () => void;
}

export function MaintenanceWorkOrderStatusUpdate({
  workOrder,
  onUpdated,
}: MaintenanceWorkOrderStatusUpdateProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<"IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "">("");

  const updateMutation = useUpdateMaintenanceWorkOrderStatus();

  const currentStatus = workOrder.status;

  const isTerminal =
    currentStatus === "COMPLETED" ||
    currentStatus === "CANCELLED";

  const availableStatuses: MaintenanceWorkOrderStatus[] =
    currentStatus === "OPEN"
      ? ["IN_PROGRESS", "CANCELLED"]
      : currentStatus === "IN_PROGRESS"
        ? ["COMPLETED", "CANCELLED"]
        : [];

  async function handleUpdate() {
    if (!selectedStatus) return;

    try {
      await updateMutation.mutateAsync({
        id: workOrder.id,
        request: {
          status: selectedStatus,
        },
      });

      setSelectedStatus("");
      onUpdated();
    } catch {
      // Error display updateMutation.error.
    }
  }

  if (isTerminal) {
    return (
      <section className="rounded-lg border bg-white p-6">
        <h3 className="text-base font-semibold text-gray-900">
          Work Order Status
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          This work order has reached its final status and cannot
          be changed anymore.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-lg border bg-white p-6">
      <div>
        <h3 className="text-base font-semibold text-gray-900">
          Update Work Order Status
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Current Status:{" "}
          <span className="font-semibold text-gray-900">
            {currentStatus.replace("_", " ")}
          </span>
        </p>
      </div>

      {updateMutation.isError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {updateMutation.error instanceof Error
            ? updateMutation.error.message
            : "Failed to update work order status."}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label
            htmlFor="work-order-new-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            New Status
          </label>

          <select
            id="work-order-new-status"
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(
                event.target.value as
                  | "IN_PROGRESS"
                  | "COMPLETED"
                  | "CANCELLED"
                  | ""
              )
            }
            disabled={updateMutation.isPending}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
          >
            <option value="">Select New Status</option>

            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={handleUpdate}
            disabled={
              !selectedStatus ||
              updateMutation.isPending
            }
            className="w-full rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {updateMutation.isPending
              ? "Updating..."
              : "Update Status"}
          </button>
        </div>
      </div>

      {selectedStatus === "COMPLETED" && (
        <p className="text-sm text-amber-700">
          Make sure at least one Maintenance Record has been
          created before completing this work order.
        </p>
      )}

      {selectedStatus === "CANCELLED" && (
        <p className="text-sm text-gray-500">
          Cancelling this work order is a final action and
          cannot be reversed.
        </p>
      )}
    </section>
  );
}

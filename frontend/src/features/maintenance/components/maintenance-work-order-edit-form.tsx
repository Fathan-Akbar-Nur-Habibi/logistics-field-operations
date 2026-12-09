"use client";
import { useState, type FormEvent } from "react";
import { useUpdateMaintenanceWorkOrder } from "../hooks/use-maintenance";
import type {
  MaintenanceWorkOrder,
  MaintenanceType,
  MaintenancePriority,
  UpdateMaintenanceWorkOrderRequest,
} from "../types/maintenance";

interface MaintenanceWorkOrderEditFormProps {
  workOrder: MaintenanceWorkOrder;
  onClose: () => void;
  onUpdated: () => void;
}

export function MaintenanceWorkOrderEditForm({
  workOrder,
  onClose,
  onUpdated,
}: MaintenanceWorkOrderEditFormProps) {
  const [maintenanceType, setMaintenanceType] =
    useState<MaintenanceType>(workOrder.maintenanceType);

  const [title, setTitle] = useState(workOrder.title);
  const [description, setDescription] = useState(workOrder.description ?? "");
  const [scheduledDate, setScheduledDate] = useState(workOrder.scheduledDate.slice(0, 10)
  );

  const [priority, setPriority] = useState<MaintenancePriority>(workOrder.priority);
  const [estimatedCost, setEstimatedCost] = useState(workOrder.estimatedCost === null
      ? "": String(workOrder.estimatedCost)
  );

  const [assignedToEmployeeId, setAssignedToEmployeeId] = useState(workOrder.assignedToEmployeeId ?? "");
  const updateMutation = useUpdateMaintenanceWorkOrder();
  const isSubmitting = updateMutation.isPending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {event.preventDefault();
    if (title.trim().length < 3) return;
    if (description.trim().length < 3) return;

    const request: UpdateMaintenanceWorkOrderRequest = {
      maintenanceType,
      title: title.trim(),
      description: description.trim(),
      scheduledDate,
      priority,
      estimatedCost:
        estimatedCost.trim() === ""
          ? null
          : Number(estimatedCost),
      assignedToEmployeeId:
        assignedToEmployeeId.trim() || null,
    };

    try {
      await updateMutation.mutateAsync({
        id: workOrder.id,
        request,
      });

      onUpdated();
    } catch {
      // Error display via updateMutation.error.
    }
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Edit Maintenance Work Order
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {workOrder.workOrderNumber}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-md px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 disabled:opacity-50"
        >
          Close
        </button>
      </div>

      {updateMutation.isError && (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {updateMutation.error instanceof Error
            ? updateMutation.error.message
            : "Failed to update maintenance work order."}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Maintenance Type */}
          <div>
            <label
              htmlFor="edit-maintenance-type"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Maintenance Type *
            </label>

            <select
              id="edit-maintenance-type"
              value={maintenanceType}
              onChange={(event) =>
                setMaintenanceType(
                  event.target.value as MaintenanceType
                )
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              <option value="PREVENTIVE">Preventive</option>
              <option value="CORRECTIVE">Corrective</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label
              htmlFor="edit-priority"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Priority *
            </label>

            <select
              id="edit-priority"
              value={priority}
              onChange={(event) =>
                setPriority(
                  event.target.value as MaintenancePriority
                )
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          {/* Title */}
          <div className="md:col-span-2">
            <label
              htmlFor="edit-work-order-title"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Work Order Title *
            </label>

            <input
              id="edit-work-order-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={3}
              maxLength={200}
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label
              htmlFor="edit-work-order-description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description *
            </label>

            <textarea
              id="edit-work-order-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              minLength={3}
              maxLength={2000}
              rows={4}
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Scheduled Date */}
          <div>
            <label
              htmlFor="edit-scheduled-date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Scheduled Date *
            </label>

            <input
              id="edit-scheduled-date"
              type="date"
              value={scheduledDate}
              onChange={(event) =>
                setScheduledDate(event.target.value)
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Estimated Cost */}
          <div>
            <label
              htmlFor="edit-estimated-cost"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Estimated Cost (IDR)
            </label>

            <input
              id="edit-estimated-cost"
              type="number"
              value={estimatedCost}
              onChange={(event) =>
                setEstimatedCost(event.target.value)
              }
              min="0"
              step="0.01"
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Assigned Employee */}
          <div className="md:col-span-2">
            <label
              htmlFor="edit-assigned-employee"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Assigned Employee ID
            </label>

            <input
              id="edit-assigned-employee"
              type="text"
              value={assignedToEmployeeId}
              onChange={(event) =>
                setAssignedToEmployeeId(event.target.value)
              }
              placeholder="Optional employee ID"
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

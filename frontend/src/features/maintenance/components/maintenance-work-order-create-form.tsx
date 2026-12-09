"use client";
import { useState, type FormEvent } from "react";
import {useCreateMaintenanceWorkOrder,useMaintenancePlans,} from "../hooks/use-maintenance";
import { useAssets } from "@/features/assets/hooks/use-assets";
import type {
  CreateMaintenanceWorkOrderRequest,
  MaintenancePriority,
  MaintenanceType,
} from "../types/maintenance";

interface MaintenanceWorkOrderCreateFormProps {
  onClose: () => void;
  onCreated: () => void;
}

export function MaintenanceWorkOrderCreateForm({
  onClose,
  onCreated,
}: MaintenanceWorkOrderCreateFormProps) {
  const [assetId, setAssetId] = useState("");
  const [maintenancePlanId, setMaintenancePlanId] = useState("");
  const [maintenanceType, setMaintenanceType] =
    useState<MaintenanceType>("PREVENTIVE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [priority, setPriority] =
    useState<MaintenancePriority>("MEDIUM");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [assignedToEmployeeId, setAssignedToEmployeeId] =
    useState("");

  // Assets query
  const {
    data: assetPage,
    isLoading: isAssetsLoading,
    isError: isAssetsError,
  } = useAssets({
    pageNumber: 1,
    pageSize: 100,
  });

  // Maintenance Plans query
  const {
    data: plans,
    isLoading: isPlansLoading,
    isError: isPlansError,
  } = useMaintenancePlans();

  // Create mutation
  const createMutation = useCreateMaintenanceWorkOrder();

  const assets = assetPage?.items ?? [];

  const activePlans = plans?.filter((plan) => plan.isActive) ?? [];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const request: CreateMaintenanceWorkOrderRequest = {
      assetId,
      maintenancePlanId: maintenancePlanId || null,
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
      await createMutation.mutateAsync(request);
      onCreated();
    } catch {
      // Error ditampilkan melalui createMutation.error.
    }
  }

  const isSubmitting = createMutation.isPending;

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Create Maintenance Work Order
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Create a new preventive or corrective maintenance task.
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

      {/* Error Message */}
      {createMutation.isError && (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {createMutation.error instanceof Error
            ? createMutation.error.message
            : "Failed to create maintenance work order."}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Asset */}
          <div>
            <label
              htmlFor="work-order-create-asset"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Asset <span className="text-red-500">*</span>
            </label>

            <select
              id="work-order-create-asset"
              value={assetId}
              onChange={(event) => setAssetId(event.target.value)}
              required
              disabled={isAssetsLoading || isAssetsError || isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">
                {isAssetsLoading
                  ? "Loading assets..."
                  : isAssetsError
                    ? "Failed to load assets"
                    : "Select Asset"}
              </option>

              {assets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.assetCode} - {asset.name}
                </option>
              ))}
            </select>

            {isAssetsError && (
              <p className="mt-1 text-xs text-red-600">
                Unable to load assets. Please refresh and try again.
              </p>
            )}

            {!isAssetsLoading && !isAssetsError && assets.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                No assets available.
              </p>
            )}
          </div>

          {/* Maintenance Plan */}
          <div>
            <label
              htmlFor="work-order-create-plan"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Maintenance Plan
            </label>

            <select
              id="work-order-create-plan"
              value={maintenancePlanId}
              onChange={(event) =>
                setMaintenancePlanId(event.target.value)
              }
              disabled={isPlansLoading || isPlansError || isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">
                {isPlansLoading
                  ? "Loading plans..."
                  : isPlansError
                    ? "Failed to load plans"
                    : "No Maintenance Plan"}
              </option>

              {activePlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.planName} - {plan.assetCode}
                </option>
              ))}
            </select>

            {isPlansError && (
              <p className="mt-1 text-xs text-red-600">
                Unable to load maintenance plans.
              </p>
            )}
          </div>

          {/* Maintenance Type */}
          <div>
            <label
              htmlFor="work-order-create-type"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Maintenance Type <span className="text-red-500">*</span>
            </label>

            <select
              id="work-order-create-type"
              value={maintenanceType}
              onChange={(event) =>
                setMaintenanceType(event.target.value as MaintenanceType)
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="PREVENTIVE">Preventive</option>
              <option value="CORRECTIVE">Corrective</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label
              htmlFor="work-order-create-priority"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Priority <span className="text-red-500">*</span>
            </label>

            <select
              id="work-order-create-priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as MaintenancePriority)
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
              htmlFor="work-order-create-title"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Work Order Title <span className="text-red-500">*</span>
            </label>

            <input
              id="work-order-create-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Engine preventive maintenance"
              minLength={3}
              maxLength={200}
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-xs text-gray-500">
              Minimum 3 and maximum 200 characters.
            </p>
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label
              htmlFor="work-order-create-description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="work-order-create-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the maintenance work..."
              maxLength={2000}
              rows={4}
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Scheduled Date */}
          <div>
            <label
              htmlFor="work-order-create-date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Scheduled Date <span className="text-red-500">*</span>
            </label>

            <input
              id="work-order-create-date"
              type="date"
              value={scheduledDate}
              onChange={(event) =>
                setScheduledDate(event.target.value)
              }
              required
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Estimated Cost */}
          <div>
            <label
              htmlFor="work-order-create-cost"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Estimated Cost (IDR)
            </label>

            <input
              id="work-order-create-cost"
              type="number"
              value={estimatedCost}
              onChange={(event) =>
                setEstimatedCost(event.target.value)
              }
              placeholder="Example: 1500000"
              min="0"
              step="0.01"
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Assigned Employee ID */}
          <div className="md:col-span-2">
            <label
              htmlFor="work-order-create-employee"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Assigned Employee ID
            </label>

            <input
              id="work-order-create-employee"
              type="text"
              value={assignedToEmployeeId}
              onChange={(event) =>
                setAssignedToEmployeeId(event.target.value)
              }
              placeholder="Enter employee ID (optional)"
              disabled={isSubmitting}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-xs text-gray-500">
              Leave empty if no employee has been assigned.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              isAssetsLoading ||
              isAssetsError ||
              assets.length === 0
            }
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Creating..."
              : "Create Work Order"}
          </button>
        </div>
      </form>
    </div>
  );
}

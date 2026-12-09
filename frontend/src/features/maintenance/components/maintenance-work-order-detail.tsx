"use client";
import { useState } from "react";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useMaintenanceWorkOrder } from "../hooks/use-maintenance";
import type {
  MaintenancePriority,
  MaintenanceWorkOrderStatus,
} from "../types/maintenance";
import { MaintenanceWorkOrderStatusUpdate } from "./maintenance-work-order-status-update";
import { MaintenanceWorkOrderEditForm } from "./maintenance-work-order-edit-form";

interface MaintenanceWorkOrderDetailProps {
  id: string;
}

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

function formatDateTime(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatCurrency(value: number | null) {
  if (value === null || value === undefined) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getStatusClass(status: MaintenanceWorkOrderStatus) {
  switch (status) {
    case "OPEN":
      return "bg-blue-100 text-blue-700";
    case "IN_PROGRESS":
      return "bg-yellow-100 text-yellow-700";
    case "COMPLETED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getPriorityClass(priority: MaintenancePriority) {
  switch (priority) {
    case "LOW":
      return "bg-gray-100 text-gray-700";
    case "MEDIUM":
      return "bg-blue-100 text-blue-700";
    case "HIGH":
      return "bg-orange-100 text-orange-700";
    case "CRITICAL":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-500">{label}</p>

      <p className="wrap-break-word text-sm font-medium text-gray-900">
        {value || "-"}
      </p>
    </div>
  );
}

export function MaintenanceWorkOrderDetail({
  id,
}: MaintenanceWorkOrderDetailProps) {
  // Edit form state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Work Order detail query
  const {
    data: workOrder,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMaintenanceWorkOrder(id);

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Loading maintenance work order details...
        </p>
      </div>
    );
  }

  // Error state
  if (isError || !workOrder) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          Failed to load maintenance work order
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {error instanceof Error
            ? error.message
            : "Maintenance work order not found."}
        </p>

        <div className="mt-4 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/maintenance/work-orders"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to Work Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/maintenance/work-orders"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            &larr; Back to Work Orders
          </Link>

          <h2 className="mt-3 text-xl font-bold tracking-tight text-gray-900">
            {workOrder.workOrderNumber}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {workOrder.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Badge */}
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${getStatusClass(workOrder.status)}`}
          >
            {workOrder.status.replace("_", " ")}
          </span>

          {/* Priority Badge */}
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${getPriorityClass(workOrder.priority)}`}
          >
            {workOrder.priority}
          </span>

          {/* Edit Button */}
          <button
            type="button"
            onClick={() => {
              setUpdateSuccess(false);
              setIsEditOpen(true);
            }}
            disabled={
              workOrder.status === "COMPLETED" ||
              workOrder.status === "CANCELLED"
            }
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil className="h-4 w-4" />
            Edit Work Order
          </button>
        </div>
      </div>

      {/* Updating Indicator */}
      {isFetching && (
        <p className="text-xs text-gray-500">
          Updating work order details...
        </p>
      )}

      {/* Success Notification */}
      {updateSuccess && (
        <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Maintenance Work Order berhasil diperbarui.
        </div>
      )}

      {/* Edit Work Order Form */}
      {isEditOpen && (
        <MaintenanceWorkOrderEditForm
          workOrder={workOrder}
          onClose={() => setIsEditOpen(false)}
          onUpdated={() => {
            setIsEditOpen(false);
            setUpdateSuccess(true);
            refetch();
          }}
        />
      )}

      {/* General Information */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 text-base font-semibold text-gray-900">
          General Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Work Order Number"
            value={workOrder.workOrderNumber}
          />

          <DetailItem
            label="Work Order Title"
            value={workOrder.title}
          />

          <DetailItem
            label="Maintenance Type"
            value={
              workOrder.maintenanceType === "PREVENTIVE"
                ? "Preventive"
                : "Corrective"
            }
          />

          <DetailItem
            label="Asset Code"
            value={workOrder.assetCode}
          />

          <DetailItem
            label="Asset Name"
            value={workOrder.assetName}
          />

          <DetailItem
            label="Maintenance Plan"
            value={workOrder.maintenancePlanName || "-"}
          />

          <DetailItem
            label="Scheduled Date"
            value={formatDate(workOrder.scheduledDate)}
          />

          <DetailItem
            label="Completed Date"
            value={formatDate(workOrder.completedDate)}
          />

          <DetailItem
            label="Priority"
            value={workOrder.priority}
          />

          <DetailItem
            label="Assigned Employee"
            value={workOrder.assignedToEmployeeName || "-"}
          />

          <DetailItem
            label="Assigned Employee ID"
            value={workOrder.assignedToEmployeeId || "-"}
          />

          <DetailItem
            label="Created By User ID"
            value={workOrder.createdByUserId || "-"}
          />
        </div>
      </section>
      {/* Update Work Order Status */}
        <MaintenanceWorkOrderStatusUpdate
            workOrder={workOrder}
            onUpdated={() => {
            refetch();
        }}/>
      {/* Description */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-4 text-base font-semibold text-gray-900">
          Description
        </h3>

        <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
          {workOrder.description || "No description provided."}
        </p>
      </section>

      {/* Cost Information */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 text-base font-semibold text-gray-900">
          Cost Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            label="Estimated Cost"
            value={formatCurrency(workOrder.estimatedCost)}
          />

          <DetailItem
            label="Actual Cost"
            value={formatCurrency(workOrder.actualCost)}
          />
        </div>
      </section>

      {/* Audit Information */}
      <section className="rounded-lg border bg-white p-6">
        <h3 className="mb-5 text-base font-semibold text-gray-900">
          Audit Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            label="Created At"
            value={formatDateTime(workOrder.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDateTime(workOrder.updatedAt)}
          />
        </div>
      </section>
    </div>
  );
}

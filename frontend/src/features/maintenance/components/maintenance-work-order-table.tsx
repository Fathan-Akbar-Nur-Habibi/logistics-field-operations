"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMaintenanceWorkOrders } from "../hooks/use-maintenance";
import { useAssets } from "@/features/assets/hooks/use-assets";
import type {
  MaintenancePriority,
  MaintenanceType,
  MaintenanceWorkOrder,
  MaintenanceWorkOrderStatus,
} from "../types/maintenance";
import { Plus } from "lucide-react";
import { MaintenanceWorkOrderCreateForm } from "./maintenance-work-order-create-form";

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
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

function getMaintenanceTypeLabel(type: MaintenanceType) {
  switch (type) {
    case "PREVENTIVE":
      return "Preventive";
    case "CORRECTIVE":
      return "Corrective";
    default:
      return type;
  }
}

function MaintenanceWorkOrderRow({
  workOrder,
}: {
  workOrder: MaintenanceWorkOrder;
}) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="whitespace-nowrap px-4 py-3 text-sm">
        <Link
            href={`/maintenance/work-orders/${workOrder.id}`}
            className="font-medium text-blue-600 hover:underline"
        >
            {workOrder.workOrderNumber}
        </Link>

        <div className="mt-1 max-w-xs truncate text-xs text-gray-500">
          {workOrder.title}
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-sm">
        <div className="font-medium text-gray-900">
          {workOrder.assetCode}
        </div>

        <div className="text-xs text-gray-500">
          {workOrder.assetName}
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
        {getMaintenanceTypeLabel(workOrder.maintenanceType)}
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
        {formatDate(workOrder.scheduledDate)}
      </td>

      <td className="whitespace-nowrap px-4 py-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityClass(workOrder.priority)}`}
        >
          {workOrder.priority}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(workOrder.status)}`}
        >
          {workOrder.status.replace("_", " ")}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
        {workOrder.assignedToEmployeeName || "-"}
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
        {formatCurrency(workOrder.estimatedCost)}
      </td>
    </tr>
  );
}

export function MaintenanceWorkOrderTable() {
  // Search state
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Filter states
  const [assetId, setAssetId] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<MaintenanceWorkOrderStatus | "">("");
  const [priorityFilter, setPriorityFilter] =
    useState<MaintenancePriority | "">("");
  const [maintenanceTypeFilter, setMaintenanceTypeFilter] =
    useState<MaintenanceType | "">("");
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  // Maintenance Work Orders query
  const {
    data: workOrders,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMaintenanceWorkOrders({
    search: debouncedSearch || undefined,
    assetId: assetId || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    maintenanceType: maintenanceTypeFilter || undefined,
  });

  // Assets query
  const {
    data: assetPage,
    isLoading: isAssetsLoading,
    isError: isAssetsError,
  } = useAssets({
    pageNumber: 1,
    pageSize: 100,
  });

  const assets = assetPage?.items ?? [];

  const hasFilters = Boolean(
    searchInput ||
    assetId ||
    statusFilter ||
    priorityFilter ||
    maintenanceTypeFilter
  );

  function resetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setAssetId("");
    setStatusFilter("");
    setPriorityFilter("");
    setMaintenanceTypeFilter("");
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Loading maintenance work orders...
        </p>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          Failed to load maintenance work orders
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
    {/* Header */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
            type="button"
            onClick={() => {
            setCreateSuccess(false);
            setIsCreateFormOpen(true);}}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
            <Plus className="h-4 w-4" />
            Create Work Order
        </button>
        </div>
        {/* Success Notification */}
        {createSuccess && (
            <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                Maintenance Work Order berhasil dibuat.
            </div>
        )}

        {/* Create Work Order Form */}
        {isCreateFormOpen && (
            <MaintenanceWorkOrderCreateForm
                onClose={() => setIsCreateFormOpen(false)}
                onCreated={() => {
                setIsCreateFormOpen(false);
                setCreateSuccess(true);
            }}
        />
        )}
      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-3">
          <label
            htmlFor="work-order-search"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Search Work Order
          </label>

          <input
            id="work-order-search"
            type="text"
            value={searchInput}
            onChange={(event) =>
              setSearchInput(event.target.value)
            }
            placeholder="Search work order number, title, or asset..."
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Asset Filter */}
        <div>
          <label
            htmlFor="work-order-asset"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Asset
          </label>

          <select
            id="work-order-asset"
            value={assetId}
            onChange={(event) =>
              setAssetId(event.target.value)
            }
            disabled={isAssetsLoading || isAssetsError}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
          >
            <option value="">
              {isAssetsLoading
                ? "Loading assets..."
                : isAssetsError
                  ? "Failed to load assets"
                  : "All Assets"}
            </option>

            {assets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.assetCode} - {asset.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label
            htmlFor="work-order-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Status
          </label>

          <select
            id="work-order-status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as MaintenanceWorkOrderStatus | ""
              )
            }
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <label
            htmlFor="work-order-priority"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Priority
          </label>

          <select
            id="work-order-priority"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value as MaintenancePriority | ""
              )
            }
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        {/* Maintenance Type Filter */}
        <div>
          <label
            htmlFor="work-order-type"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Maintenance Type
          </label>

          <select
            id="work-order-type"
            value={maintenanceTypeFilter}
            onChange={(event) =>
              setMaintenanceTypeFilter(
                event.target.value as MaintenanceType | ""
              )
            }
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Types</option>
            <option value="PREVENTIVE">Preventive</option>
            <option value="CORRECTIVE">Corrective</option>
          </select>
        </div>

        {/* Reset Filters */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasFilters}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table Information */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {workOrders?.length ?? 0} work order(s) found
        </p>

        {isFetching && (
          <p className="text-xs text-gray-500">
            Updating...
          </p>
        )}
      </div>

      {/* Work Order Table */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="min-w-250 w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Work Order
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Type
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Scheduled Date
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Priority
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Status
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Assigned To
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Estimated Cost
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {workOrders && workOrders.length > 0 ? (
              workOrders.map((workOrder) => (
                <MaintenanceWorkOrderRow
                  key={workOrder.id}
                  workOrder={workOrder}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-sm text-gray-500"
                >
                  {hasFilters
                    ? "No work orders match your filters."
                    : "No maintenance work orders available."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

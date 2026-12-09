"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useMaintenanceRecords,
  useMaintenanceWorkOrders,
} from "@/features/maintenance/hooks/use-maintenance";

import { MaintenanceRecordCreateForm } from "./maintenance-record-create-form";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function MaintenanceRecordTable() {
  const {
    data: records,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMaintenanceRecords();

  const {
    data: workOrders,
    isLoading: isLoadingWorkOrders,
    isError: isWorkOrdersError,
    error: workOrdersError,
  } = useMaintenanceWorkOrders();

  const [search, setSearch] = useState("");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("ALL");
  const [selectedAsset, setSelectedAsset] = useState("ALL");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRecordWorkOrderId, setNewRecordWorkOrderId] = useState("");

  const maintenanceRecords = useMemo(() => records ?? [],[records]);
  const maintenanceWorkOrders = workOrders ?? [];

  const selectedWorkOrderData = maintenanceWorkOrders.find(
    (workOrder) => workOrder.id === newRecordWorkOrderId
  );

  const workOrderOptions = useMemo(() => {
    const uniqueWorkOrders = new Map<string, string>();

    maintenanceRecords.forEach((record) => {
      uniqueWorkOrders.set(
        record.maintenanceWorkOrderId,
        record.workOrderNumber
      );
    });

    return Array.from(uniqueWorkOrders.entries()).map(([id, number]) => ({
      id,
      number,
    }));
  }, [maintenanceRecords]);

  const assetOptions = useMemo(() => {
    const uniqueAssets = new Map<string, string>();

    maintenanceRecords.forEach((record) => {
      uniqueAssets.set(record.assetId, record.assetCode);
    });

    return Array.from(uniqueAssets.entries()).map(([id, code]) => ({
      id,
      code,
    }));
  }, [maintenanceRecords]);

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return maintenanceRecords.filter((record) => {
      const matchesSearch =
        !keyword ||
        [
          record.workOrderNumber,
          record.workOrderTitle,
          record.assetCode,
          record.assetName,
          record.performedByEmployeeName ?? "",
          record.workDescription,
          record.partsReplaced ?? "",
        ].some((value) => value.toLowerCase().includes(keyword));

      const matchesWorkOrder =
        selectedWorkOrder === "ALL" ||
        record.maintenanceWorkOrderId === selectedWorkOrder;

      const matchesAsset =
        selectedAsset === "ALL" ||
        record.assetId === selectedAsset;

      return matchesSearch && matchesWorkOrder && matchesAsset;
    });
  }, [
    maintenanceRecords,
    search,
    selectedWorkOrder,
    selectedAsset,
  ]);

  function resetFilters() {
    setSearch("");
    setSelectedWorkOrder("ALL");
    setSelectedAsset("ALL");
  }

  function handleCreateSuccess() {
    setIsCreateOpen(false);
    setNewRecordWorkOrderId("");
    refetch();
  }

  function handleCancelCreate() {
    setIsCreateOpen(false);
    setNewRecordWorkOrderId("");
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading maintenance records...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load maintenance records."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create Maintenance Record */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {!isCreateOpen && (
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            + Add Maintenance Record
          </button>
        )}
      </div>

      {isCreateOpen && (
        <div className="space-y-4 rounded-lg border p-4">
          <div>
            <h3 className="font-semibold">
              Select Maintenance Work Order
            </h3>
            <p className="text-sm text-muted-foreground">
              Select the work order associated with this maintenance record.
            </p>
          </div>

          {isLoadingWorkOrders ? (
            <p className="text-sm text-muted-foreground">
              Loading work orders...
            </p>
          ) : isWorkOrdersError ? (
            <div className="space-y-2">
              <p className="text-sm text-destructive">
                {workOrdersError instanceof Error
                  ? workOrdersError.message
                  : "Failed to load work orders."}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="create-record-work-order"
                className="text-sm font-medium"
              >
                Work Order *
              </label>

              <select
                id="create-record-work-order"
                value={newRecordWorkOrderId}
                onChange={(event) =>
                  setNewRecordWorkOrderId(event.target.value)
                }
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="">Select Work Order</option>

                {maintenanceWorkOrders
                  .filter(
                    (workOrder) =>
                      workOrder.status === "OPEN" ||
                      workOrder.status === "IN_PROGRESS"
                  )
                  .map((workOrder) => (
                    <option key={workOrder.id} value={workOrder.id}>
                      {workOrder.workOrderNumber} - {workOrder.title}
                    </option>
                  ))}
              </select>

              <p className="text-xs text-muted-foreground">
                Only OPEN and IN_PROGRESS work orders are available for
                creating maintenance records.
              </p>
            </div>
          )}

          {newRecordWorkOrderId && selectedWorkOrderData && (
            <MaintenanceRecordCreateForm
              maintenanceWorkOrderId={selectedWorkOrderData.id}
              workOrderNumber={selectedWorkOrderData.workOrderNumber}
              onSuccess={handleCreateSuccess}
              onCancel={handleCancelCreate}
            />
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCancelCreate}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="rounded-lg border p-4 space-y-4">
        <div>
          <h2 className="font-semibold">Search & Filters</h2>
          <p className="text-sm text-muted-foreground">
            Search and filter maintenance records.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="record-search" className="text-sm font-medium">
              Search
            </label>

            <input
              id="record-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search work order, asset, technician..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="record-work-order"
              className="text-sm font-medium"
            >
              Work Order Filter
            </label>

            <select
              id="record-work-order"
              value={selectedWorkOrder}
              onChange={(event) =>
                setSelectedWorkOrder(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All Work Orders</option>

              {workOrderOptions.map((workOrder) => (
                <option key={workOrder.id} value={workOrder.id}>
                  {workOrder.number}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="record-asset" className="text-sm font-medium">
              Asset Filter
            </label>

            <select
              id="record-asset"
              value={selectedAsset}
              onChange={(event) => setSelectedAsset(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All Assets</option>

              {assetOptions.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filteredRecords.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {maintenanceRecords.length}
            </span>{" "}
            records
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Records Table */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Total Records:{" "}
          <span className="font-semibold text-foreground">
            {maintenanceRecords.length}
          </span>
        </p>

        {isFetching && (
          <p className="text-xs text-muted-foreground">
            Updating records...
          </p>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-275 text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b text-left">
              <th className="px-4 py-3 font-semibold">Work Order</th>
              <th className="px-4 py-3 font-semibold">Asset</th>
              <th className="px-4 py-3 font-semibold">
                Maintenance Date
              </th>
              <th className="px-4 py-3 font-semibold">Performed By</th>
              <th className="px-4 py-3 font-semibold">
                Work Description
              </th>
              <th className="px-4 py-3 text-right font-semibold">
                Labor Cost
              </th>
              <th className="px-4 py-3 text-right font-semibold">
                Parts Cost
              </th>
              <th className="px-4 py-3 text-right font-semibold">
                Actual Cost
              </th>
              <th className="px-4 py-3 text-center font-semibold">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No maintenance records found.
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium">
                      {record.workOrderNumber}
                    </div>
                    <div className="max-w-50 truncate text-xs text-muted-foreground">
                      {record.workOrderTitle}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="font-medium">{record.assetCode}</div>
                    <div className="text-xs text-muted-foreground">
                      {record.assetName}
                    </div>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDate(record.maintenanceDate)}
                  </td>

                  <td className="px-4 py-3">
                    {record.performedByEmployeeName ?? "-"}
                  </td>

                  <td className="px-4 py-3">
                    <div className="max-w-62.5[250px]truncate">
                      {record.workDescription}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {record.laborCost != null
                      ? formatCurrency(record.laborCost)
                      : "-"}
                  </td>

                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {record.partsCost != null
                      ? formatCurrency(record.partsCost)
                      : "-"}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    {formatCurrency(record.actualCost)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link
                        href={`/maintenance/records/${record.id}`}
                        className="inline-flex rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                    > 
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";
import {
  AlertTriangle,
  Boxes,
  Package,
  Truck,
  Wrench,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useAssets } from "@/features/assets/hooks/use-assets";
import { useInventoryStocks } from "@/features/inventory/hooks/use-inventory-items";
import { useMaintenanceWorkOrders } from "@/features/maintenance/hooks/use-maintenance";
import { useShipments } from "@/features/logistics/hooks/use-shipments";
import { OverviewStatCard } from "./overview-stat-card";

export function OperationalSummary() {
  const {
    data: assetsData,
    isLoading: isLoadingAssets,
    isError: isAssetsError,
    refetch: refetchAssets,
    isFetching: isFetchingAssets,
  } = useAssets({ pageNumber: 1, pageSize: 1 });

  const {
    data: inventoryStocks = [],
    isLoading: isLoadingStocks,
    isError: isStocksError,
    refetch: refetchStocks,
    isFetching: isFetchingStocks,
  } = useInventoryStocks();

  const {
    data: workOrders = [],
    isLoading: isLoadingWorkOrders,
    isError: isWorkOrdersError,
    refetch: refetchWorkOrders,
    isFetching: isFetchingWorkOrders,
  } = useMaintenanceWorkOrders();

  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentsError,
    refetch: refetchShipments,
    isFetching: isFetchingShipments,
  } = useShipments();

  const isLoading =
    isLoadingAssets ||
    isLoadingStocks ||
    isLoadingWorkOrders ||
    isLoadingShipments;

  const hasError =
    isAssetsError ||
    isStocksError ||
    isWorkOrdersError ||
    isShipmentsError;

  const isFetching =
    isFetchingAssets ||
    isFetchingStocks ||
    isFetchingWorkOrders ||
    isFetchingShipments;

  // Main operational indicators
  const totalAssets = assetsData?.totalCount ?? 0;
  const totalInventoryItems = inventoryStocks.length;

  const activeMaintenance = workOrders.filter(
    (item) =>
      item.status === "OPEN" ||
      item.status === "IN_PROGRESS",
  ).length;

  const shipmentsInTransit = shipments.filter(
    (item) => item.status?.toUpperCase() === "IN_TRANSIT",
  ).length;

  // Operational alerts
  const lowStockRecords = inventoryStocks.filter(
    (item) => item.isBelowMinimumStock,
  ).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueMaintenance = workOrders.filter((item) => {
    if (
      item.status === "COMPLETED" ||
      item.status === "CANCELLED" ||
      !item.scheduledDate
    ) {
      return false;
    }

    const dateString = item.scheduledDate.slice(0, 10);
    const scheduledDate = new Date(`${dateString}T00:00:00`);

    return (
      !Number.isNaN(scheduledDate.getTime()) &&
      scheduledDate < today
    );
  }).length;

  const delayedShipments = shipments.filter(
    (item) => item.status?.toUpperCase() === "DELAYED",
  ).length;

  const handleRefresh = async () => {
    await Promise.all([
      refetchAssets(),
      refetchStocks(),
      refetchWorkOrders(),
      refetchShipments(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading operational summary...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load operational summary
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Some operational data could not be retrieved.
          Please check the API connection and try again.
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Operational Summary
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Key indicators across logistics and field operations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewStatCard
          title="Total Assets"
          value={totalAssets}
          description="All registered assets"
          icon={Boxes}
        />

        <OverviewStatCard
          title="Inventory Stock Records"
          value={totalInventoryItems}
          description="Stock records across locations"
          icon={Package}
        />

        <OverviewStatCard
          title="Active Maintenance"
          value={activeMaintenance}
          description="Open and in-progress work orders"
          icon={Wrench}
          iconClassName="bg-orange-100 text-orange-700"
        />

        <OverviewStatCard
          title="Shipments In Transit"
          value={shipmentsInTransit}
          description="Shipments currently in transit"
          icon={Truck}
          iconClassName="bg-blue-100 text-blue-700"
        />
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <h3 className="font-semibold text-gray-900">
            Operational Alerts
          </h3>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Items that may require operational attention.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Low Stock Records
            </p>
            <p className="mt-2 text-2xl font-bold text-red-800">
              {lowStockRecords.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-red-600">
              Stock records below minimum quantity
            </p>
          </div>

          <div className="rounded-lg bg-orange-50 p-4">
            <p className="text-sm font-medium text-orange-700">
              Overdue Maintenance
            </p>
            <p className="mt-2 text-2xl font-bold text-orange-800">
              {overdueMaintenance.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-orange-600">
              Work orders past their scheduled date
            </p>
          </div>

          <div className="rounded-lg bg-yellow-50 p-4">
            <p className="text-sm font-medium text-yellow-700">
              Delayed Shipments
            </p>
            <p className="mt-2 text-2xl font-bold text-yellow-800">
              {delayedShipments.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-yellow-600">
              Shipments reported as delayed
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

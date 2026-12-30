"use client";

import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Package,
  RefreshCw,
  Truck,
  Wrench,
  XCircle,
} from "lucide-react";

import { useAssets } from "@/features/assets/hooks/use-assets";
import { useInventoryItems } from "@/features/inventory/hooks/use-inventory-items";
import { useInventoryStocks } from "@/features/inventory/hooks/use-inventory-items";

import { OverviewStatCard } from "./overview-stat-card";

export function AssetInventoryOverview() {
  // Assets
  // pageSize 1 digunakan karena kita membutuhkan totalCount,
  // bukan seluruh data aset.
  const {
    data: totalAssetsData,
    isLoading: isLoadingTotalAssets,
    isError: isTotalAssetsError,
    refetch: refetchTotalAssets,
    isFetching: isFetchingTotalAssets,
  } = useAssets({
    pageNumber: 1,
    pageSize: 1,
  });

  const {
    data: availableAssetsData,
    isLoading: isLoadingAvailableAssets,
    isError: isAvailableAssetsError,
    refetch: refetchAvailableAssets,
    isFetching: isFetchingAvailableAssets,
  } = useAssets({
    status: "AVAILABLE",
    pageNumber: 1,
    pageSize: 1,
  });

  const {
    data: inUseAssetsData,
    isLoading: isLoadingInUseAssets,
    isError: isInUseAssetsError,
    refetch: refetchInUseAssets,
    isFetching: isFetchingInUseAssets,
  } = useAssets({
    status: "IN_USE",
    pageNumber: 1,
    pageSize: 1,
  });

  const {
    data: maintenanceAssetsData,
    isLoading: isLoadingMaintenanceAssets,
    isError: isMaintenanceAssetsError,
    refetch: refetchMaintenanceAssets,
    isFetching: isFetchingMaintenanceAssets,
  } = useAssets({
    status: "MAINTENANCE",
    pageNumber: 1,
    pageSize: 1,
  });

  // Inventory
  const {
    data: inventoryItems = [],
    isLoading: isLoadingInventoryItems,
    isError: isInventoryItemsError,
    refetch: refetchInventoryItems,
    isFetching: isFetchingInventoryItems,
  } = useInventoryItems();

  const {
    data: inventoryStocks = [],
    isLoading: isLoadingInventoryStocks,
    isError: isInventoryStocksError,
    refetch: refetchInventoryStocks,
    isFetching: isFetchingInventoryStocks,
  } = useInventoryStocks();

  // Loading and error states
  const isLoading =
    isLoadingTotalAssets ||
    isLoadingAvailableAssets ||
    isLoadingInUseAssets ||
    isLoadingMaintenanceAssets ||
    isLoadingInventoryItems ||
    isLoadingInventoryStocks;

  const hasError =
    isTotalAssetsError ||
    isAvailableAssetsError ||
    isInUseAssetsError ||
    isMaintenanceAssetsError ||
    isInventoryItemsError ||
    isInventoryStocksError;

  const isFetching =
    isFetchingTotalAssets ||
    isFetchingAvailableAssets ||
    isFetchingInUseAssets ||
    isFetchingMaintenanceAssets ||
    isFetchingInventoryItems ||
    isFetchingInventoryStocks;

  // Asset statistics
  const totalAssets = totalAssetsData?.totalCount ?? 0;
  const availableAssets = availableAssetsData?.totalCount ?? 0;
  const inUseAssets = inUseAssetsData?.totalCount ?? 0;
  const maintenanceAssets = maintenanceAssetsData?.totalCount ?? 0;

  // Inventory statistics
  const totalItems = inventoryItems.length;
  const activeItems = inventoryItems.filter(
    (item) => item.isActive,
  ).length;

  const lowStockRecords = inventoryStocks.filter(
    (stock) => stock.isBelowMinimumStock,
  ).length;

  const handleRefresh = async () => {
    await Promise.all([
      refetchTotalAssets(),
      refetchAvailableAssets(),
      refetchInUseAssets(),
      refetchMaintenanceAssets(),
      refetchInventoryItems(),
      refetchInventoryStocks(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading asset and inventory overview...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />

          <h2 className="font-semibold">
            Failed to load asset and inventory overview
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Some asset or inventory data could not be retrieved.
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
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Asset & Inventory Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Overview of registered assets and inventory stock conditions.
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

      {/* Asset Overview */}
      <section className="space-y-3">
        <h3 className="font-semibold text-gray-900">Asset Overview</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewStatCard
            title="Total Assets"
            value={totalAssets}
            description="All registered assets"
            icon={Boxes}
          />

          <OverviewStatCard
            title="Available"
            value={availableAssets}
            description="Assets ready for use"
            icon={CheckCircle2}
            iconClassName="bg-green-100 text-green-700"
          />

          <OverviewStatCard
            title="In Use"
            value={inUseAssets}
            description="Assets currently in use"
            icon={Truck}
            iconClassName="bg-blue-100 text-blue-700"
          />

          <OverviewStatCard
            title="Maintenance"
            value={maintenanceAssets}
            description="Assets under maintenance"
            icon={Wrench}
            iconClassName="bg-orange-100 text-orange-700"
          />
        </div>
      </section>

      {/* Inventory Overview */}
      <section className="space-y-3">
        <h3 className="font-semibold text-gray-900">Inventory Overview</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <OverviewStatCard
            title="Total Items"
            value={totalItems}
            description="All registered inventory items"
            icon={Package}
          />

          <OverviewStatCard
            title="Active Items"
            value={activeItems}
            description="Currently active inventory items"
            icon={CheckCircle2}
            iconClassName="bg-green-100 text-green-700"
          />

          <OverviewStatCard
            title="Low Stock Records"
            value={lowStockRecords}
            description="Stock records below minimum quantity"
            icon={AlertTriangle}
            iconClassName="bg-red-100 text-red-700"
          />
        </div>
      </section>
    </div>
  );
}
"use client";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Truck,
  Wrench,
  Archive,
  Activity,
} from "lucide-react";

import { useAssets } from "@/features/assets/hooks/use-assets";
import { OverviewStatCard } from "./overview-stat-card";

export function AssetUtilizationAnalysis() {
  const queryParams = {
    pageNumber: 1,
    pageSize: 1,
  };

  const {
    data: allAssets,
    isLoading: loadingAll,
    isError: errorAll,
    refetch: refreshAll,
    isFetching: fetchingAll,
  } = useAssets(queryParams);

  const {
    data: availableData,
    isLoading: loadingAvailable,
    isError: errorAvailable,
    refetch: refreshAvailable,
    isFetching: fetchingAvailable,
  } = useAssets({ ...queryParams, status: "AVAILABLE" });

  const {
    data: inUseData,
    isLoading: loadingInUse,
    isError: errorInUse,
    refetch: refreshInUse,
    isFetching: fetchingInUse,
  } = useAssets({ ...queryParams, status: "IN_USE" });

  const {
    data: maintenanceData,
    isLoading: loadingMaintenance,
    isError: errorMaintenance,
    refetch: refreshMaintenance,
    isFetching: fetchingMaintenance,
  } = useAssets({ ...queryParams, status: "MAINTENANCE" });

  const {
    data: retiredData,
    isLoading: loadingRetired,
    isError: errorRetired,
    refetch: refreshRetired,
    isFetching: fetchingRetired,
  } = useAssets({ ...queryParams, status: "RETIRED" });

  const isLoading =
    loadingAll ||
    loadingAvailable ||
    loadingInUse ||
    loadingMaintenance ||
    loadingRetired;

  const hasError =
    errorAll ||
    errorAvailable ||
    errorInUse ||
    errorMaintenance ||
    errorRetired;

  const isFetching =
    fetchingAll ||
    fetchingAvailable ||
    fetchingInUse ||
    fetchingMaintenance ||
    fetchingRetired;

  const totalAssets = allAssets?.totalCount ?? 0;
  const availableAssets = availableData?.totalCount ?? 0;
  const inUseAssets = inUseData?.totalCount ?? 0;
  const maintenanceAssets = maintenanceData?.totalCount ?? 0;
  const retiredAssets = retiredData?.totalCount ?? 0;

  const activeAssets = totalAssets - retiredAssets;

  const utilizationRate =
    activeAssets > 0
      ? (inUseAssets / activeAssets) * 100
      : 0;

  const handleRefresh = async () => {
    await Promise.all([
      refreshAll(),
      refreshAvailable(),
      refreshInUse(),
      refreshMaintenance(),
      refreshRetired(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading asset utilization analysis...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load asset utilization analysis
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Asset data could not be retrieved.
          Please check the API connection and try again.
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Asset Utilization Analysis
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Asset distribution and operational utilization.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewStatCard
          title="Available Assets"
          value={availableAssets}
          description="Assets ready for operation"
          icon={CheckCircle2}
          iconClassName="bg-green-100 text-green-700"
        />

        <OverviewStatCard
          title="In Use Assets"
          value={inUseAssets}
          description="Assets currently being used"
          icon={Truck}
          iconClassName="bg-blue-100 text-blue-700"
        />

        <OverviewStatCard
          title="Maintenance Assets"
          value={maintenanceAssets}
          description="Assets under maintenance"
          icon={Wrench}
          iconClassName="bg-orange-100 text-orange-700"
        />

        <OverviewStatCard
          title="Retired Assets"
          value={retiredAssets}
          description="Assets no longer in operation"
          icon={Archive}
          iconClassName="bg-gray-100 text-gray-600"
        />
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">
            Asset Utilization Rate
          </h3>
        </div>

        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-bold text-gray-900">
              {utilizationRate.toFixed(1)}%
            </p>
            <p className="mt-1 text-sm text-gray-500">
              In-use assets compared with non-retired assets
            </p>
          </div>

          <p className="text-sm font-medium text-gray-600">
            {inUseAssets.toLocaleString("id-ID")} /{" "}
            {activeAssets.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{
              width: `${Math.min(utilizationRate, 100)}%`,
            }}
          />
        </div>

        <p className="mt-3 text-xs text-gray-500">
          {activeAssets} non-retired assets included in this calculation.
        </p>
      </div>
    </section>
  );
}

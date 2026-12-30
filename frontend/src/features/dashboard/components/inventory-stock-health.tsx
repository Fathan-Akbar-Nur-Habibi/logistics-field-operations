"use client";
import { useMemo } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Package,
  RefreshCw,
} from "lucide-react";
import { useInventoryStocks } from "@/features/inventory/hooks/use-inventory-items";
import { OverviewStatCard } from "./overview-stat-card";

export function InventoryStockHealth() {
  const {
    data: stocks = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useInventoryStocks();

  const totalStockRecords = stocks.length;

  const lowStockRecords = stocks.filter(
    (stock) => stock.isBelowMinimumStock,
  ).length;

  const healthyStockRecords =
    totalStockRecords - lowStockRecords;

  const totalStockQuantity = stocks.reduce(
    (total, stock) => total + stock.quantity,
    0,
  );

  const locationData = useMemo(() => {
    const locationMap = new Map<
      string,
      { locationName: string; quantity: number; records: number }
    >();

    stocks.forEach((stock) => {
      const key = stock.locationId;

      const existing = locationMap.get(key);

      if (existing) {
        existing.quantity += stock.quantity;
        existing.records += 1;
      } else {
        locationMap.set(key, {
          locationName: stock.locationName,
          quantity: stock.quantity,
          records: 1,
        });
      }
    });

    return Array.from(locationMap.values()).sort(
      (a, b) => b.quantity - a.quantity,
    );
  }, [stocks]);

  const maxLocationQuantity = Math.max(
    1,
    ...locationData.map((location) => location.quantity),
  );

  const handleRefresh = async () => {
    await refetch();
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading inventory stock health...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load inventory stock health
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Inventory stock data could not be retrieved.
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
            Inventory Stock Health
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Stock condition and distribution across operational locations.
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
          title="Total Stock Records"
          value={totalStockRecords}
          description="Stock records across all locations"
          icon={Package}
        />

        <OverviewStatCard
          title="Healthy Stock"
          value={healthyStockRecords}
          description="Records not below minimum quantity"
          icon={CheckCircle2}
          iconClassName="bg-green-100 text-green-700"
        />

        <OverviewStatCard
          title="Low Stock"
          value={lowStockRecords}
          description="Records below minimum quantity"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-700"
        />

        <OverviewStatCard
          title="Total Stock Quantity"
          value={totalStockQuantity}
          description="Sum of recorded stock quantities"
          icon={Package}
          iconClassName="bg-blue-100 text-blue-700"
        />
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900">
          Stock Quantity by Location
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Total recorded stock quantity grouped by location.
        </p>

        {locationData.length === 0 ? (
          <p className="mt-6 text-center text-sm text-gray-500">
            No inventory stock records available.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {locationData.map((location) => (
              <div
                key={location.locationName}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-gray-700">
                    {location.locationName}
                  </span>

                  <div className="text-right">
                    <span className="text-sm font-semibold text-gray-900">
                      {location.quantity.toLocaleString("id-ID")}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      ({location.records} records)
                    </span>
                  </div>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{
                      width: `${
                        (location.quantity / maxLocationQuantity) * 100
                      }%`,
                      minWidth:
                        location.quantity > 0 ? "4px" : "0",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

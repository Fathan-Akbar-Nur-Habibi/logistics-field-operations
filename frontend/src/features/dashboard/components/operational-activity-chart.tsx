"use client";
import { useMemo } from "react";
import {
  Activity,
  AlertCircle,
  RefreshCw,
  Package,
  Wrench,
  Truck,
} from "lucide-react";

import { useInventoryTransactions } from "@/features/inventory/hooks/use-inventory-items";
import { useMaintenanceRecords } from "@/features/maintenance/hooks/use-maintenance";
import { useShipments } from "@/features/logistics/hooks/use-shipments";

interface MonthlyActivity {
  key: string;
  label: string;
  inventory: number;
  maintenance: number;
  shipments: number;
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function OperationalActivityChart() {
  const {
    data: transactions = [],
    isLoading: isLoadingTransactions,
    isError: isTransactionsError,
    refetch: refetchTransactions,
    isFetching: isFetchingTransactions,
  } = useInventoryTransactions();

  const {
    data: maintenanceRecords = [],
    isLoading: isLoadingMaintenance,
    isError: isMaintenanceError,
    refetch: refetchMaintenance,
    isFetching: isFetchingMaintenance,
  } = useMaintenanceRecords();

  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentsError,
    refetch: refetchShipments,
    isFetching: isFetchingShipments,
  } = useShipments();

  const isLoading =
    isLoadingTransactions ||
    isLoadingMaintenance ||
    isLoadingShipments;

  const hasError =
    isTransactionsError ||
    isMaintenanceError ||
    isShipmentsError;

  const isFetching =
    isFetchingTransactions ||
    isFetchingMaintenance ||
    isFetchingShipments;

  const monthlyData = useMemo(() => {
    const now = new Date();

    const months: MonthlyActivity[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1,
      );

      months.push({
        key: getMonthKey(date),
        label: date.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        }),
        inventory: 0,
        maintenance: 0,
        shipments: 0,
      });
    }

    const monthMap = new Map(
      months.map((month) => [month.key, month]),
    );

    transactions.forEach((transaction) => {
      const date = parseDate(transaction.transactionDate);
      if (!date) return;

      const month = monthMap.get(getMonthKey(date));
      if (month) month.inventory++;
    });

    maintenanceRecords.forEach((record) => {
      const date = parseDate(record.maintenanceDate);
      if (!date) return;

      const month = monthMap.get(getMonthKey(date));
      if (month) month.maintenance++;
    });

    shipments.forEach((shipment) => {
      const date = parseDate(shipment.shippedAt);
      if (!date) return;

      const month = monthMap.get(getMonthKey(date));
      if (month) month.shipments++;
    });

    return months;
  }, [transactions, maintenanceRecords, shipments]);

  const maxValue = Math.max(
    1,
    ...monthlyData.flatMap((month) => [
      month.inventory,
      month.maintenance,
      month.shipments,
    ]),
  );

  const handleRefresh = async () => {
    await Promise.all([
      refetchTransactions(),
      refetchMaintenance(),
      refetchShipments(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading operational activity...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load operational activity
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Activity data could not be retrieved.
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
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Operational Activity Trend
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Monthly activity during the last six months.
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

      <div className="mt-6 flex flex-wrap gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
          Inventory Transactions
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
          Maintenance Activities
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-green-500" />
          Shipments
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {monthlyData.map((month) => (
          <div
            key={month.key}
            className="grid grid-cols-[55px_1fr] items-center gap-3"
          >
            <span className="text-xs font-medium text-gray-500">
              {month.label}
            </span>

            <div className="space-y-2">
              {[
                {
                  key: "inventory",
                  value: month.inventory,
                  color: "bg-blue-500",
                },
                {
                  key: "maintenance",
                  value: month.maintenance,
                  color: "bg-orange-500",
                },
                {
                  key: "shipments",
                  value: month.shipments,
                  color: "bg-green-500",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-2"
                >
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${(item.value / maxValue) * 100}%`,
                        minWidth:
                          item.value > 0 ? "4px" : "0",
                      }}
                    />
                  </div>

                  <span className="w-8 text-right text-xs tabular-nums text-gray-600">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {monthlyData.every(
        (month) =>
          month.inventory === 0 &&
          month.maintenance === 0 &&
          month.shipments === 0,
      ) && (
        <p className="mt-5 text-center text-sm text-gray-500">
          No operational activity found during the last six months.
        </p>
      )}
    </section>
  );
}

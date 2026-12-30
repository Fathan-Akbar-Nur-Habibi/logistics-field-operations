"use client";
import { useMemo } from "react";
import {
  AlertCircle,
  Banknote,
  RefreshCw,
  Wrench,
} from "lucide-react";

import { useMaintenanceRecords } from "@/features/maintenance/hooks/use-maintenance";

import { OverviewStatCard } from "./overview-stat-card";

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function MaintenanceCostAnalysis() {
  const {
    data: records = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useMaintenanceRecords();

  const now = new Date();

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1,
      );

      months.push({
        key: getMonthKey(date),
        label: date.toLocaleDateString("id-ID", {
          month: "short",
          year: "2-digit",
        }),
        totalCost: 0,
        laborCost: 0,
        partsCost: 0,
      });
    }

    const monthMap = new Map(
      months.map((month) => [month.key, month]),
    );

    records.forEach((record) => {
      if (!record.maintenanceDate) return;

      const date = new Date(record.maintenanceDate);

      if (Number.isNaN(date.getTime())) return;

      const month = monthMap.get(getMonthKey(date));

      if (!month) return;

      month.totalCost += record.actualCost ?? 0;
      month.laborCost += record.laborCost ?? 0;
      month.partsCost += record.partsCost ?? 0;
    });

    return months;
  }, [records]);

  const totalMaintenanceCost = monthlyData.reduce(
    (total, month) => total + month.totalCost,
    0,
  );

  const totalLaborCost = monthlyData.reduce(
    (total, month) => total + month.laborCost,
    0,
  );

  const totalPartsCost = monthlyData.reduce(
    (total, month) => total + month.partsCost,
    0,
  );

  const maxCost = Math.max(
    1,
    ...monthlyData.map((month) => month.totalCost),
  );

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading maintenance cost analysis...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load maintenance cost analysis
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Maintenance cost data could not be retrieved.
          Please check the API connection and try again.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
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
            Maintenance Cost Analysis
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Maintenance expenses during the last six months.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <OverviewStatCard
          title="Total Maintenance Cost"
          value={totalMaintenanceCost}
          description="Actual maintenance expenses"
          icon={Banknote}
          iconClassName="bg-blue-100 text-blue-700"
          formatValue={formatCurrency}
        />

        <OverviewStatCard
          title="Labor Cost"
          value={totalLaborCost}
          description="Maintenance labor expenses"
          icon={Wrench}
          iconClassName="bg-orange-100 text-orange-700"
          formatValue={formatCurrency}
        />

        <OverviewStatCard
          title="Parts Cost"
          value={totalPartsCost}
          description="Replacement parts expenses"
          icon={Banknote}
          iconClassName="bg-green-100 text-green-700"
          formatValue={formatCurrency}
        />
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900">
          Monthly Maintenance Expenses
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Actual maintenance cost grouped by maintenance date.
        </p>

        <div className="mt-6 space-y-5">
          {monthlyData.map((month) => {
            const percentage =
              (month.totalCost / maxCost) * 100;

            return (
              <div
                key={month.key}
                className="grid grid-cols-[55px_1fr] items-center gap-3"
              >
                <span className="text-xs font-medium text-gray-500">
                  {month.label}
                </span>

                <div className="space-y-1">
                  <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width: `${percentage}%`,
                        minWidth:
                          month.totalCost > 0 ? "4px" : "0",
                      }}
                    />
                  </div>

                  <p className="text-xs text-gray-600">
                    {formatCurrency(month.totalCost)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {totalMaintenanceCost === 0 && (
          <p className="mt-5 text-center text-sm text-gray-500">
            No maintenance expenses recorded during the last six months.
          </p>
        )}
      </div>
    </section>
  );
}

"use client";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  PlayCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { useMaintenanceWorkOrders } from "@/features/maintenance/hooks/use-maintenance";

import { OverviewStatCard } from "./overview-stat-card";

export function MaintenanceOverview() {
  const {
    data: workOrders = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useMaintenanceWorkOrders();

  const totalWorkOrders = workOrders.length;

  const openWorkOrders = workOrders.filter(
    (item) => item.status === "OPEN",
  ).length;

  const inProgressWorkOrders = workOrders.filter(
    (item) => item.status === "IN_PROGRESS",
  ).length;

  const completedWorkOrders = workOrders.filter(
    (item) => item.status === "COMPLETED",
  ).length;

  // Gunakan tanggal lokal agar perbandingan tanggal tidak bergeser
  // karena perbedaan timezone.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueWorkOrders = workOrders.filter((item) => {
    if (
      item.status === "COMPLETED" ||
      item.status === "CANCELLED"
    ) {
      return false;
    }

    if (!item.scheduledDate) {
      return false;
    }

    const scheduledDateString = item.scheduledDate.slice(0, 10);
    const scheduledDate = new Date(
      `${scheduledDateString}T00:00:00`,
    );

    return (
      !Number.isNaN(scheduledDate.getTime()) &&
      scheduledDate < today
    );
  }).length;

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading maintenance overview...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load maintenance overview
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Maintenance work order data could not be retrieved.
          Please check the API connection and try again.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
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
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Maintenance Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of maintenance work orders and their current status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewStatCard
          title="Total Work Orders"
          value={totalWorkOrders}
          description="All registered maintenance work orders"
          icon={ClipboardList}
        />

        <OverviewStatCard
          title="Open"
          value={openWorkOrders}
          description="Work orders waiting to be started"
          icon={Clock3}
          iconClassName="bg-yellow-100 text-yellow-700"
        />

        <OverviewStatCard
          title="In Progress"
          value={inProgressWorkOrders}
          description="Work orders currently in progress"
          icon={PlayCircle}
          iconClassName="bg-blue-100 text-blue-700"
        />

        <OverviewStatCard
          title="Completed"
          value={completedWorkOrders}
          description="Successfully completed work orders"
          icon={CheckCircle2}
          iconClassName="bg-green-100 text-green-700"
        />

        <OverviewStatCard
          title="Overdue"
          value={overdueWorkOrders}
          description="Past scheduled date and not yet completed"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-700"
        />
      </div>
    </section>
  );
}

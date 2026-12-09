"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { MaintenancePlanCreateForm } from "./maintenance-plan-create-form";
import { useMaintenancePlans } from "../hooks/use-maintenance";
import { useAssets } from "@/features/assets/hooks/use-assets";
import type { MaintenancePlan } from "../types/maintenance";

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function getActiveLabel(isActive: boolean) {
  return isActive ? "Active" : "Inactive";
}

function getActiveClass(isActive: boolean) {
  return isActive
    ? "bg-green-100 text-green-700"
    : "bg-gray-100 text-gray-700";
}

function getMaintenanceScheduleStatus(plan: MaintenancePlan) {
  if (!plan.isActive) return "Inactive";
  if (!plan.nextMaintenanceDate) return "Not Scheduled";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextDate = new Date(
    `${plan.nextMaintenanceDate}T00:00:00`
  );

  if (nextDate < today) return "Overdue";

  if (nextDate.getTime() === today.getTime()) {
    return "Due Today";
  }

  return "Upcoming";
}

function getScheduleClass(status: string) {
  switch (status) {
    case "Overdue":
      return "bg-red-100 text-red-700";
    case "Due Today":
      return "bg-yellow-100 text-yellow-700";
    case "Upcoming":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export function MaintenancePlanTable() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [assetId, setAssetId] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  // Maintenance Plans query
  const {
    data: plans,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMaintenancePlans({
    search: debouncedSearch || undefined,
    assetId: assetId || undefined,
    isActive:
      activeFilter === ""
        ? undefined
        : activeFilter === "true",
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
    searchInput || assetId || activeFilter
  );

  function resetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setAssetId("");
    setActiveFilter("");
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Loading maintenance plans...
        </p>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          Failed to load maintenance plans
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
            setIsCreateFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Maintenance Plan
        </button>
      </div>

      {/* Success Notification */}
      {createSuccess && (
        <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Maintenance Plan berhasil dibuat.
        </div>
      )}

      {/* Create Maintenance Plan Form */}
      {isCreateFormOpen && (
        <MaintenancePlanCreateForm
          onClose={() => setIsCreateFormOpen(false)}
          onCreated={() => {
            setIsCreateFormOpen(false);
            setCreateSuccess(true);
          }}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label
            htmlFor="maintenance-plan-search"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Search Maintenance Plan
          </label>

          <input
            id="maintenance-plan-search"
            type="text"
            value={searchInput}
            onChange={(event) =>
              setSearchInput(event.target.value)
            }
            placeholder="Search plan, description, or asset..."
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="w-full md:w-64">
          <label
            htmlFor="maintenance-plan-asset"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Asset
          </label>

          <select
            id="maintenance-plan-asset"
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

        <div className="w-full md:w-44">
          <label
            htmlFor="maintenance-plan-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Plan Status
          </label>

          <select
            id="maintenance-plan-status"
            value={activeFilter}
            onChange={(event) =>
              setActiveFilter(event.target.value)
            }
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {/* Table Information */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {plans?.length ?? 0} maintenance plan(s) found
        </p>

        {isFetching && (
          <p className="text-xs text-gray-500">
            Updating...
          </p>
        )}
      </div>

      {/* Maintenance Plan Table */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="min-w-250 w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Plan Name
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Interval
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Start Date
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Next Maintenance
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Schedule
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {plans && plans.length > 0 ? (
              plans.map((plan) => {
                const scheduleStatus =
                  getMaintenanceScheduleStatus(plan);

                return (
                  <tr
                    key={plan.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {plan.planName}
                      </div>

                      <div className="mt-1 max-w-xs truncate text-xs text-gray-500">
                        {plan.description}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {plan.assetCode}
                      </div>

                      <div className="text-xs text-gray-500">
                        {plan.assetName}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      Every {plan.intervalDays} days
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      {formatDate(plan.startDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      {formatDate(plan.nextMaintenanceDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getScheduleClass(scheduleStatus)}`}
                      >
                        {scheduleStatus}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getActiveClass(plan.isActive)}`}
                      >
                        {getActiveLabel(plan.isActive)}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-sm text-gray-500"
                >
                  {hasFilters
                    ? "No maintenance plans match your filters."
                    : "No maintenance plans available."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

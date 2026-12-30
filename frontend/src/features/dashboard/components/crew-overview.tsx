"use client";

import {
  AlertCircle,
  ClipboardList,
  RefreshCw,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import { useEmployees } from "@/features/crew/hooks/use-crew";
import { useFieldAssignments } from "@/features/crew/hooks/use-field-assignments";
import { OverviewStatCard } from "./overview-stat-card";

export function CrewOverview() {
  const {
    data: employees = [],
    isLoading: isLoadingEmployees,
    isError: isEmployeesError,
    refetch: refetchEmployees,
    isFetching: isFetchingEmployees,
  } = useEmployees();

  const {
    data: fieldAssignments = [],
    isLoading: isLoadingAssignments,
    isError: isAssignmentsError,
    refetch: refetchAssignments,
    isFetching: isFetchingAssignments,
  } = useFieldAssignments();

  const isLoading = isLoadingEmployees || isLoadingAssignments;
  const hasError = isEmployeesError || isAssignmentsError;
  const isFetching = isFetchingEmployees || isFetchingAssignments;

  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.isActive,
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => !employee.isActive,
  ).length;

  const totalFieldAssignments = fieldAssignments.length;

  const handleRefresh = async () => {
    await Promise.all([
      refetchEmployees(),
      refetchAssignments(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading crew overview...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load crew overview
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Employee or field assignment data could not be retrieved.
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
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Crew & Field Operations Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of employees and field assignments.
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
          title="Total Employees"
          value={totalEmployees}
          description="All registered employees"
          icon={Users}
        />

        <OverviewStatCard
          title="Active Employees"
          value={activeEmployees}
          description="Currently active employees"
          icon={UserCheck}
          iconClassName="bg-green-100 text-green-700"
        />

        <OverviewStatCard
          title="Inactive Employees"
          value={inactiveEmployees}
          description="Currently inactive employees"
          icon={UserX}
          iconClassName="bg-gray-100 text-gray-600"
        />

        <OverviewStatCard
          title="Field Assignments"
          value={totalFieldAssignments}
          description="All registered field assignments"
          icon={ClipboardList}
          iconClassName="bg-blue-100 text-blue-700"
        />
      </div>
    </section>
  );
}

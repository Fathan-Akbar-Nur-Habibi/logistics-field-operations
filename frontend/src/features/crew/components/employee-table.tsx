"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useEmployees } from "@/features/crew/hooks/use-crew";
import type { EmployeeQuery } from "@/features/crew/types/employee";

function formatDate(value: string) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function EmployeeTable() {
  // Search state
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Filter state
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // Debounce search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  // API query parameters
  const queryParams: EmployeeQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      department: selectedDepartment || undefined,
      position: selectedPosition || undefined,
      isActive:
        selectedStatus === "ALL"
          ? undefined
          : selectedStatus === "ACTIVE",
    }),
    [
      debouncedSearch,
      selectedDepartment,
      selectedPosition,
      selectedStatus,
    ]
  );

  // Fetch employees
  const {
    data: employees,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useEmployees(queryParams);

  // Employee list
  const employeeList = useMemo(
    () => employees ?? [],
    [employees]
  );

  // Department options
  const departmentOptions = useMemo(
    () =>
      Array.from(
        new Set(
          employeeList
            .map((employee) => employee.department)
            .filter(Boolean)
        )
      ).sort(),
    [employeeList]
  );

  // Position options
  const positionOptions = useMemo(
    () =>
      Array.from(
        new Set(
          employeeList
            .map((employee) => employee.position)
            .filter(Boolean)
        )
      ).sort(),
    [employeeList]
  );

  // Reset filters
  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setSelectedDepartment("");
    setSelectedPosition("");
    setSelectedStatus("ALL");
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading employees...
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load employees."}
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
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="space-y-4 rounded-lg border p-4">
        <div>
          <h2 className="font-semibold">Search & Filters</h2>

          <p className="text-sm text-muted-foreground">
            Search and filter employees by department, position, and status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="space-y-2">
            <label
              htmlFor="employee-search"
              className="text-sm font-medium"
            >
              Search
            </label>

            <input
              id="employee-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Department */}
          <div className="space-y-2">
            <label
              htmlFor="employee-department"
              className="text-sm font-medium"
            >
              Department
            </label>

            <select
              id="employee-department"
              value={selectedDepartment}
              onChange={(event) =>
                setSelectedDepartment(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Departments</option>

              {departmentOptions.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          {/* Position */}
          <div className="space-y-2">
            <label
              htmlFor="employee-position"
              className="text-sm font-medium"
            >
              Position
            </label>

            <select
              id="employee-position"
              value={selectedPosition}
              onChange={(event) =>
                setSelectedPosition(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Positions</option>

              {positionOptions.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label
              htmlFor="employee-status"
              className="text-sm font-medium"
            >
              Status
            </label>

            <select
              id="employee-status"
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* Filter Summary and Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {employeeList.length}
            </span>{" "}
            employees
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Reset Filters
            </button>

            <Link
              href="/crew/employees/create"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              + Create Employee
            </Link>
          </div>
        </div>
      </div>

      {/* Employee Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Total Employees:{" "}
          <span className="font-semibold text-foreground">
            {employeeList.length}
          </span>
        </p>

        {isFetching && (
          <p className="text-xs text-muted-foreground">
            Updating employees...
          </p>
        )}
      </div>

      {/* Employee Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-300 text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b text-left">
              <th className="px-4 py-3 font-semibold">
                Employee Number
              </th>

              <th className="px-4 py-3 font-semibold">
                Full Name
              </th>

              <th className="px-4 py-3 font-semibold">
                Department
              </th>

              <th className="px-4 py-3 font-semibold">
                Position
              </th>

              <th className="px-4 py-3 font-semibold">
                Email
              </th>

              <th className="px-4 py-3 font-semibold">
                Phone Number
              </th>

              <th className="px-4 py-3 font-semibold">
                Hire Date
              </th>

              <th className="px-4 py-3 text-center font-semibold">
                Status
              </th>
              <th className="px-4 py-3 text-center font-semibold"> 
                  Actions
              </th>
              {/* Actions Header */}
              <th className="px-4 py-3 text-center font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {employeeList.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No employees found.
                </td>
              </tr>
            ) : (
              employeeList.map((employee) => (
                <tr
                  key={employee.id}
                  className="border-b last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3 font-medium whitespace-nowrap">
                    {employee.employeeNumber}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {employee.fullName}
                  </td>

                  <td className="px-4 py-3">
                    {employee.department}
                  </td>

                  <td className="px-4 py-3">
                    {employee.position}
                  </td>

                  <td className="px-4 py-3">
                    {employee.email || "-"}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {employee.phoneNumber || "-"}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDate(employee.hireDate)}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        employee.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {employee.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <Link href={`/crew/employees/${employee.id}`}
                          className="inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                      >
                        View
                      </Link>
                      <Link href={`/crew/employees/${employee.id}/edit`}
                          className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                  {/* Edit Action */}
                  <td className="px-4 py-3 text-center">
                    <Link
                      href={`/crew/employees/${employee.id}/edit`}
                      className="inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                    >
                      Edit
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

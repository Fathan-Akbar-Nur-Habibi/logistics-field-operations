"use client";
import Link from "next/link";
import { useState } from "react";
import { useFieldAssignments } from "../hooks/use-field-assignments";
import type { FieldAssignmentQuery } from "../types/field-assignment";
import { FieldAssignmentListSkeleton } from "./field-assignment-skeleton";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


function getPriorityStyle(priority: string) {
  switch (priority.toUpperCase()) {
    case "URGENT":
      return "bg-purple-100 text-purple-700 ring-1 ring-purple-200";
    case "HIGH":
      return "bg-red-100 text-red-700 ring-1 ring-red-200";
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200";
    case "LOW":
      return "bg-green-100 text-green-700 ring-1 ring-green-200";
    default:
      return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  }
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "PLANNED":
      return "bg-blue-100 text-blue-700 ring-1 ring-blue-200";
    case "IN_PROGRESS":
      return "bg-amber-100 text-amber-700 ring-1 ring-amber-200";
    case "COMPLETED":
      return "bg-green-100 text-green-700 ring-1 ring-green-200";
    case "CANCELLED":
      return "bg-red-100 text-red-700 ring-1 ring-red-200";
    default:
      return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  }
}

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}


export function FieldAssignmentTable() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [startDateFrom, setStartDateFrom] = useState("");
  const [startDateTo, setStartDateTo] = useState("");

  const filters: FieldAssignmentQuery = {
    search: search.trim() || undefined,
    status: status || undefined,
    priority: priority || undefined,
    startDateFrom: startDateFrom || undefined,
    startDateTo: startDateTo || undefined,
  };

  const {
    data: assignments,
    isLoading,
    isError,
    error,
    refetch,
  } = useFieldAssignments(filters);

  const handleResetFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setStartDateFrom("");
    setStartDateTo("");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "" ||
    priority !== "" ||
    startDateFrom !== "" ||
    startDateTo !== "";

  return (
    <div className="space-y-5">
      {/* Search and Filters */}
      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-semibold">Search & Filters</h2>
          <p className="text-sm text-muted-foreground">
            Search and filter field assignments based on their details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {/* Search */}
          <div className="space-y-2">
            <label
              htmlFor="assignment-search"
              className="text-sm font-medium"
            >
              Search Assignment
            </label>
            <input
              id="assignment-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search assignment number or title..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label
              htmlFor="assignment-status"
              className="text-sm font-medium"
            >
              Status
            </label>
            <select
              id="assignment-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Status</option>
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label
              htmlFor="assignment-priority"
              className="text-sm font-medium"
            >
              Priority
            </label>
            <select
              id="assignment-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          {/* Start Date From */}
          <div className="space-y-2">
            <label
              htmlFor="assignment-date-from"
              className="text-sm font-medium"
            >
              Start Date From
            </label>
            <input
              id="assignment-date-from"
              type="date"
              value={startDateFrom}
              max={startDateTo || undefined}
              onChange={(event) => setStartDateFrom(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Start Date To */}
          <div className="space-y-2">
            <label
              htmlFor="assignment-date-to"
              className="text-sm font-medium"
            >
              Start Date To
            </label>
            <input
              id="assignment-date-to"
              type="date"
              value={startDateTo}
              min={startDateFrom || undefined}
              onChange={(event) => setStartDateTo(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Reset */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="h-10 w-full rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Assignment Table */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold">Field Assignments</h2>
            <p className="text-sm text-muted-foreground">
              List of field assignments and their current status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="h-9 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <FieldAssignmentListSkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <span className="text-xl text-red-600">!</span>
            </div>
            <div>
              <h3 className="font-semibold">Failed to Load Assignments</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {error instanceof Error ? error.message
                : "Something went wrong while retrieving field assignments."}
                </p>
           </div>
          <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Try Again
          </button>
          </div>
        ) 
         : !assignments || assignments.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <span className="text-2xl">📋</span>
              </div>
            <div>
              <h3 className="font-semibold">No Field Assignments Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
               {hasActiveFilters
                ? "No assignments match your current search or filter criteria."
                : "There are currently no field assignments available."}
             </p>
          </div>
            {hasActiveFilters && (
           <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
           >
             Clear Filters
            </button>
           )}
        </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b text-left">
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Assignment Number
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Title
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Location
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Start Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    End Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Priority
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-center font-medium">
                    Members
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                      Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {assignments.map((assignment) => (
                  <tr
                    key={assignment.id}
                    className="border-b last:border-0 hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                      {assignment.assignmentNumber}
                    </td>

                    <td className="min-w-45 px-4 py-3">
                      {assignment.title}
                    </td>

                    <td className="min-w-40 px-4 py-3">
                      <div>{assignment.locationName}</div>
                      <div className="text-xs text-muted-foreground">
                        {assignment.locationCode}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(assignment.startDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(assignment.endDate)}
                    </td>

                    <td className="px-4 py-3">
                      <span
                         className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getPriorityStyle(
                         assignment.priority)}`}
                       >
                        {formatStatus(assignment.priority)}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                         className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                        assignment.status)}`}
                      >
                       {formatStatus(assignment.status)}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      {assignment.members?.length ?? 0}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/crew/field-assignments/${assignment.id}`}
                          className="inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                      >
                        View
                      </Link>
                       <Link href={`/crew/field-assignments/${assignment.id}/edit`}
                            className="inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                        >
                           Edit
                        </Link>
                     </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !isError && assignments && assignments.length > 0 && (
          <div className="border-t px-4 py-3 text-sm text-muted-foreground">
            Showing {assignments.length} field assignment(s).
          </div>
        )}
      </div>
    </div>
  );
}

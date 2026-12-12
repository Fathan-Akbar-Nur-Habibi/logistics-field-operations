"use client";
import { useState } from "react";
import { useShifts } from "../hooks/use-shifts";
import Link from "next/link";
type ActiveFilter = "all" | "active" | "inactive";

function formatTime(value: string) {
  return value?.slice(0, 5) ?? "-";
}

function formatDate(value: string) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ShiftTable() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<ActiveFilter>("all");

  const queryParams = {
    ...(search.trim() && { search: search.trim() }),
    ...(activeFilter !== "all" && {
      isActive: activeFilter === "active",
    }),
  };

  const { data: shifts, isLoading, isError, error } =
    useShifts(queryParams);

  const hasFilter =
    search.trim() !== "" || activeFilter !== "all";

  function handleReset() {
    setSearch("");
    setActiveFilter("all");
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading shift data...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/30 p-8 text-center">
        <p className="font-medium text-destructive">
          Failed to load shift data.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>
      </div>
    );
  }

  const shiftList = shifts ?? [];

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-end">
        <div className="flex-1 space-y-2">
          <label
            htmlFor="shift-search"
            className="text-sm font-medium"
          >
            Search Shift
          </label>

          <input
            id="shift-search"
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by shift code or name..."
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="w-full space-y-2 md:w-48">
          <label
            htmlFor="shift-status"
            className="text-sm font-medium"
          >
            Status
          </label>

          <select
            id="shift-status"
            value={activeFilter}
            onChange={(event) =>
              setActiveFilter(event.target.value as ActiveFilter)
            }
            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={!hasFilter}
          className="h-10 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset Filter
        </button>
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">
            {shiftList.length}
          </span>{" "}
          shift(s)
        </p>
      </div>

      {/* Table */}
      {shiftList.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          <h2 className="font-semibold">No shifts found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasFilter
              ? "Try changing your search or filter criteria."
              : "No shift data is available yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium">Shift Code</th>
                <th className="px-4 py-3 font-medium">Shift Name</th>
                <th className="px-4 py-3 font-medium">Start Time</th>
                <th className="px-4 py-3 font-medium">End Time</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created At</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {shiftList.map((shift) => (
                <tr
                  key={shift.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    {shift.code}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {shift.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatTime(shift.startTime)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatTime(shift.endTime)}
                  </td>
                  <td className="px-4 py-3">
                    {shift.description || "-"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        shift.isActive
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      }`}
                    >
                      {shift.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDate(shift.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                    <Link href={`/crew/shifts/${shift.id}`}
                        className="font-medium text-primary hover:underline"
                    >
                      View
                    </Link>
                    <Link href={`/crew/shifts/${shift.id}/edit`}
                      className="font-medium text-primary hover:underline"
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
    </div>
  );
}

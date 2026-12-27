"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useMaterialRequests } from "../hooks/use-material-requests";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string | null): string {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusClass(status: string): string {
  switch (status.toUpperCase()) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";
    case "APPROVED":
      return "bg-blue-100 text-blue-800";
    case "IN_PROGRESS":
      return "bg-indigo-100 text-indigo-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "REJECTED":
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export function MaterialRequestTable() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [requestingLocationId, setRequestingLocationId] =
    useState("");
  const [destinationLocationId, setDestinationLocationId] =
    useState("");
  const [requestDateFrom, setRequestDateFrom] = useState("");
  const [requestDateTo, setRequestDateTo] = useState("");

  // Debounce search input selama 350 ms.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: materialRequests,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useMaterialRequests({
    search: search || undefined,
    status: status || undefined,
    priority: priority.trim() || undefined,
    requestingLocationId: requestingLocationId || undefined,
    destinationLocationId: destinationLocationId || undefined,
    requestDateFrom: requestDateFrom || undefined,
    requestDateTo: requestDateTo || undefined,
  });

  const {
    data: locations,
    isLoading: isLoadingLocations,
  } = useAssetLocations();

  const hasFilters =
    searchInput !== "" ||
    status !== "" ||
    priority !== "" ||
    requestingLocationId !== "" ||
    destinationLocationId !== "" ||
    requestDateFrom !== "" ||
    requestDateTo !== "";

  function handleResetFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPriority("");
    setRequestingLocationId("");
    setDestinationLocationId("");
    setRequestDateFrom("");
    setRequestDateTo("");
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Search & Filter
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Find material requests using the available filters.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasFilters}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Search */}
          <div>
            <label
              htmlFor="material-request-search"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Search
            </label>
            <input
              id="material-request-search"
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search request number..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="material-request-status"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Status
            </label>
            <select
              id="material-request-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label
              htmlFor="material-request-priority"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Priority
            </label>
            <input
              id="material-request-priority"
              type="text"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value)
              }
              maxLength={20}
              placeholder="Enter priority..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Requesting Location */}
          <div>
            <label
              htmlFor="requesting-location"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Requesting Location
            </label>
            <select
              id="requesting-location"
              value={requestingLocationId}
              onChange={(event) =>
                setRequestingLocationId(event.target.value)
              }
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">All Requesting Locations</option>
              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </div>

          {/* Destination Location */}
          <div>
            <label
              htmlFor="destination-location"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Destination Location
            </label>
            <select
              id="destination-location"
              value={destinationLocationId}
              onChange={(event) =>
                setDestinationLocationId(event.target.value)
              }
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">All Destination Locations</option>
              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </div>

          {/* Request Date From */}
          <div>
            <label
              htmlFor="request-date-from"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Request Date From
            </label>
            <input
              id="request-date-from"
              type="date"
              value={requestDateFrom}
              max={requestDateTo || undefined}
              onChange={(event) =>
                setRequestDateFrom(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Request Date To */}
          <div>
            <label
              htmlFor="request-date-to"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Request Date To
            </label>
            <input
              id="request-date-to"
              type="date"
              value={requestDateTo}
              min={requestDateFrom || undefined}
              onChange={(event) =>
                setRequestDateTo(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* Material Request Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Material Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              List of material requests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading material requests...
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">
              Failed to load material requests.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : !materialRequests || materialRequests.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-gray-700">
              No material requests found.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Request Number
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Requesting Location
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Destination
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Request Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Required Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Priority
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {materialRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-900">
                      {request.requestNumber}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      <div className="font-medium">
                        {request.requestingLocationName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {request.requestingLocationCode}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      <div className="font-medium">
                        {request.destinationLocationName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {request.destinationLocationCode}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {formatDate(request.requestDate)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {formatDate(request.requiredDate)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                      {request.priority}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(request.status)}`}
                      >
                        {request.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <Link
                        href={`/logistics/material-requests/${request.id}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading &&
          !isError &&
          materialRequests &&
          materialRequests.length > 0 && (
            <div className="border-t border-gray-200 px-5 py-3 text-sm text-gray-500">
              Showing {materialRequests.length} material request(s)
            </div>
          )}
      </div>
    </div>
  );
}

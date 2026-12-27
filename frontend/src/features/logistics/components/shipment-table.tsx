"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useShipments } from "../hooks/use-shipments";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import type { Shipment } from "../types/shipment";

type ShipmentStatus =
  | "PREPARING"
  | "IN_TRANSIT"
  | "DELAYED"
  | "DELIVERED"
  | "CANCELLED";

const shipmentStatuses: {
  value: ShipmentStatus;
  label: string;
}[] = [
  { value: "PREPARING", label: "Preparing" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "DELAYED", label: "Delayed" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

function getStatusBadge(status: ShipmentStatus) {
  const styles: Record<ShipmentStatus, string> = {
    PREPARING: "bg-yellow-100 text-yellow-700",
    IN_TRANSIT: "bg-blue-100 text-blue-700",
    DELAYED: "bg-red-100 text-red-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-600",
  };

  const labels: Record<ShipmentStatus, string> = {
    PREPARING: "Preparing",
    IN_TRANSIT: "In Transit",
    DELAYED: "Delayed",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${styles[status] ?? "bg-gray-100 text-gray-600"}`}
    >
      {labels[status] ?? status}
    </span>
  );
}

function formatDate(value: string | null): string {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function ShipmentTable() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [originLocationId, setOriginLocationId] = useState("");
  const [destinationLocationId, setDestinationLocationId] = useState("");
  const [shippedAtFrom, setShippedAtFrom] = useState("");
  const [shippedAtTo, setShippedAtTo] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useShipments({
    search: search || undefined,
    status: status || undefined,
    originLocationId: originLocationId || undefined,
    destinationLocationId: destinationLocationId || undefined,
    shippedAtFrom: shippedAtFrom || undefined,
    shippedAtTo: shippedAtTo || undefined,
  });

  const {
    data: locations,
    isLoading: isLoadingLocations,
  } = useAssetLocations();

  const shipments: Shipment[] = Array.isArray(data) ? data : [];

  const hasActiveFilters =
    Boolean(searchInput) ||
    Boolean(status) ||
    Boolean(originLocationId) ||
    Boolean(destinationLocationId) ||
    Boolean(shippedAtFrom) ||
    Boolean(shippedAtTo);

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setOriginLocationId("");
    setDestinationLocationId("");
    setShippedAtFrom("");
    setShippedAtTo("");
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Shipment Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor shipment activities.
          </p>
        </div>

        <Link
          href="/logistics/shipments/create"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Create Shipment
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 border-b border-gray-200 p-5">
        <div>
          <label
            htmlFor="shipment-search"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Search Shipment
          </label>

          <input
            id="shipment-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by shipment number or tracking number..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Status */}
          <div>
            <label
              htmlFor="shipment-status"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Shipment Status
            </label>

            <select
              id="shipment-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Status</option>

              {shipmentStatuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* Origin Location */}
          <div>
            <label
              htmlFor="shipment-origin"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Origin Location
            </label>

            <select
              id="shipment-origin"
              value={originLocationId}
              onChange={(event) =>
                setOriginLocationId(event.target.value)
              }
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">All Origin Locations</option>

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
              htmlFor="shipment-destination"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Destination Location
            </label>

            <select
              id="shipment-destination"
              value={destinationLocationId}
              onChange={(event) =>
                setDestinationLocationId(event.target.value)
              }
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">All Destination Locations</option>

              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </div>

          {/* Shipped Date From */}
          <div>
            <label
              htmlFor="shipment-date-from"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Shipped Date From
            </label>

            <input
              id="shipment-date-from"
              type="date"
              value={shippedAtFrom}
              max={shippedAtTo || undefined}
              onChange={(event) =>
                setShippedAtFrom(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Shipped Date To */}
          <div>
            <label
              htmlFor="shipment-date-to"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Shipped Date To
            </label>

            <input
              id="shipment-date-to"
              type="date"
              value={shippedAtTo}
              min={shippedAtFrom || undefined}
              onChange={(event) =>
                setShippedAtTo(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Reset Filter */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="p-5">
        {/* Loading State */}
        {isLoading && (
          <div className="flex min-h-48 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

              <p className="mt-3 text-sm text-gray-500">
                Loading shipment data...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <h3 className="font-semibold text-red-700">
              Failed to load shipments
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && shipments.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
            <h3 className="font-medium text-gray-800">
              No shipments found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {hasActiveFilters
                ? "Try changing your search or filter criteria."
                : "No shipments have been created yet."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Shipment Table */}
        {!isLoading && !isError && shipments.length > 0 && (
          <>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-medium text-gray-900">
                  {shipments.length}
                </span>{" "}
                shipment(s)
              </p>

              {isFetching && (
                <span className="text-xs text-gray-400">
                  Updating...
                </span>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-250 border-collapse text-left text-sm">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Shipment Number
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Tracking Number
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Origin
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Destination
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Carrier
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Shipped Date
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Estimated Arrival
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 font-semibold text-gray-700">
                      Status
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-center font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {shipments.map((shipment) => (
                    <tr
                      key={shipment.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                        <Link
                          href={`/logistics/shipments/${shipment.id}`}
                          className="hover:text-blue-600 hover:underline"
                        >
                          {shipment.shipmentNumber}
                        </Link>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {shipment.trackingNumber || "-"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        <div className="font-medium text-gray-800">
                          {shipment.originLocationCode}
                        </div>
                        <div className="text-xs text-gray-500">
                          {shipment.originLocationName}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        <div className="font-medium text-gray-800">
                          {shipment.destinationLocationCode}
                        </div>
                        <div className="text-xs text-gray-500">
                          {shipment.destinationLocationName}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {shipment.carrierName || "-"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {formatDate(shipment.shippedAt)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {formatDate(shipment.estimatedArrivalAt)}
                      </td>

                      <td className="px-4 py-3">
                        {getStatusBadge(
                          shipment.status as ShipmentStatus
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <Link
                          href={`/logistics/shipments/${shipment.id}`}
                          className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

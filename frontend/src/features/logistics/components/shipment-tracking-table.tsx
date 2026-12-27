"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Eye, Package, RefreshCw } from "lucide-react";
import { useShipments } from "../hooks/use-shipments";

function formatDateTime(value: string | null): string {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    PREPARING: "bg-yellow-100 text-yellow-700",
    IN_TRANSIT: "bg-blue-100 text-blue-700",
    DELAYED: "bg-red-100 text-red-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-600",
  };

  const labels: Record<string, string> = {
    PREPARING: "Preparing",
    IN_TRANSIT: "In Transit",
    DELAYED: "Delayed",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {labels[status] ?? status}
    </span>
  );
}

export function ShipmentTrackingTable() {
  const { data: shipments, isLoading, isError, error, refetch, isFetching } =
    useShipments();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredShipments = useMemo(() => {
    const shipmentList = shipments ?? [];
    const keyword = search.trim().toLowerCase();

    return shipmentList.filter((shipment) => {
      const matchesSearch =
        !keyword ||
        shipment.shipmentNumber.toLowerCase().includes(keyword) ||
        (shipment.trackingNumber ?? "").toLowerCase().includes(keyword) ||
        shipment.originLocationName.toLowerCase().includes(keyword) ||
        shipment.destinationLocationName.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" || shipment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shipments, search, statusFilter]);

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading shipment tracking...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-red-700">
          Failed to load shipment tracking
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Search and Filter */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search shipment number, tracking number, or location..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:w-48"
          >
            <option value="ALL">All Statuses</option>
            <option value="PREPARING">Preparing</option>
            <option value="IN_TRANSIT">In Transit</option>
            <option value="DELAYED">Delayed</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-900">
              {filteredShipments.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-900">
              {shipments?.length ?? 0}
            </span>{" "}
            shipments
          </p>

          {(search || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Shipment Tracking List */}
      {!filteredShipments.length ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-gray-300" />

          <h3 className="mt-3 font-semibold text-gray-900">
            No shipments found
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {search || statusFilter !== "ALL"
              ? "Try changing your search keyword or status filter."
              : "There are no shipments available for tracking yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-250 text-left text-sm">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Shipment
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Tracking Number
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Route
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Shipped Date
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Estimated Arrival
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredShipments.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="font-medium text-gray-900">
                        {shipment.shipmentNumber}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {shipment.carrierName || "No carrier"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                      {shipment.trackingNumber || "-"}
                    </td>

                    <td className="min-w-56 px-4 py-4">
                      <p className="font-medium text-gray-900">
                        {shipment.originLocationName}
                      </p>
                      <p className="my-1 text-xs text-gray-400">to</p>
                      <p className="font-medium text-gray-900">
                        {shipment.destinationLocationName}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {getStatusBadge(shipment.status)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                      {formatDateTime(shipment.shippedAt)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                      {formatDateTime(shipment.estimatedArrivalAt)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <Link
                        href={`/logistics/shipments/${shipment.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye className="h-4 w-4" />
                        Track Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

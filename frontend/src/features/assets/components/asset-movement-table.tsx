"use client";

import { useState } from "react";
import { useAssetMovements } from "../hooks/use-assets";

function formatDateTime(value: string) {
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

export function AssetMovementTable() {
  const [search, setSearch] = useState("");

  const {
    data: movements,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAssetMovements();

  const filteredMovements = (movements ?? []).filter((movement) => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return true;

    return [
      movement.assetCode,
      movement.assetName,
      movement.fromLocationName,
      movement.toLocationName,
      movement.reason,
    ].some((value) => value?.toLowerCase().includes(keyword));
  });

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Loading asset movement history...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          Failed to load asset movement history.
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
      {/* Search */}
      <div className="rounded-lg border bg-white p-4">
        <label
          htmlFor="movement-search"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Search Movement
        </label>

        <input
          id="movement-search"
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search asset code, name, location, or reason..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Table Information */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {filteredMovements.length} movement(s) found
        </p>

        {isFetching && (
          <p className="text-xs text-gray-500">
            Updating...
          </p>
        )}
      </div>

      {/* Movement Table */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-275 divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Date
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset Code
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset Name
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                From Location
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                To Location
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Reason
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {filteredMovements.length > 0 ? (
              filteredMovements.map((movement) => (
                <tr
                  key={movement.id}
                  className="hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {formatDateTime(movement.movementDate)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {movement.assetCode}
                  </td>

                  <td className="px-4 py-3 text-sm text-gray-700">
                    {movement.assetName}
                  </td>

                  <td className="px-4 py-3 text-sm text-gray-700">
                    {movement.fromLocationName || "-"}
                  </td>

                  <td className="px-4 py-3 text-sm text-gray-700">
                    {movement.toLocationName || "-"}
                  </td>

                  <td className="px-4 py-3 text-sm text-gray-700">
                    {movement.reason || "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-gray-500"
                >
                  {search.trim()
                    ? "No movement history matches your search."
                    : "No asset movement history available."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useInventoryStocks } from "../hooks/use-inventory-items";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function InventoryStockTable() {
  const [itemName, setItemName] = useState("");
const [locationName, setLocationName] = useState("");

const [appliedItemName, setAppliedItemName] = useState("");
const [appliedLocationName, setAppliedLocationName] = useState("");
const {
  data: stocks,
  isLoading,
  isError,
  error,
  refetch,
} = useInventoryStocks({
  itemName: appliedItemName || undefined,
  locationName: appliedLocationName || undefined,
});

  function handleFilter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setAppliedItemName(itemName.trim());
  setAppliedLocationName(locationName.trim());
  }
function handleReset() {
  setItemName("");
  setLocationName("");
  setAppliedItemName("");
  setAppliedLocationName("");
}

  return (
    <div className="space-y-5">
      {/* Filter Section */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-900">
            Filter Inventory Stocks
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Filter stock records by item or storage location.
          </p>
        </div>

        <form
          onSubmit={handleFilter}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label
              htmlFor="itemName"
              className="text-sm font-medium text-gray-700"
            >
              Item ID
            </label>

            <input
              id="itemName"
              type="text"
              value={itemName}
              onChange={(event) => setItemName(event.target.value)}
              placeholder="Enter itemName"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="locationName"
              className="text-sm font-medium text-gray-700"
            >
              Location ID
            </label>

            <input
              id="locationName"
              type="text"
              value={locationName}
              onChange={(event) => setLocationName(event.target.value)}
              placeholder="Enter location Name"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Apply Filter
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      {/* Stock Table */}
      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
            <p className="mt-3 text-sm text-gray-500">
              Loading inventory stocks...
            </p>
          </div>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Failed to load inventory stocks
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "An unexpected error occurred."}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : !stocks || stocks.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            No inventory stocks found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            No stock records match the selected filters.
          </p>

          {(appliedItemName || appliedLocationName) && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 text-sm font-medium text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-225 w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Item
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Location
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Quantity
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Reserved
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Available
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Minimum Stock
                  </th>

                  <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Stock Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {stocks.map((stock) => (
                  <tr key={stock.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <Link
                        href={`/inventory/${stock.itemId}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {stock.itemName}
                      </Link>

                      <p className="mt-1 text-xs text-gray-500">
                        {stock.itemCode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {stock.locationName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {stock.locationCode}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {formatNumber(stock.quantity)}
                    </td>

                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {formatNumber(stock.reservedQuantity)}
                    </td>

                    <td className="px-5 py-4 text-right text-sm font-semibold text-gray-900">
                      {formatNumber(stock.availableQuantity)}
                    </td>

                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {formatNumber(stock.minimumStock)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      {stock.isBelowMinimumStock ? (
                        <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          Normal
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 px-5 py-3">
            <p className="text-sm text-gray-500">
              Total stock records: {stocks.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

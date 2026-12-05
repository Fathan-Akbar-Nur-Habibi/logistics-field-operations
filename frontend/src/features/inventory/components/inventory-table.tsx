"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { InventoryCreateForm } from "./inventory-create-form";
import { useInventoryItems } from "../hooks/use-inventory-items";
import type { InventoryItem } from "../types/inventory";

type ActiveFilter = "all" | "active" | "inactive";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getActiveFilterValue(
  filter: ActiveFilter
): boolean | undefined {
  if (filter === "active") {
    return true;
  }

  if (filter === "inactive") {
    return false;
  }

  return undefined;
}

function getStatusBadge(isActive: boolean) {
  return isActive ? (
    <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
      Active
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
      Inactive
    </span>
  );
}

export function InventoryTable() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
const [createSuccess, setCreateSuccess] = useState(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [searchInput]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useInventoryItems({
    search: search || undefined,
    isActive: getActiveFilterValue(activeFilter),
  });

  const items: InventoryItem[] = Array.isArray(data)
    ? data
    : [];

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Inventory Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage inventory items and stock information.
          </p>
        </div>

        <button
  type="button"
  onClick={() => {
    setCreateSuccess(false);
    setIsCreateFormOpen(true);
  }}
  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
>
  Add Inventory
</button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row">
        <div className="flex-1">
          <label
            htmlFor="inventory-search"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Search Inventory
          </label>

          <input
            id="inventory-search"
            type="search"
            value={searchInput}
            onChange={(event) =>
              setSearchInput(event.target.value)
            }
            placeholder="Search by item code or name..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="sm:w-48">
          <label
            htmlFor="inventory-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Status
          </label>

          <select
            id="inventory-status"
            value={activeFilter}
            onChange={(event) =>
              setActiveFilter(
                event.target.value as ActiveFilter
              )
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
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
                Loading inventory data...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <h3 className="font-semibold text-red-700">
              Failed to load inventory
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
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
            <h3 className="font-medium text-gray-800">
              No inventory items found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {searchInput || activeFilter !== "all"
                ? "Try changing your search or status filter."
                : "Inventory items have not been added yet."}
            </p>
          </div>
        )}

        {/* Inventory Table */}
        {!isLoading && !isError && items.length > 0 && (
          <>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-medium text-gray-900">
                  {items.length}
                </span>{" "}
                inventory item(s)
              </p>

              {isFetching && (
                <span className="text-xs text-gray-400">
                  Updating...
                </span>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-225 border-collapse text-left text-sm">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Item Code
                    </th>

                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Item Name
                    </th>

                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Category
                    </th>

                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Unit
                    </th>

                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      Minimum Stock
                    </th>

                    <th className="px-4 py-3 text-right font-semibold text-gray-700">
                      Unit Price
                    </th>

                    <th className="px-4 py-3 font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
  <Link
    href={`/inventory/${item.id}`}
    className="hover:text-blue-600 hover:underline"
  >
    {item.code}
  </Link>
</td>

                      <td className="px-4 py-3 text-gray-700">
                        <Link
  href={`/inventory/${item.id}`}
  className="font-medium text-gray-900 hover:text-blue-600 hover:underline"
>
  {item.name}
</Link>

                        {item.description && (
                          <div className="mt-1 max-w-xs truncate text-xs text-gray-400">
                            {item.description}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {item.itemCategoryName || "-"}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {item.unitOfMeasureName || "-"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                        {item.minimumStock}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                        {formatCurrency(item.unitPrice)}
                      </td>

                      <td className="px-4 py-3">
                        {getStatusBadge(item.isActive)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
{createSuccess && (
  <div
    role="status"
    className="mx-5 mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
  >
    Inventory item created successfully.
  </div>
)}

{isCreateFormOpen && (
  <InventoryCreateForm
    onClose={() => setIsCreateFormOpen(false)}
    onCreated={() => setCreateSuccess(true)}
  />
)}
    </section>
  );
}

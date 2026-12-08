"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAssets } from "../hooks/use-assets";
import {useAssetCategories,useAssetLocations,} from "../hooks/use-asset-lookups";
import type { AssetStatus } from "../types/asset";
import { AssetCreateForm } from "./asset-create-form";

const statusOptions: {
  label: string;
  value: "" | AssetStatus;
}[] = [
  { label: "All Status", value: "" },
  { label: "Available", value: "AVAILABLE" },
  { label: "In Use", value: "IN_USE" },
  { label: "Maintenance", value: "MAINTENANCE" },
  { label: "Retired", value: "RETIRED" },
];

function formatCurrency(value: number | null) {
  if (value === null) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusLabel(status: AssetStatus) {
  switch (status) {
    case "AVAILABLE":
      return "Available";
    case "IN_USE":
      return "In Use";
    case "MAINTENANCE":
      return "Maintenance";
    case "RETIRED":
      return "Retired";
    default:
      return status;
  }
}

function getStatusClass(status: AssetStatus) {
  switch (status) {
    case "AVAILABLE":
      return "bg-green-100 text-green-700";
    case "IN_USE":
      return "bg-blue-100 text-blue-700";
    case "MAINTENANCE":
      return "bg-yellow-100 text-yellow-700";
    case "RETIRED":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export function AssetTable() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<"" | AssetStatus>("");
  const [assetCategoryId, setAssetCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  // Debounce search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  const {
    data: assetPage,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAssets({
    search: debouncedSearch || undefined,
    status: status || undefined,
    assetCategoryId: assetCategoryId || undefined,
    locationId: locationId || undefined,
    pageNumber,
    pageSize,
  });
  const assets = assetPage?.items ?? [];
  const {
  data: categories,
  isLoading: isCategoriesLoading,
  isError: isCategoriesError,
} = useAssetCategories();

const {
  data: locations,
  isLoading: isLocationsLoading,
  isError: isLocationsError,
} = useAssetLocations(); 
  const hasFilters = Boolean(
  searchInput || status || assetCategoryId || locationId
);

function resetFilters() {
  setSearchInput("");
  setDebouncedSearch("");
  setStatus("");
  setAssetCategoryId("");
  setLocationId("");
  setPageNumber(1);
}

  function openCreateForm() {
    setCreateSuccess(false);
    setIsCreateFormOpen(true);
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Loading assets...
        </p>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <p className="font-medium text-red-600">
          Failed to load assets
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

      {/* Page Header */}
      <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Asset Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor company assets.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Add Asset
        </button>
      </div>

      {/* Success Message */}
      {createSuccess && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          Asset created successfully.
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label
            htmlFor="asset-search"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Search Asset
          </label>

         <input
              id="asset-search"
              type="text"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setPageNumber(1);}}
              placeholder="Search code, name, serial number, or brand..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
        </div>

        <div className="w-full md:w-56">
          <label
            htmlFor="asset-status"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Asset Status
          </label>

          <select
            id="asset-status"
            value={status}
            onChange={(event) => {
            setStatus(event.target.value as "" | AssetStatus);
            setPageNumber(1);
          }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {statusOptions.map((option) => (
              <option
                key={option.value || "all"}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full md:w-56">
  <label
    htmlFor="asset-category"
    className="mb-1 block text-sm font-medium text-gray-700"
  >
    Asset Category
  </label>

  <select
    id="asset-category"
    value={assetCategoryId}
    onChange={(event) => {
    setAssetCategoryId(event.target.value);
    setPageNumber(1);}}
    disabled={isCategoriesLoading || isCategoriesError}
    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
  >
    <option value="">
      {isCategoriesLoading
        ? "Loading categories..."
        : isCategoriesError
          ? "Failed to load categories"
          : "All Categories"}
    </option>

    {(categories ?? []).map((category) => (
      <option key={category.id} value={category.id}>
        {category.code} - {category.name}
      </option>
    ))}
  </select>
</div>
<div className="w-full md:w-56">
  <label
    htmlFor="asset-location"
    className="mb-1 block text-sm font-medium text-gray-700"
  >
    Location
  </label>

  <select
    id="asset-location"
    value={locationId}
    onChange={(event) => {
    setLocationId(event.target.value);
    setPageNumber(1);}}
    disabled={isLocationsLoading || isLocationsError}
    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
  >
    <option value="">
      {isLocationsLoading
        ? "Loading locations..."
        : isLocationsError
          ? "Failed to load locations"
          : "All Locations"}
    </option>

    {(locations ?? []).map((location) => (
      <option key={location.id} value={location.id}>
        {location.code} - {location.name}
      </option>
    ))}
  </select>
</div>
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {/* Table Information */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {assetPage?.totalCount ?? 0} asset(s) found
        </p>

        {isFetching && (
          <p className="text-xs text-gray-500">
            Updating...
          </p>
        )}
      </div>

      {/* Asset Table */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="min-w-275 w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset Code
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Asset Name
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Category
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Location
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Brand / Model
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Purchase Price
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Status
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {assets.length > 0 ? (
              assets.map((asset) => (
                <tr
                  key={asset.id}
                  className="hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {asset.assetCode}
                  </td>

                  <td className="px-4 py-3 text-sm text-gray-700">
                    <div className="font-medium text-gray-900">
                      {asset.name}
                    </div>

                    <div className="text-xs text-gray-500">
                      {asset.serialNumber || "-"}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {asset.assetCategoryName}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    <div>{asset.locationName}</div>

                    <div className="text-xs text-gray-500">
                      {asset.locationCode}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {[asset.brand, asset.model]
                      .filter(Boolean)
                      .join(" / ") || "-"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {formatCurrency(asset.purchasePrice)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(asset.status)}`}
                    >
                      {getStatusLabel(asset.status)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <Link
                      href={`/assets/${asset.id}`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      View Detail
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-sm text-gray-500"
                >
                  {hasFilters
                    ? "No assets match your filters."
                    : "No assets available."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

     
      {/* Create Asset Form */}
      {isCreateFormOpen && (
        <AssetCreateForm
          onClose={() => setIsCreateFormOpen(false)}
          onCreated={() => {
            setCreateSuccess(true);
            setIsCreateFormOpen(false);
          }}
        />
      )}

      {/* Pagination */}
      <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-sm text-gray-600">
            Showing{" "}
            {assetPage && assetPage.totalCount > 0
              ? (pageNumber - 1) * pageSize + 1
              : 0}
            {" "}to{" "}
            {Math.min(
              pageNumber * pageSize,
              assetPage?.totalCount ?? 0
            )}
            {" "}of {assetPage?.totalCount ?? 0} assets
          </p>

          <div className="flex items-center gap-2">
            <label
              htmlFor="asset-page-size"
              className="text-sm text-gray-600"
            >
              Rows per page:
            </label>

            <select
              id="asset-page-size"
              value={pageSize}
              onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPageNumber(1);}}
              className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setPageNumber((current) => Math.max(1, current - 1))
            }
            disabled={!assetPage?.hasPreviousPage || isFetching}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          <span className="whitespace-nowrap text-sm text-gray-600">
            Page {pageNumber} of{" "}
            {Math.max(assetPage?.totalPages ?? 0, 1)}
          </span>

          <button
            type="button"
            onClick={() =>
              setPageNumber((current) => current + 1)
            }
            disabled={!assetPage?.hasNextPage || isFetching}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

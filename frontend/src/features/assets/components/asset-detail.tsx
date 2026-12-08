"use client";
import { useState } from "react";
import Link from "next/link";
import { useAsset, useAssetMovements } from "../hooks/use-assets";
import type { AssetStatus } from "../types/asset";
import { AssetEditForm } from "./asset-edit-form";
import { AssetMovementForm } from "./asset-movement-form";

interface AssetDetailProps {
  assetId: string;
}

const statusLabels: Record<AssetStatus, string> = {
  AVAILABLE: "Available",
  IN_USE: "In Use",
  MAINTENANCE: "Maintenance",
  RETIRED: "Retired",
};

const statusStyles: Record<AssetStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-700",
  IN_USE: "bg-blue-100 text-blue-700",
  MAINTENANCE: "bg-yellow-100 text-yellow-700",
  RETIRED: "bg-gray-100 text-gray-700",
};

function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatCurrency(value?: number | null) {
  if (value === null || value === undefined) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function DetailItem({label,value,}: 
{
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="wrap-break-words font-medium text-gray-900">
        {value === null || value === undefined || value === ""
          ? "-"
          : value}
      </p>
    </div>
  );
}

export function AssetDetail({ assetId }: AssetDetailProps) {
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [isMovementFormOpen, setIsMovementFormOpen] = useState(false);
  const [movementSuccess, setMovementSuccess] = useState(false);

  const {
    data: asset,
    isLoading: isAssetLoading,
    isError: isAssetError,
    error: assetError,
    refetch: refetchAsset,
  } = useAsset(assetId);

  const {
    data: movements,
    isLoading: isMovementsLoading,
    isError: isMovementsError,
    refetch: refetchMovements,
  } = useAssetMovements(assetId);

  if (isAssetLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
        <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
      </div>
    );
  }

  if (isAssetError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Failed to load asset details
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {assetError instanceof Error
            ? assetError.message
            : "Failed to load asset details."}
        </p>

        <div className="mt-4 flex gap-3">
          <button
            onClick={() => refetchAsset()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>

          <Link
            href="/assets"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Asset Not Found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          The asset data you are looking for is not available.
        </p>

        <Link
          href="/assets"
          className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to Asset List
        </Link>
      </div>
    );
  }

  const status = asset.status as AssetStatus;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2">
            <Link
              href="/assets"
              className="text-sm text-blue-600 hover:underline"
            >
              Asset Management
            </Link>

            <span className="mx-2 text-gray-400">/</span>

            <span className="text-sm text-gray-500">
              Asset Detail
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            {asset.name}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {asset.assetCode}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              statusStyles[status] ?? "bg-gray-100 text-gray-700"
            }`}
          >
            {statusLabels[status] ?? asset.status}
          </span>

          <button
            type="button"
            onClick={() => {
              setUpdateSuccess(false);
              setIsEditFormOpen(true);
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit Asset
          </button>
          <button
              type="button"
              onClick={() => {
                  setMovementSuccess(false);
                  setIsMovementFormOpen(true);
                }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                  Move Asset
            </button>
          <Link
            href="/assets"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back
          </Link>
        </div>
      </div>

      {/* Update Success Message */}
      {updateSuccess && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          Asset updated successfully.
        </div>
      )}
      {/* Movement Success Message */}
      {movementSuccess && (
        <div role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          Asset moved successfully.
        </div>
      )}

      {/* Asset Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          Information Asset
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Asset Code" value={asset.assetCode} />
          <DetailItem label="Asset Name" value={asset.name} />
          <DetailItem label="Description" value={asset.description} />

          <DetailItem
            label="Category"
            value={
              asset.assetCategoryCode
                ? `${asset.assetCategoryCode} - ${asset.assetCategoryName}`
                : asset.assetCategoryName
            }
          />

          <DetailItem
            label="Location"
            value={
              asset.locationCode
                ? `${asset.locationCode} - ${asset.locationName}`
                : asset.locationName
            }
          />

          <DetailItem label="Serial Number" value={asset.serialNumber} />
          <DetailItem label="Brand" value={asset.brand} />
          <DetailItem label="Model" value={asset.model} />

          <DetailItem
            label="Purchase Date"
            value={formatDate(asset.purchaseDate)}
          />

          <DetailItem
            label="Purchase Price"
            value={formatCurrency(asset.purchasePrice)}
          />

          <DetailItem
            label="Warranty Expiry Date"
            value={formatDate(asset.warrantyExpiryDate)}
          />

          <DetailItem label="QR Code" value={asset.qrCode} />
          <DetailItem label="Notes" value={asset.notes} />

          <DetailItem
            label="Created At"
            value={formatDateTime(asset.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDateTime(asset.updatedAt)}
          />
        </div>
      </section>

      {/* Movement History */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Asset Transfer History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            List of asset location transfer history.
          </p>
        </div>

        {isMovementsLoading ? (
          <div className="space-y-3">
            <div className="h-12 animate-pulse rounded bg-gray-100" />
            <div className="h-12 animate-pulse rounded bg-gray-100" />
          </div>
        ) : isMovementsError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">
              Failed to load the asset transfer history.
            </p>

            <button
              onClick={() => refetchMovements()}
              className="mt-2 text-sm font-medium text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        ) : !movements || movements.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="font-medium text-gray-700">
              No transfer history yet
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Asset transfer history will be displayed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="border-b bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">From Location</th>
                  <th className="px-4 py-3 font-medium">To Location</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {movements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      {formatDateTime(movement.movementDate)}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {movement.fromLocationName || "-"}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {movement.toLocationName || "-"}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {movement.reason || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Asset Form */}
      {isEditFormOpen && (
        <AssetEditForm
          asset={asset}
          onClose={() => setIsEditFormOpen(false)}
          onUpdated={() => {
            setUpdateSuccess(true);
          }}
        />
      )}
        {isMovementFormOpen && (
        <AssetMovementForm
            asset={asset}
            onClose={() => setIsMovementFormOpen(false)}
            onMoved={() => {
            setMovementSuccess(true);
          }}
        />
          )}
    </div>
  );
}

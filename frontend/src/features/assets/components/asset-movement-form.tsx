"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useMoveAsset } from "../hooks/use-assets";
import { useAssetLocations } from "../hooks/use-asset-lookups";
import type { Asset, AssetMovementRequest } from "../types/asset";

interface AssetMovementFormProps {
  asset: Asset;
  onClose: () => void;
  onMoved: () => void;
}

export function AssetMovementForm({
  asset,
  onClose,
  onMoved,
}: AssetMovementFormProps) {
  const [toLocationId, setToLocationId] = useState("");
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { data: locations, isLoading, isError } = useAssetLocations();
  const moveMutation = useMoveAsset(asset.id);

  const availableLocations = (locations ?? []).filter(
    (location) => location.id !== asset.locationId
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!toLocationId) {
      setErrorMessage("Please select a destination location.");
      return;
    }

    if (toLocationId === asset.locationId) {
      setErrorMessage("Destination must be different from current location.");
      return;
    }

    const request: AssetMovementRequest = {
      toLocationId,
      reason: reason.trim() || null,
    };

    try {
      await moveMutation.mutateAsync(request);
      onMoved();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Failed to move asset."
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Move Asset
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Transfer this asset to another location.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={moveMutation.isPending}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Asset
            </label>
            <input
              type="text"
              value={`${asset.assetCode} - ${asset.name}`}
              disabled
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Current Location
            </label>
            <input
              type="text"
              value={`${asset.locationCode} - ${asset.locationName}`}
              disabled
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-600"
            />
          </div>

          <div>
            <label
              htmlFor="asset-destination"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Destination Location <span className="text-red-500">*</span>
            </label>

            {isLoading ? (
              <p className="text-sm text-gray-500">
                Loading locations...
              </p>
            ) : isError ? (
              <p className="text-sm text-red-600">
                Failed to load locations. Please close and try again.
              </p>
            ) : (
              <select
                id="asset-destination"
                value={toLocationId}
                onChange={(event) => setToLocationId(event.target.value)}
                required
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select destination location</option>

                {availableLocations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.code} - {location.name}
                  </option>
                ))}
              </select>
            )}

            {!isLoading && !isError && availableLocations.length === 0 && (
              <p className="mt-1 text-sm text-amber-600">
                No other destination locations available.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="asset-movement-reason"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Reason
            </label>

            <textarea
              id="asset-movement-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              placeholder="Enter the reason for moving this asset..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={moveMutation.isPending}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                moveMutation.isPending ||
                isLoading ||
                isError ||
                availableLocations.length === 0 ||
                !toLocationId
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {moveMutation.isPending ? "Moving..." : "Move Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

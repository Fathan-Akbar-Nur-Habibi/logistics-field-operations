"use client";
import { useState } from "react";
import { useCreateMaintenancePlan } from "../hooks/use-maintenance";
import { useAssets } from "@/features/assets/hooks/use-assets";

interface MaintenancePlanCreateFormProps {
  onClose: () => void;
  onCreated: () => void;
}

export function MaintenancePlanCreateForm({
  onClose,
  onCreated,
}: MaintenancePlanCreateFormProps) {
  const [assetId, setAssetId] = useState("");
  const [planName, setPlanName] = useState("");
  const [description, setDescription] = useState("");
  const [intervalDays, setIntervalDays] = useState("30");
  const [startDate, setStartDate] = useState("");

  const createMutation = useCreateMaintenancePlan();

  const {
    data: assetPage,
    isLoading: isAssetsLoading,
    isError: isAssetsError,
  } = useAssets({
    pageNumber: 1,
    pageSize: 100,
  });

  const assets = assetPage?.items ?? [];

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!assetId) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        assetId,
        planName: planName.trim(),
        description: description.trim(),
        intervalDays: Number(intervalDays),
        startDate,
      });

      onCreated();
    } catch {
      // Error display melalui createMutation.error.
    }
  }

  const mutationError = createMutation.error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Create Maintenance Plan
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a preventive maintenance schedule for an asset.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={createMutation.isPending}
            className="rounded-md px-3 py-1 text-xl text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            aria-label="Close form"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Asset */}
          <div>
            <label
              htmlFor="maintenance-asset"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Asset <span className="text-red-500">*</span>
            </label>

            <select
              id="maintenance-asset"
              value={assetId}
              onChange={(event) => setAssetId(event.target.value)}
              required
              disabled={isAssetsLoading || isAssetsError}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">
                {isAssetsLoading
                  ? "Loading assets..."
                  : isAssetsError
                    ? "Failed to load assets"
                    : "Select Asset"}
              </option>

              {assets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.assetCode} - {asset.name}
                </option>
              ))}
            </select>

            {isAssetsError && (
              <p className="mt-1 text-xs text-red-600">
                Unable to load assets. Please try again later.
              </p>
            )}

            {!isAssetsLoading &&
              !isAssetsError &&
              assets.length === 0 && (
                <p className="mt-1 text-xs text-gray-500">
                  No assets available.
                </p>
              )}
          </div>

          {/* Plan Name */}
          <div>
            <label
              htmlFor="maintenance-plan-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Plan Name <span className="text-red-500">*</span>
            </label>

            <input
              id="maintenance-plan-name"
              type="text"
              value={planName}
              onChange={(event) => setPlanName(event.target.value)}
              minLength={3}
              maxLength={150}
              required
              placeholder="Example: Monthly Engine Maintenance"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="maintenance-plan-description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description <span className="text-red-500">*</span>
            </label>

            <textarea
              id="maintenance-plan-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              required
              rows={4}
              placeholder="Describe the maintenance activities..."
              className="w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Interval and Start Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="maintenance-interval"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Interval (Days) <span className="text-red-500">*</span>
              </label>

              <input
                id="maintenance-interval"
                type="number"
                value={intervalDays}
                onChange={(event) =>
                  setIntervalDays(event.target.value)
                }
                min={1}
                max={3650}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-xs text-gray-500">
                Between 1 and 3650 days.
              </p>
            </div>

            <div>
              <label
                htmlFor="maintenance-start-date"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Start Date <span className="text-red-500">*</span>
              </label>

              <input
                id="maintenance-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Error Message */}
          {createMutation.isError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {mutationError instanceof Error
                ? mutationError.message
                : "Failed to create maintenance plan. Please try again."}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={createMutation.isPending}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                createMutation.isPending ||
                isAssetsLoading ||
                isAssetsError ||
                assets.length === 0
              }
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMutation.isPending
                ? "Creating..."
                : "Create Maintenance Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

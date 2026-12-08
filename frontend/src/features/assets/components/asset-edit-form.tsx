"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useUpdateAsset } from "../hooks/use-assets";
import { useAssetCategories } from "../hooks/use-asset-lookups";
import type {Asset,AssetStatus,UpdateAssetRequest,} from "../types/asset";

interface AssetEditFormProps {asset: Asset;
  onClose: () => void;
  onUpdated: () => void;
}

interface AssetEditFormState {
  name: string;
  description: string;
  assetCategoryId: string;
  serialNumber: string;
  brand: string;
  model: string;
  purchaseDate: string;
  purchasePrice: string;
  warrantyExpiryDate: string;
  qrCode: string;
  notes: string;
  status: AssetStatus;
}

const statusOptions: {
  label: string;
  value: AssetStatus;
}[] = [
  { label: "Available", value: "AVAILABLE" },
  { label: "In Use", value: "IN_USE" },
  { label: "Maintenance", value: "MAINTENANCE" },
  { label: "Retired", value: "RETIRED" },
];

const inputClassName =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClassName =
  "mb-1 block text-sm font-medium text-gray-700";

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

export function AssetEditForm({
  asset,
  onClose,
  onUpdated,
}: AssetEditFormProps) {
  const [form, setForm] = useState<AssetEditFormState>({
    name: asset.name,
    description: asset.description ?? "",
    assetCategoryId: asset.assetCategoryId,
    serialNumber: asset.serialNumber ?? "",
    brand: asset.brand ?? "",
    model: asset.model ?? "",
    purchaseDate: toDateInputValue(asset.purchaseDate),
    purchasePrice:
      asset.purchasePrice !== null
        ? String(asset.purchasePrice)
        : "",
    warrantyExpiryDate: toDateInputValue(
      asset.warrantyExpiryDate
    ),
    qrCode: asset.qrCode ?? "",
    notes: asset.notes ?? "",
    status: asset.status,
  });

  const mutation = useUpdateAsset(asset.id);

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useAssetCategories();

  function updateField<K extends keyof AssetEditFormState>(
    field: K,
    value: AssetEditFormState[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.reset();

    const request: UpdateAssetRequest = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      assetCategoryId: form.assetCategoryId,
      serialNumber: form.serialNumber.trim() || null,
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      purchaseDate: form.purchaseDate || null,
      purchasePrice:
        form.purchasePrice === ""
          ? null
          : Number(form.purchasePrice),
      warrantyExpiryDate: form.warrantyExpiryDate || null,
      qrCode: form.qrCode.trim() || null,
      notes: form.notes.trim() || null,
      status: form.status,
    };

    try {
      await mutation.mutateAsync(request);
      onUpdated();
      onClose();
    } catch {
    }
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null;

  const isCategoryEmpty =
    !isCategoriesLoading &&
    !isCategoriesError &&
    !categories?.length;

  const isSubmitDisabled =
    mutation.isPending ||
    isCategoriesLoading ||
    isCategoriesError ||
    isCategoryEmpty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-asset-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2
              id="edit-asset-title"
              className="text-lg font-semibold text-gray-900"
            >
              Edit Asset
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Update asset information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            aria-label="Close form"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5">

          {/* Error Message */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Failed to update asset: {errorMessage}
            </div>
          )}

          {/* Category Loading and Error */}
          {isCategoriesLoading && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
              Loading asset categories...
            </div>
          )}

          {isCategoriesError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Failed to load asset categories.

              <button
                type="button"
                onClick={() => refetchCategories()}
                className="ml-2 font-medium underline"
              >
                Retry
              </button>
            </div>
          )}

          {isCategoryEmpty && (
            <div
              role="alert"
              className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800"
            >
              Asset categories are not available.
              Please check the master data.
            </div>
          )}

          {/* Basic Information */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Basic Information
            </h3>

            <div>
              <label className={labelClassName}>
                Asset Code
              </label>

              <input
                value={asset.assetCode}
                disabled
                className={`${inputClassName} bg-gray-100 text-gray-500`}
              />

              <p className="mt-1 text-xs text-gray-500">
                Asset code cannot be changed.
              </p>
            </div>

            <div>
              <label
                htmlFor="edit-asset-name"
                className={labelClassName}
              >
                Asset Name *
              </label>

              <input
                id="edit-asset-name"
                required
                maxLength={200}
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="edit-asset-description"
                className={labelClassName}
              >
                Description
              </label>

              <textarea
                id="edit-asset-description"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className={inputClassName}
              />
            </div>
          </section>

          {/* Category and Location */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Category and Location
            </h3>

            <div>
              <label
                htmlFor="edit-asset-category"
                className={labelClassName}
              >
                Asset Category *
              </label>

              <select
                id="edit-asset-category"
                required
                value={form.assetCategoryId}
                onChange={(event) =>
                  updateField(
                    "assetCategoryId",
                    event.target.value
                  )
                }
                disabled={isCategoriesLoading || isCategoriesError}
                className={inputClassName}
              >
                <option value="">Select asset category</option>

                {(categories ?? []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.code} - {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClassName}>
                Current Location
              </label>

              <input
                value={`${asset.locationCode} - ${asset.locationName}`}
                disabled
                className={`${inputClassName} bg-gray-100 text-gray-500`}
              />

              <p className="mt-1 text-xs text-gray-500">
                To change the asset location, use Asset Movement.
              </p>
            </div>
          </section>

          {/* Asset Details */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Asset Details
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-asset-serial"
                  className={labelClassName}
                >
                  Serial Number
                </label>

                <input
                  id="edit-asset-serial"
                  maxLength={100}
                  value={form.serialNumber}
                  onChange={(event) =>
                    updateField("serialNumber", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-asset-brand"
                  className={labelClassName}
                >
                  Brand
                </label>

                <input
                  id="edit-asset-brand"
                  maxLength={100}
                  value={form.brand}
                  onChange={(event) =>
                    updateField("brand", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-asset-model"
                  className={labelClassName}
                >
                  Model
                </label>

                <input
                  id="edit-asset-model"
                  maxLength={100}
                  value={form.model}
                  onChange={(event) =>
                    updateField("model", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-asset-qr"
                  className={labelClassName}
                >
                  QR Code
                </label>

                <input
                  id="edit-asset-qr"
                  maxLength={200}
                  value={form.qrCode}
                  onChange={(event) =>
                    updateField("qrCode", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>
            </div>
          </section>

          {/* Purchase Information */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Purchase Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-asset-purchase-date"
                  className={labelClassName}
                >
                  Purchase Date
                </label>

                <input
                  id="edit-asset-purchase-date"
                  type="date"
                  value={form.purchaseDate}
                  onChange={(event) =>
                    updateField("purchaseDate", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-asset-purchase-price"
                  className={labelClassName}
                >
                  Purchase Price (IDR)
                </label>

                <input
                  id="edit-asset-purchase-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={(event) =>
                    updateField("purchasePrice", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-asset-warranty"
                  className={labelClassName}
                >
                  Warranty Expiry Date
                </label>

                <input
                  id="edit-asset-warranty"
                  type="date"
                  value={form.warrantyExpiryDate}
                  onChange={(event) =>
                    updateField(
                      "warrantyExpiryDate",
                      event.target.value
                    )
                  }
                  className={inputClassName}
                />
              </div>
            </div>
          </section>

          {/* Status */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Asset Status
            </h3>

            <div>
              <label
                htmlFor="edit-asset-status"
                className={labelClassName}
              >
                Status *
              </label>

              <select
                id="edit-asset-status"
                required
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as AssetStatus
                  )
                }
                className={inputClassName}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Notes */}
          <section>
            <label
              htmlFor="edit-asset-notes"
              className={labelClassName}
            >
              Notes
            </label>

            <textarea
              id="edit-asset-notes"
              rows={3}
              value={form.notes}
              onChange={(event) =>
                updateField("notes", event.target.value)
              }
              className={inputClassName}
            />
          </section>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

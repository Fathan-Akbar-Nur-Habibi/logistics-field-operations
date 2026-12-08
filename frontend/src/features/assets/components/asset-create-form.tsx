"use client";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useCreateAsset } from "../hooks/use-assets";
import {useAssetCategories,useAssetLocations,} from "../hooks/use-asset-lookups";
import type { CreateAssetRequest } from "../types/asset";

interface AssetCreateFormProps {
  onClose: () => void;
  onCreated: () => void;
}

interface AssetFormState {
  assetCode: string;
  name: string;
  description: string;
  assetCategoryId: string;
  locationId: string;
  serialNumber: string;
  brand: string;
  model: string;
  purchaseDate: string;
  purchasePrice: string;
  warrantyExpiryDate: string;
  qrCode: string;
  notes: string;
}

const initialForm: AssetFormState = {
  assetCode: "",
  name: "",
  description: "",
  assetCategoryId: "",
  locationId: "",
  serialNumber: "",
  brand: "",
  model: "",
  purchaseDate: "",
  purchasePrice: "",
  warrantyExpiryDate: "",
  qrCode: "",
  notes: "",
};

const inputClassName =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClassName =
  "mb-1 block text-sm font-medium text-gray-700";

export function AssetCreateForm({onClose, onCreated,}: AssetCreateFormProps) {
  const [form, setForm] = useState<AssetFormState>(initialForm);

  const mutation = useCreateAsset();

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useAssetCategories();

  const {
    data: locations,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
    refetch: refetchLocations,
  } = useAssetLocations();

  function updateField<K extends keyof AssetFormState>(
    field: K,
    value: AssetFormState[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.reset();

    const request: CreateAssetRequest = {
      assetCode: form.assetCode.trim(),
      name: form.name.trim(),
      description: form.description.trim() || null,
      assetCategoryId: form.assetCategoryId,
      locationId: form.locationId,
      serialNumber: form.serialNumber.trim() || null,
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      purchaseDate: form.purchaseDate || null,
      purchasePrice:
        form.purchasePrice === ""? null: Number(form.purchasePrice),
      warrantyExpiryDate: form.warrantyExpiryDate || null,
      qrCode: form.qrCode.trim() || null,
      notes: form.notes.trim() || null,
    };

    try {
      await mutation.mutateAsync(request);
      onCreated();
      onClose();
    } catch {
      
    }
  }

  const errorMessage =
    mutation.error instanceof ApiError ? mutation.error.message
    : mutation.error instanceof Error ? mutation.error.message : null;

  const isLookupLoading =isCategoriesLoading || isLocationsLoading;
  const isLookupError =isCategoriesError || isLocationsError;
  const isLookupEmpty = !isLookupLoading && !isLookupError &&(!categories?.length || !locations?.length);
  const isSubmittingDisabled = mutation.isPending || isLookupLoading || isLookupError || isLookupEmpty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-asset-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2
              id="create-asset-title"
              className="text-lg font-semibold text-gray-900"
            >
              Add New Asset
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the asset information below.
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
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Failed to create asset: {errorMessage}
            </div>
          )}

          {/* Lookup loading and error */}
          {isLookupLoading && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
              Loading asset categories and locations...
            </div>
          )}

          {isLookupError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Failed to load asset categories or locations.
              <button
                type="button"
                onClick={() => {
                  refetchCategories();
                  refetchLocations();
                }}
                className="ml-2 font-medium underline"
              >
                Retry
              </button>
            </div>
          )}

          {isLookupEmpty && (
            <div
              role="alert"
              className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800"
            >
              Active asset categories and locations are required before
              creating an asset. Please check the master data.
            </div>
          )}

          {/* Basic Information */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Basic Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="asset-code" className={labelClassName}>
                  Asset Code *
                </label>
                <input
                  id="asset-code"
                  required
                  maxLength={50}
                  value={form.assetCode}
                  onChange={(event) =>
                    updateField("assetCode", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="AST-IT-001"
                />
              </div>

              <div>
                <label htmlFor="asset-name" className={labelClassName}>
                  Asset Name *
                </label>
                <input
                  id="asset-name"
                  required
                  maxLength={200}
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="Network Server"
                />
              </div>
            </div>

            <div>
              <label htmlFor="asset-description" className={labelClassName}>
                Description
              </label>
              <textarea
                id="asset-description"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className={inputClassName}
                placeholder="Asset description..."
              />
            </div>
          </section>

          {/* Category and Location */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Category and Location
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="asset-category"
                  className={labelClassName}
                >
                  Asset Category *
                </label>

                <select
                  id="asset-category"
                  required
                  value={form.assetCategoryId}
                  onChange={(event) =>
                    updateField("assetCategoryId", event.target.value)
                  }
                  disabled={isLookupLoading || isLookupError}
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
                <label
                  htmlFor="asset-location"
                  className={labelClassName}
                >
                  Location *
                </label>

                <select
                  id="asset-location"
                  required
                  value={form.locationId}
                  onChange={(event) =>
                    updateField("locationId", event.target.value)
                  }
                  disabled={isLookupLoading || isLookupError}
                  className={inputClassName}
                >
                  <option value="">Select location</option>

                  {(locations ?? []).map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} - {location.name}
                      {location.city ? ` (${location.city})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Asset Details */}
          <section className="space-y-4">
            <h3 className="border-b border-gray-200 pb-2 font-semibold text-gray-900">
              Asset Details
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="asset-serial" className={labelClassName}>
                  Serial Number
                </label>
                <input
                  id="asset-serial"
                  maxLength={100}
                  value={form.serialNumber}
                  onChange={(event) =>
                    updateField("serialNumber", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="SN-001"
                />
              </div>

              <div>
                <label htmlFor="asset-brand" className={labelClassName}>
                  Brand
                </label>
                <input
                  id="asset-brand"
                  maxLength={100}
                  value={form.brand}
                  onChange={(event) =>
                    updateField("brand", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="Dell"
                />
              </div>

              <div>
                <label htmlFor="asset-model" className={labelClassName}>
                  Model
                </label>
                <input
                  id="asset-model"
                  maxLength={100}
                  value={form.model}
                  onChange={(event) =>
                    updateField("model", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="PowerEdge R750"
                />
              </div>

              <div>
                <label htmlFor="asset-qr" className={labelClassName}>
                  QR Code
                </label>
                <input
                  id="asset-qr"
                  maxLength={200}
                  value={form.qrCode}
                  onChange={(event) =>
                    updateField("qrCode", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="QR-AST-IT-001"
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
                  htmlFor="asset-purchase-date"
                  className={labelClassName}
                >
                  Purchase Date
                </label>
                <input
                  id="asset-purchase-date"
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
                  htmlFor="asset-purchase-price"
                  className={labelClassName}
                >
                  Purchase Price (IDR)
                </label>
                <input
                  id="asset-purchase-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={(event) =>
                    updateField("purchasePrice", event.target.value)
                  }
                  className={inputClassName}
                  placeholder="0"
                />
              </div>

              <div>
                <label
                  htmlFor="asset-warranty"
                  className={labelClassName}
                >
                  Warranty Expiry Date
                </label>
                <input
                  id="asset-warranty"
                  type="date"
                  value={form.warrantyExpiryDate}
                  onChange={(event) =>
                    updateField("warrantyExpiryDate", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>
            </div>
          </section>

          {/* Notes */}
          <section>
            <label htmlFor="asset-notes" className={labelClassName}>
              Notes
            </label>
            <textarea
              id="asset-notes"
              rows={3}
              value={form.notes}
              onChange={(event) =>
                updateField("notes", event.target.value)
              }
              className={inputClassName}
              placeholder="Additional notes..."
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
              disabled={isSubmittingDisabled}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? "Saving..." : "Create Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

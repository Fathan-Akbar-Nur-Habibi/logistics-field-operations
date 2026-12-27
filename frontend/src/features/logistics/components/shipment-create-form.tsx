"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-client";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import { useCreateShipment } from "../hooks/use-shipments";
import { useMaterialRequests } from "../hooks/use-material-requests";
import type { CreateShipmentRequest } from "../types/shipment";

const initialForm: CreateShipmentRequest = {
  shipmentNumber: "",
  materialRequestId: "",
  originLocationId: "",
  destinationLocationId: "",
  trackingNumber: "",
  carrierName: "",
  shippedAt: "",
  estimatedArrivalAt: "",
  notes: "",
};

function toIsoDateTime(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}

export function ShipmentCreateForm() {
  const router = useRouter();
  const [form, setForm] = useState<CreateShipmentRequest>(initialForm);
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useCreateShipment();
  const {
    data: locations,
    isLoading: isLoadingLocations,
    isError: isLocationError,
    error: locationError,
    refetch: refetchLocations,
  } = useAssetLocations();
  const {
    data: materialRequests,
    isLoading: isLoadingMaterialRequests,
    isError: isMaterialRequestError,
    error: materialRequestError,
    refetch: refetchMaterialRequests,
  } = useMaterialRequests({});

  function updateField<K extends keyof CreateShipmentRequest>(
    field: K,
    value: CreateShipmentRequest[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setValidationError(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    mutation.reset();
    setValidationError(null);
    if (
      !form.shipmentNumber.trim() ||
      !form.originLocationId ||
      !form.destinationLocationId
    ) {
      setValidationError(
        "Please complete all required fields."
      );
      return;
    }

    if (
      form.originLocationId === form.destinationLocationId
    ) {
      setValidationError(
        "Origin and destination locations cannot be the same."
      );
      return;
    }

    if (
      form.shippedAt &&
      form.estimatedArrivalAt &&
      new Date(form.estimatedArrivalAt) <
        new Date(form.shippedAt)
    ) {
      setValidationError(
        "Estimated arrival cannot be earlier than shipped date."
      );
      return;
    }

    const request: CreateShipmentRequest = {
      shipmentNumber: form.shipmentNumber.trim(),
      materialRequestId:form.materialRequestId?.trim() || null,
      originLocationId: form.originLocationId,
      destinationLocationId: form.destinationLocationId,
      trackingNumber: form.trackingNumber?.trim() || null,
      carrierName: form.carrierName?.trim() || null,
      shippedAt: toIsoDateTime(form.shippedAt ?? ""),
      estimatedArrivalAt: toIsoDateTime(form.estimatedArrivalAt ?? ""),
      notes: form.notes?.trim() || null,
    };

    try {
      await mutation.mutateAsync(request);
      router.push("/logistics/shipments");
    } catch {}
  }
  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null;

  const inputClassName =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClassName =
    "mb-1 block text-sm font-medium text-gray-700";

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Shipment Information
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter the information required to create a new shipment.
        </p>

        <p className="mt-3 text-xs text-gray-500">
          Fields marked with * are required.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-5">
        {/* Error Messages */}
        {validationError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {validationError}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            Failed to create shipment: {errorMessage}
          </div>
        )}
        {/* Basic Information */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Basic Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shipment-number"
                className={labelClassName}
              >
                Shipment Number *
              </label>

              <input
                id="shipment-number"
                required
                maxLength={100}
                value={form.shipmentNumber}
                onChange={(event) =>
                  updateField(
                    "shipmentNumber",
                    event.target.value
                  )
                }
                placeholder="SHP-2026-0001"
                className={inputClassName}
              />
            </div>

<div>
  <label
    htmlFor="material-request-id"
    className={labelClassName}
  >
    Material Request
  </label>

  <select
    id="material-request-id"
    value={form.materialRequestId ?? ""}
    onChange={(event) =>
      updateField(
        "materialRequestId",
        event.target.value || null
      )
    }
    disabled={
      isLoadingMaterialRequests ||
      isMaterialRequestError
    }
    className={inputClassName}
  >
    <option value="">
      {isLoadingMaterialRequests
        ? "Loading material requests..."
        : "No Material Request (Optional)"}
    </option>

    {materialRequests?.map((materialRequest) => (
      <option
        key={materialRequest.id}
        value={materialRequest.id}
      >
        {materialRequest.requestNumber} -{" "}
        {materialRequest.status}
      </option>
    ))}
  </select>

  <p className="mt-1 text-xs text-gray-400">
    Select an existing material request if this shipment is related to one.
  </p>

  {isMaterialRequestError && (
    <div className="mt-2 text-sm text-red-600">
      <p>
        Failed to load material requests:{" "}
        {materialRequestError instanceof Error
          ? materialRequestError.message
          : "An unexpected error occurred."}
      </p>

      <button
        type="button"
        onClick={() => refetchMaterialRequests()}
        className="mt-1 font-medium underline"
      >
        Retry loading material requests
      </button>
    </div>
  )}
</div>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Location Information */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Location Information
          </h3>

          {isLocationError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <p>
                Failed to load location data:{" "}
                {locationError instanceof Error
                  ? locationError.message
                  : "An unexpected error occurred."}
              </p>

              <button
                type="button"
                onClick={() => refetchLocations()}
                className="mt-2 font-medium underline"
              >
                Retry loading locations
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shipment-origin"
                className={labelClassName}
              >
                Origin Location *
              </label>

              <select
                id="shipment-origin"
                required
                value={form.originLocationId}
                onChange={(event) =>
                  updateField(
                    "originLocationId",
                    event.target.value
                  )
                }
                disabled={isLoadingLocations || isLocationError}
                className={inputClassName}
              >
                <option value="">
                  {isLoadingLocations
                    ? "Loading locations..."
                    : "Select origin location"}
                </option>

                {locations?.map((location) => (
                  <option
                    key={location.id}
                    value={location.id}
                  >
                    {location.code} - {location.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="shipment-destination"
                className={labelClassName}
              >
                Destination Location *
              </label>

              <select
                id="shipment-destination"
                required
                value={form.destinationLocationId}
                onChange={(event) =>
                  updateField(
                    "destinationLocationId",
                    event.target.value
                  )
                }
                disabled={isLoadingLocations || isLocationError}
                className={inputClassName}
              >
                <option value="">
                  {isLoadingLocations
                    ? "Loading locations..."
                    : "Select destination location"}
                </option>

                {locations?.map((location) => (
                  <option
                    key={location.id}
                    value={location.id}
                    disabled={
                      location.id === form.originLocationId
                    }
                  >
                    {location.code} - {location.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.originLocationId &&
            form.originLocationId ===
              form.destinationLocationId && (
              <p className="mt-2 text-sm text-red-600">
                Origin and destination must be different.
              </p>
            )}
        </div>

        <div className="border-t border-gray-100" />

        {/* Delivery Information */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Delivery Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shipment-tracking"
                className={labelClassName}
              >
                Tracking Number
              </label>

              <input
                id="shipment-tracking"
                maxLength={100}
                value={form.trackingNumber ?? ""}
                onChange={(event) =>
                  updateField(
                    "trackingNumber",
                    event.target.value
                  )
                }
                placeholder="Enter tracking number"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="shipment-carrier"
                className={labelClassName}
              >
                Carrier Name
              </label>

              <input
                id="shipment-carrier"
                maxLength={200}
                value={form.carrierName ?? ""}
                onChange={(event) =>
                  updateField(
                    "carrierName",
                    event.target.value
                  )
                }
                placeholder="Enter carrier name"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="shipment-shipped-at"
                className={labelClassName}
              >
                Shipped Date
              </label>

              <input
                id="shipment-shipped-at"
                type="datetime-local"
                value={form.shippedAt ?? ""}
                onChange={(event) =>
                  updateField(
                    "shippedAt",
                    event.target.value
                  )
                }
                max={form.estimatedArrivalAt || undefined}
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="shipment-estimated-arrival"
                className={labelClassName}
              >
                Estimated Arrival
              </label>

              <input
                id="shipment-estimated-arrival"
                type="datetime-local"
                value={form.estimatedArrivalAt ?? ""}
                onChange={(event) =>
                  updateField(
                    "estimatedArrivalAt",
                    event.target.value
                  )
                }
                min={form.shippedAt || undefined}
                className={inputClassName}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Notes */}
        <div>
          <label
            htmlFor="shipment-notes"
            className={labelClassName}
          >
            Notes
          </label>

          <textarea
            id="shipment-notes"
            rows={4}
            maxLength={2000}
            value={form.notes ?? ""}
            onChange={(event) =>
              updateField("notes", event.target.value)
            }
            placeholder="Additional shipment information..."
            className={inputClassName}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => router.push("/logistics/shipments")}
            disabled={mutation.isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              mutation.isPending ||
              isLoadingLocations ||
              isLocationError
            }
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending
              ? "Creating Shipment..."
              : "Create Shipment"}
          </button>
        </div>
      </form>
    </section>
  );
}

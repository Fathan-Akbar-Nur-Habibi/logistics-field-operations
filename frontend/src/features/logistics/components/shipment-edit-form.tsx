"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-client";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import {
  useShipment,
  useUpdateShipment,
} from "../hooks/use-shipments";
import { useMaterialRequests } from "../hooks/use-material-requests";
import type { UpdateShipmentRequest } from "../types/shipment";

interface ShipmentEditFormProps {
  id: string;
}

function toLocalDateTimeInput(
  value: string | null
): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(
    date.getTime() - offset * 60 * 1000
  );

  return localDate.toISOString().slice(0, 16);
}

function toIsoDateTime(value: string): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

export function ShipmentEditForm({
  id,
}: ShipmentEditFormProps) {
  const router = useRouter();

  const {
    data: shipment,
    isLoading: isLoadingShipment,
    isError: isShipmentError,
    error: shipmentError,
    refetch,
  } = useShipment(id);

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

  const mutation = useUpdateShipment(id);

  const [originLocationId, setOriginLocationId] =
    useState<string | null>(null);

  const [destinationLocationId, setDestinationLocationId] =
    useState<string | null>(null);

  const [trackingNumber, setTrackingNumber] = useState<
    string | null
  >(null);

  const [carrierName, setCarrierName] = useState<
    string | null
  >(null);

  const [shippedAt, setShippedAt] = useState<string | null>(
    null
  );

  const [estimatedArrivalAt, setEstimatedArrivalAt] =
    useState<string | null>(null);

  const [notes, setNotes] = useState<string | null>(null);

   const [materialRequestId, setMaterialRequestId] = useState<string | null>(null);

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const terminalStatus =
    shipment?.status === "DELIVERED" ||
    shipment?.status === "CANCELLED";

  const inputClassName =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClassName =
    "mb-1 block text-sm font-medium text-gray-700";

  // Initialize form values from the loaded shipment.
  // Null means the user has not changed the field yet.
  const formOriginLocationId =
    originLocationId ?? shipment?.originLocationId ?? "";

  const formDestinationLocationId =
    destinationLocationId ??
    shipment?.destinationLocationId ??
    "";

  const formTrackingNumber =
    trackingNumber ?? shipment?.trackingNumber ?? "";

  const formCarrierName =
    carrierName ?? shipment?.carrierName ?? "";

  const formShippedAt =
    shippedAt ??
    toLocalDateTimeInput(shipment?.shippedAt ?? null);

  const formEstimatedArrivalAt =
    estimatedArrivalAt ??
    toLocalDateTimeInput(shipment?.estimatedArrivalAt ?? null);

  const formNotes = notes ?? shipment?.notes ?? "";
  const formMaterialRequestId =materialRequestId ?? shipment?.materialRequestId ?? "";
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    mutation.reset();
    setValidationError(null);

    if (
      !formOriginLocationId ||
      !formDestinationLocationId
    ) {
      setValidationError(
        "Please select both origin and destination locations."
      );
      return;
    }

    if (
      formOriginLocationId === formDestinationLocationId
    ) {
      setValidationError(
        "Origin and destination locations cannot be the same."
      );
      return;
    }

    if (
      formShippedAt &&
      formEstimatedArrivalAt &&
      new Date(formEstimatedArrivalAt) <
        new Date(formShippedAt)
    ) {
      setValidationError(
        "Estimated arrival cannot be earlier than shipped date."
      );
      return;
    }

    const request: UpdateShipmentRequest = {
      originLocationId: formOriginLocationId,
      destinationLocationId: formDestinationLocationId,
      materialRequestId: formMaterialRequestId || null,
      trackingNumber: formTrackingNumber.trim() || null,
      carrierName: formCarrierName.trim() || null,
      shippedAt: toIsoDateTime(formShippedAt),
      estimatedArrivalAt: toIsoDateTime(
      formEstimatedArrivalAt
      ),
      notes: formNotes.trim() || null,
    };

    try {
      await mutation.mutateAsync(request);

      router.push(`/logistics/shipments/${id}`);
    } catch {
      // Error is displayed below through mutation.error.
    }
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null;

  if (isLoadingShipment) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading shipment information...
          </p>
        </div>
      </div>
    );
  }

  if (isShipmentError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-red-700">
          Failed to load shipment
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {shipmentError instanceof Error
            ? shipmentError.message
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
    );
  }

  if (!shipment) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-gray-900">
          Shipment not found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          The requested shipment could not be found.
        </p>
      </div>
    );
  }

  if (terminalStatus) {
    return (
      <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6 text-center">
        <h2 className="font-semibold text-yellow-800">
          Shipment cannot be edited
        </h2>

        <p className="mt-2 text-sm text-yellow-700">
          Shipments with status {shipment.status} cannot be updated.
        </p>

        <button
          type="button"
          onClick={() =>
            router.push(`/logistics/shipments/${id}`)
          }
          className="mt-4 rounded-lg border border-yellow-300 bg-white px-4 py-2 text-sm font-medium text-yellow-800 hover:bg-yellow-100"
        >
          Back to Shipment Details
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Edit Shipment Information
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Update delivery and location information for{" "}
          <span className="font-medium text-gray-700">
            {shipment.shipmentNumber}
          </span>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-5">
        {/* Errors */}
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
            Failed to update shipment: {errorMessage}
          </div>
        )}

        {/* Read-only information */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Shipment Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>
                Shipment Number
              </label>

              <input
                value={shipment.shipmentNumber}
                readOnly
                className={`${inputClassName} bg-gray-50 text-gray-500`}
              />
            </div>

            <div>
              <label className={labelClassName}>
                Current Status
              </label>

              <input
                value={shipment.status}
                readOnly
                className={`${inputClassName} bg-gray-50 text-gray-500`}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Locations */}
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
                Failed to load locations:{" "}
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
                htmlFor="edit-shipment-origin"
                className={labelClassName}
              >
                Origin Location *
              </label>

              <select
                id="edit-shipment-origin"
                required
                value={formOriginLocationId}
                onChange={(event) =>
                  setOriginLocationId(event.target.value)
                }
                disabled={isLoadingLocations || isLocationError}
                className={inputClassName}
              >
                <option value="">Select origin location</option>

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
                htmlFor="edit-shipment-destination"
                className={labelClassName}
              >
                Destination Location *
              </label>

              <select
                id="edit-shipment-destination"
                required
                value={formDestinationLocationId}
                onChange={(event) =>
                  setDestinationLocationId(event.target.value)
                }
                disabled={isLoadingLocations || isLocationError}
                className={inputClassName}
              >
                <option value="">
                  Select destination location
                </option>

                {locations?.map((location) => (
                  <option
                    key={location.id}
                    value={location.id}
                    disabled={
                      location.id === formOriginLocationId
                    }
                  >
                    {location.code} - {location.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100" />
        <div className="border-t border-gray-100" />
        {/* Material Request */}
        <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
              Material Request Information
            </h3>
          <div>
            <label
                htmlFor="edit-shipment-material-request"
                className={labelClassName}
              >
                Material Request
            </label>
            <select
              id="edit-shipment-material-request"
              value={formMaterialRequestId}
              onChange={(event) =>
              setMaterialRequestId(event.target.value)
            }
              disabled={
                isLoadingMaterialRequests || isMaterialRequestError
              }
              className={inputClassName}
            >
              <option value="">
                  {isLoadingMaterialRequests ? "Loading material requests..."
                  : "No Material Request (Optional)"}
              </option>

              {materialRequests?.map((materialRequest) => (
              <option
                  key={materialRequest.id}
                  value={materialRequest.id}
              >
                {materialRequest.requestNumber} - {materialRequest.status}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-400">
            Select a Material Request related to this shipment.
            Select No Material Request to remove the existing relationship.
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
        {/* Delivery */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Delivery Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-shipment-tracking"
                className={labelClassName}
              >
                Tracking Number
              </label>

              <input
                id="edit-shipment-tracking"
                maxLength={100}
                value={formTrackingNumber}
                onChange={(event) =>
                  setTrackingNumber(event.target.value)
                }
                placeholder="Enter tracking number"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="edit-shipment-carrier"
                className={labelClassName}
              >
                Carrier Name
              </label>

              <input
                id="edit-shipment-carrier"
                maxLength={200}
                value={formCarrierName}
                onChange={(event) =>
                  setCarrierName(event.target.value)
                }
                placeholder="Enter carrier name"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="edit-shipment-shipped-at"
                className={labelClassName}
              >
                Shipped Date
              </label>

              <input
                id="edit-shipment-shipped-at"
                type="datetime-local"
                value={formShippedAt}
                onChange={(event) =>
                  setShippedAt(event.target.value)
                }
                max={formEstimatedArrivalAt || undefined}
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="edit-shipment-arrival"
                className={labelClassName}
              >
                Estimated Arrival
              </label>

              <input
                id="edit-shipment-arrival"
                type="datetime-local"
                value={formEstimatedArrivalAt}
                onChange={(event) =>
                  setEstimatedArrivalAt(event.target.value)
                }
                min={formShippedAt || undefined}
                className={inputClassName}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Notes */}
        <div>
          <label
            htmlFor="edit-shipment-notes"
            className={labelClassName}
          >
            Notes
          </label>

          <textarea
            id="edit-shipment-notes"
            rows={4}
            maxLength={2000}
            value={formNotes}
            onChange={(event) =>
              setNotes(event.target.value)
            }
            placeholder="Additional shipment information..."
            className={inputClassName}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              router.push(`/logistics/shipments/${id}`)
            }
            disabled={mutation.isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              mutation.isPending ||
              isLoadingLocations ||
              isLocationError  ||
              isLoadingMaterialRequests ||
              isMaterialRequestError
            }
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending
              ? "Saving Changes..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}

"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import type { UpdateShipmentStatusRequest } from "../types/shipment";
import { useUpdateShipmentStatus } from "../hooks/use-shipments";

interface ShipmentStatusUpdateFormProps {
  shipmentId: string;
  currentStatus: string;
  onClose: () => void;
  onUpdated: () => void;
}

const STATUS_TRANSITIONS: Record<string, string[]> = {
  PREPARING: ["IN_TRANSIT", "CANCELLED"],
  IN_TRANSIT: ["DELAYED", "DELIVERED", "CANCELLED"],
  DELAYED: ["IN_TRANSIT", "DELIVERED", "CANCELLED"],
};

const STATUS_LABELS: Record<string, string> = {
  IN_TRANSIT: "In Transit",
  DELAYED: "Delayed",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

function getLocalDateTimeValue(): string {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );

  return localDate.toISOString().slice(0, 16);
}

export function ShipmentStatusUpdateForm({
  shipmentId,
  currentStatus,
  onClose,
  onUpdated,
}: ShipmentStatusUpdateFormProps) {
  const updateStatus = useUpdateShipmentStatus(shipmentId);

  const availableStatuses =
    STATUS_TRANSITIONS[currentStatus.toUpperCase()] ?? [];

  const [status, setStatus] = useState(availableStatuses[0] ?? "");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [eventDate, setEventDate] = useState(getLocalDateTimeValue());
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!status) {
      setValidationError("Please select a new shipment status.");
      return;
    }

    if (latitude.trim() !== "" && longitude.trim() === "") {
      setValidationError("Latitude and longitude must be provided together.");
      return;
    }

    if (longitude.trim() !== "" && latitude.trim() === "") {
      setValidationError("Latitude and longitude must be provided together.");
      return;
    }

    const parsedLatitude =
      latitude.trim() === "" ? null : Number(latitude);
    const parsedLongitude =
      longitude.trim() === "" ? null : Number(longitude);

    if (
      parsedLatitude !== null &&
      (!Number.isFinite(parsedLatitude) ||
        parsedLatitude < -90 ||
        parsedLatitude > 90)
    ) {
      setValidationError("Latitude must be between -90 and 90.");
      return;
    }

    if (
      parsedLongitude !== null &&
      (!Number.isFinite(parsedLongitude) ||
        parsedLongitude < -180 ||
        parsedLongitude > 180)
    ) {
      setValidationError("Longitude must be between -180 and 180.");
      return;
    }

    const request: UpdateShipmentStatusRequest = {
      status,
      description: description.trim() || null,
      locationName: locationName.trim() || null,
      eventDate: eventDate
        ? new Date(eventDate).toISOString()
        : null,
      latitude: parsedLatitude,
      longitude: parsedLongitude,
    };

    try {
      await updateStatus.mutateAsync(request);
      onUpdated();
      onClose();
    } catch {
      // Error is displayed below using the mutation error.
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-8 w-full max-w-xl rounded-xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-200 p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Update Shipment Status
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Record a new shipment status and tracking event.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updateStatus.isPending}
            className="rounded-lg px-2 py-1 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Current Status
            </label>
            <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
              {STATUS_LABELS[currentStatus] ?? currentStatus}
            </p>
          </div>

          <div>
            <label
              htmlFor="shipment-status"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              New Status <span className="text-red-500">*</span>
            </label>
            <select
              id="shipment-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {availableStatuses.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value] ?? value}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tracking-description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description
            </label>
            <textarea
              id="tracking-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Enter tracking event description..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              If empty, the backend will generate a default description.
            </p>
          </div>

          <div>
            <label
              htmlFor="tracking-location"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Location Name
            </label>
            <input
              id="tracking-location"
              type="text"
              value={locationName}
              onChange={(event) => setLocationName(event.target.value)}
              placeholder="Enter current shipment location..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="tracking-event-date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Event Date
            </label>
            <input
              id="tracking-event-date"
              type="datetime-local"
              value={eventDate}
              onChange={(event) => setEventDate(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">
              Coordinates
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tracking-latitude"
                  className="mb-1 block text-xs text-gray-500"
                >
                  Latitude (-90 to 90)
                </label>
                <input
                  id="tracking-latitude"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  value={latitude}
                  onChange={(event) => setLatitude(event.target.value)}
                  placeholder="e.g. -6.200000"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="tracking-longitude"
                  className="mb-1 block text-xs text-gray-500"
                >
                  Longitude (-180 to 180)
                </label>
                <input
                  id="tracking-longitude"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="e.g. 106.816666"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Latitude and longitude must either both be filled or both be empty.
            </p>
          </div>

          {(validationError || updateStatus.isError) && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {validationError ||
                (updateStatus.error instanceof Error
                  ? updateStatus.error.message
                  : "Failed to update shipment status. Please try again.")}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={updateStatus.isPending}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={updateStatus.isPending || !status}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updateStatus.isPending ? "Updating..." : "Update Status"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import { useInventoryItems } from "@/features/inventory/hooks/use-inventory-items";

import {
  useMaterialRequest,
  useUpdateMaterialRequest,
} from "../hooks/use-material-requests";

import type {
  MaterialRequest,
  CreateMaterialRequestItemRequest,
} from "../types/material-request";

interface MaterialRequestEditFormProps {
  id: string;
}

interface MaterialRequestItemForm {
  itemId: string;
  requestedQuantity: string;
  notes: string;
}

function MaterialRequestEditFields({
  request,
}: {
  request: MaterialRequest;
}) {
  const router = useRouter();

  const [requestingLocationId, setRequestingLocationId] = useState(
    request.requestingLocationId
  );
  const [destinationLocationId, setDestinationLocationId] = useState(
    request.destinationLocationId
  );
  const [requiredDate, setRequiredDate] = useState(
    request.requiredDate?.slice(0, 10) ?? ""
  );
  const [priority, setPriority] = useState(request.priority);
  const [notes, setNotes] = useState(request.notes ?? "");
  const [items, setItems] = useState<MaterialRequestItemForm[]>(
    request.items.map((item) => ({
      itemId: item.itemId,
      requestedQuantity: String(item.requestedQuantity),
      notes: item.notes ?? "",
    }))
  );
  const [validationError, setValidationError] = useState("");

  const {
    data: locations,
    isLoading: isLoadingLocations,
    isError: isLocationError,
  } = useAssetLocations();

  const {
    data: inventoryItems,
    isLoading: isLoadingInventory,
    isError: isInventoryError,
  } = useInventoryItems({ isActive: true });

  const updateMutation = useUpdateMaterialRequest(request.id);

  function updateItem(
    index: number,
    field: keyof MaterialRequestItemForm,
    value: string
  ) {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  function addItem() {
    setItems((currentItems) => [
      ...currentItems,
      {
        itemId: "",
        requestedQuantity: "1",
        notes: "",
      },
    ]);
  }

  function removeItem(index: number) {
    setItems((currentItems) =>
      currentItems.filter((_, itemIndex) => itemIndex !== index)
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!requestingLocationId || !destinationLocationId) {
      setValidationError("Please select both locations.");
      return;
    }

    if (requestingLocationId === destinationLocationId) {
      setValidationError(
        "Requesting Location and Destination Location cannot be the same."
      );
      return;
    }

    if (items.length === 0) {
      setValidationError("Please add at least one material item.");
      return;
    }

    const invalidItem = items.some((item) => {
      const quantity = Number(item.requestedQuantity);

      return (
        !item.itemId ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !/^\d+(\.\d{1,3})?$/.test(item.requestedQuantity)
      );
    });

    if (invalidItem) {
      setValidationError(
        "Please select an item and enter a valid quantity with up to 3 decimal places."
      );
      return;
    }

    const selectedItemIds = items.map((item) => item.itemId);

    if (new Set(selectedItemIds).size !== selectedItemIds.length) {
      setValidationError(
        "The same inventory item cannot be added more than once."
      );
      return;
    }

    const requestItems: CreateMaterialRequestItemRequest[] =
      items.map((item) => ({
        itemId: item.itemId,
        requestedQuantity: Number(item.requestedQuantity),
        notes: item.notes.trim() || null,
      }));

    try {
      await updateMutation.mutateAsync({
        requestingLocationId,
        destinationLocationId,
        requiredDate: requiredDate || null,
        priority: priority.trim() || "MEDIUM",
        notes: notes.trim() || null,
        items: requestItems,
      });

      router.push(`/logistics/material-requests/${request.id}`);
    } catch {
      // API error is displayed below.
    }
  }

  const isLoading = isLoadingLocations || isLoadingInventory;
  const isSubmitting = updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Request Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            Request Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update the locations and general information for this request.
          </p>
        </div>

        {isLoading && (
          <p className="mb-4 text-sm text-gray-500">
            Loading locations and inventory items...
          </p>
        )}

        {(isLocationError || isInventoryError) && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            Failed to load location or inventory data. Please refresh the page.
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="requestingLocationId"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Requesting Location <span className="text-red-500">*</span>
            </label>

            <select
              id="requestingLocationId"
              value={requestingLocationId}
              onChange={(event) =>
                setRequestingLocationId(event.target.value)
              }
              required
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">Select requesting location</option>
              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="destinationLocationId"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Destination Location <span className="text-red-500">*</span>
            </label>

            <select
              id="destinationLocationId"
              value={destinationLocationId}
              onChange={(event) =>
                setDestinationLocationId(event.target.value)
              }
              required
              disabled={isLoadingLocations}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">Select destination location</option>
              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="requiredDate"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Required Date
            </label>

            <input
              id="requiredDate"
              type="date"
              value={requiredDate}
              onChange={(event) => setRequiredDate(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="priority"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Priority
            </label>

            <input
              id="priority"
              type="text"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              maxLength={20}
              placeholder="Enter priority (default: MEDIUM)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="requestNotes"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Notes
            </label>

            <textarea
              id="requestNotes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Enter additional request information..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </section>

      {/* Requested Items */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Requested Items
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update the inventory items and requested quantities.
            </p>
          </div>

          <button
            type="button"
            onClick={addItem}
            disabled={isLoadingInventory || !inventoryItems?.length}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Item
          </button>
        </div>

        {items.map((item, index) => (
          <div
            key={index}
            className="mb-4 rounded-lg border border-gray-200 p-4 last:mb-0"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">
                Item {index + 1}
              </h3>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-sm font-medium text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor={`item-${index}`}
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Inventory Item <span className="text-red-500">*</span>
                </label>

                <select
                  id={`item-${index}`}
                  value={item.itemId}
                  onChange={(event) =>
                    updateItem(index, "itemId", event.target.value)
                  }
                  required
                  disabled={isLoadingInventory}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >
                  <option value="">Select inventory item</option>
                  {inventoryItems?.map((inventoryItem) => (
                    <option
                      key={inventoryItem.id}
                      value={inventoryItem.id}
                      disabled={items.some(
                        (selectedItem, selectedIndex) =>
                          selectedIndex !== index &&
                          selectedItem.itemId === inventoryItem.id
                      )}
                    >
                      {inventoryItem.code} - {inventoryItem.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`quantity-${index}`}
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Requested Quantity <span className="text-red-500">*</span>
                </label>

                <input
                  id={`quantity-${index}`}
                  type="number"
                  min="0.001"
                  step="0.001"
                  value={item.requestedQuantity}
                  onChange={(event) =>
                    updateItem(
                      index,
                      "requestedQuantity",
                      event.target.value
                    )
                  }
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor={`item-notes-${index}`}
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Item Notes
                </label>

                <input
                  id={`item-notes-${index}`}
                  type="text"
                  maxLength={500}
                  value={item.notes}
                  onChange={(event) =>
                    updateItem(index, "notes", event.target.value)
                  }
                  placeholder="Enter item-specific notes..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Validation and API Error */}
      {(validationError || updateMutation.isError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {validationError ||
            (updateMutation.error instanceof Error
              ? updateMutation.error.message
              : "Failed to update material request. Please try again.")}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() =>
            router.push(`/logistics/material-requests/${request.id}`)
          }
          disabled={isSubmitting}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting || isLoading || !inventoryItems?.length}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

export function MaterialRequestEditForm({
  id,
}: MaterialRequestEditFormProps) {
  const {
    data: request,
    isLoading,
    isError,
    error,
    refetch,
  } = useMaterialRequest(id);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Loading material request...
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-red-600">
          Failed to load material request.
        </p>
        <p className="mt-2 text-sm text-gray-500">
          {error instanceof Error
            ? error.message
            : "Material request data could not be found."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (request.status !== "PENDING") {
    return (
      <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-sm font-semibold text-yellow-800">
          This material request can no longer be edited.
        </p>
        <p className="mt-1 text-sm text-yellow-700">
          Only material requests with PENDING status can be edited.
        </p>
        <Link
          href={`/logistics/material-requests/${request.id}`}
          className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          Back to Material Request Detail
        </Link>
      </div>
    );
  }

  return <MaterialRequestEditFields request={request} />;
}

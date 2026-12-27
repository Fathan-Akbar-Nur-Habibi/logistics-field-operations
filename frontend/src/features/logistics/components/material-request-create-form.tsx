"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import { useInventoryItems } from "@/features/inventory/hooks/use-inventory-items";
import { useCreateMaterialRequest } from "../hooks/use-material-requests";
import type {
  CreateMaterialRequestItemRequest,
} from "../types/material-request";

interface MaterialRequestItemForm {
  itemId: string;
  requestedQuantity: string;
  notes: string;
}

const initialItem: MaterialRequestItemForm = {
  itemId: "",
  requestedQuantity: "1",
  notes: "",
};

export function MaterialRequestCreateForm() {
  const router = useRouter();

  const [requestingLocationId, setRequestingLocationId] = useState("");
  const [destinationLocationId, setDestinationLocationId] = useState("");
  const [requiredDate, setRequiredDate] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<MaterialRequestItemForm[]>([
    { ...initialItem },
  ]);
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

  const createMutation = useCreateMaterialRequest();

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
      { ...initialItem },
    ]);
  }

  function removeItem(index: number) {
    setItems((currentItems) =>
      currentItems.filter((_, itemIndex) => itemIndex !== index)
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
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
        "Please select an item and enter a quantity greater than zero for every row."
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
      const createdRequest = await createMutation.mutateAsync({
        requestingLocationId,
        destinationLocationId,
        requiredDate: requiredDate || null,
        priority: priority.trim() || "MEDIUM",
        notes: notes.trim() || null,
        items: requestItems,
      });

      router.push(
        `/logistics/material-requests/${createdRequest.id}`
      );
    } catch {
      // Error is displayed below using the mutation state.
    }
  }

  const isLoading = isLoadingLocations || isLoadingInventory;
  const isSubmitting = createMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Request Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            Request Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Enter the locations and general information for this request.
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
            <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-gray-700">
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
              Add the inventory items and quantities required.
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

        {inventoryItems?.length === 0 && !isLoadingInventory && (
          <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
            No active inventory items are available.
          </p>
        )}
      </section>

      {/* Validation and API Error */}
      {(validationError || createMutation.isError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {validationError ||
            (createMutation.error instanceof Error
              ? createMutation.error.message
              : "Failed to create material request. Please try again.")}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/logistics/material-requests")}
          disabled={isSubmitting}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            isLoading ||
            !inventoryItems?.length
          }
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </button>
      </div>
    </form>
  );
}

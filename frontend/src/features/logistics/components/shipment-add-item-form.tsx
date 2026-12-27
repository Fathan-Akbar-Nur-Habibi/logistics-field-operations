"use client";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useInventoryItems } from "@/features/inventory/hooks/use-inventory-items";
import { useAddShipmentItem } from "../hooks/use-shipments";

interface ShipmentAddItemFormProps {
  shipmentId: string;
  onClose: () => void;
  onAdded: () => void;
}

export function ShipmentAddItemForm({
  shipmentId,
  onClose,
  onAdded,
}: ShipmentAddItemFormProps) {
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const {
    data: items,
    isLoading: isLoadingItems,
    isError: isItemsError,
    error: itemsError,
    refetch: refetchItems,
  } = useInventoryItems({
    isActive: true,
  });

  const mutation = useAddShipmentItem(shipmentId);
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    mutation.reset();
    setValidationError(null);
    if (!itemId) {
      setValidationError("Please select an inventory item.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setValidationError("Quantity must be greater than zero.");
      return;
    }

    const request = {
      itemId,
      quantity,
      notes: notes.trim() || null,
    };

    try {
      await mutation.mutateAsync(request);

      onAdded();
      onClose();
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-shipment-item-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2
              id="add-shipment-item-title"
              className="text-lg font-semibold text-gray-900"
            >
              Add Shipment Item
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select an inventory item and specify its quantity.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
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
              Failed to add shipment item: {errorMessage}
            </div>
          )}

          {/* Inventory Item */}
          <div>
            <label
              htmlFor="shipment-item"
              className={labelClassName}
            >
              Inventory Item *
            </label>

            {isItemsError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p>
                  Failed to load inventory items:{" "}
                  {itemsError instanceof Error
                    ? itemsError.message
                    : "An unexpected error occurred."}
                </p>

                <button
                  type="button"
                  onClick={() => refetchItems()}
                  className="mt-2 font-medium underline"
                >
                  Retry loading items
                </button>
              </div>
            ) : (
              <select
                id="shipment-item"
                required
                value={itemId}
                onChange={(event) =>
                  setItemId(event.target.value)
                }
                disabled={isLoadingItems || mutation.isPending}
                className={inputClassName}
              >
                <option value="">
                  {isLoadingItems
                    ? "Loading inventory items..."
                    : "Select inventory item"}
                </option>

                {items?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} - {item.name}
                  </option>
                ))}
              </select>
            )}

            {!isLoadingItems &&
              !isItemsError &&
              items?.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  No active inventory items available.
                </p>
              )}
          </div>

          {/* Quantity */}
          <div>
            <label
              htmlFor="shipment-item-quantity"
              className={labelClassName}
            >
              Quantity *
            </label>

            <input
              id="shipment-item-quantity"
              type="number"
              min="1"
              step="1"
              required
              value={quantity}
              onChange={(event) =>
                setQuantity(Number(event.target.value))
              }
              disabled={mutation.isPending}
              className={inputClassName}
            />
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="shipment-item-notes"
              className={labelClassName}
            >
              Notes
            </label>

            <textarea
              id="shipment-item-notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              disabled={mutation.isPending}
              placeholder="Additional item information..."
              className={inputClassName}
            />
          </div>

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
              disabled={
                mutation.isPending ||
                isLoadingItems ||
                isItemsError ||
                !items?.length
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending
                ? "Adding Item..."
                : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useCreateInventoryItem } from "../hooks/use-inventory-items";
import type { InventoryItemRequest } from "../types/inventory";

interface InventoryCreateFormProps {onClose: () => void; 
 onCreated: () => void;
}

const initialForm: InventoryItemRequest = {
  code: "",
  name: "",
  description: "",
  itemCategoryId: "",
  unitOfMeasureId: "",
  minimumStock: 0,
  unitPrice: 0,
};

export function InventoryCreateForm({onClose,onCreated,}: InventoryCreateFormProps) {
  const [form, setForm] = useState<InventoryItemRequest>(initialForm
  );

  const mutation = useCreateInventoryItem();

  function updateField<K extends keyof InventoryItemRequest>(
    field: K,value: InventoryItemRequest[K]
  ) {
    setForm((current) => ({...current,[field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.reset();
    const request: InventoryItemRequest = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      itemCategoryId: form.itemCategoryId.trim(),
      unitOfMeasureId: form.unitOfMeasureId.trim(),
      minimumStock: Number(form.minimumStock),
      unitPrice: Number(form.unitPrice),
    };

    try {
      await mutation.mutateAsync(request);
      onCreated();
      onClose();
    } catch {}
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error instanceof Error
        ? mutation.error.message
        : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-inventory-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2
              id="create-inventory-title"
              className="text-lg font-semibold text-gray-900"
            >
              Add Inventory Item
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the inventory item information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close form"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Failed to create inventory item: {errorMessage}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inventory-code"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Item Code *
              </label>

              <input
                id="inventory-code"
                required
                maxLength={50}
                value={form.code}
                onChange={(event) =>
                  updateField("code", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="ITM-ELEC-004"
              />
            </div>

            <div>
              <label
                htmlFor="inventory-name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Item Name *
              </label>

              <input
                id="inventory-name"
                required
                maxLength={200}
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="Wireless Sensor Logitech"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inventory-description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="inventory-description"
              rows={3}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder="Item description..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inventory-category"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Item Category ID *
              </label>

              <input
                id="inventory-category"
                required
                value={form.itemCategoryId}
                onChange={(event) =>
                  updateField("itemCategoryId", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="Category UUID"
              />
            </div>

            <div>
              <label
                htmlFor="inventory-unit"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Unit of Measure ID *
              </label>

              <input
                id="inventory-unit"
                required
                value={form.unitOfMeasureId}
                onChange={(event) =>
                  updateField("unitOfMeasureId", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="Unit UUID"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inventory-minimum-stock"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Minimum Stock *
              </label>

              <input
                id="inventory-minimum-stock"
                type="number"
                min="0"
                step="1"
                required
                value={form.minimumStock}
                onChange={(event) =>
                  updateField(
                    "minimumStock",
                    Number(event.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="inventory-unit-price"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Unit Price (IDR) *
              </label>

              <input
                id="inventory-unit-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.unitPrice}
                onChange={(event) =>
                  updateField(
                    "unitPrice",
                    Number(event.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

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
              disabled={mutation.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending
                ? "Saving..."
                : "Create Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useUpdateInventoryItem } from "../hooks/use-inventory-items";
import type { InventoryItem } from "../types/inventory";

interface InventoryEditFormProps {item: InventoryItem;
  onCancel: () => void;
  onSuccess: () => void;
}

const inputClassName =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function InventoryEditForm({item,onCancel,onSuccess,}: InventoryEditFormProps) 
{
  const updateMutation = useUpdateInventoryItem(item.id);
  const [code, setCode] = useState(item.code);
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description ?? "");
  const [itemCategoryId, setItemCategoryId] = useState(item.itemCategoryId);
  const [unitOfMeasureId, setUnitOfMeasureId] = useState(item.unitOfMeasureId);
  const [minimumStock, setMinimumStock] = useState(String(item.minimumStock));
  const [unitPrice, setUnitPrice] = useState(String(item.unitPrice));
  const [isActive, setIsActive] = useState(item.isActive);
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setValidationError("");

    if (
      !code.trim() ||
      !name.trim() ||
      !itemCategoryId.trim() ||
      !unitOfMeasureId.trim()
    ) {
      setValidationError("Please complete all required fields.");
      return;
    }

    const parsedMinimumStock = Number(minimumStock);
    const parsedUnitPrice = Number(unitPrice);

    if (
      !Number.isFinite(parsedMinimumStock) ||
      parsedMinimumStock < 0
    ) {
      setValidationError("Minimum stock must be zero or greater.");
      return;
    }

    if (
      !Number.isFinite(parsedUnitPrice) ||
      parsedUnitPrice < 0
    ) {
      setValidationError("Unit price must be zero or greater.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        code: code.trim(),
        name: name.trim(),
        description: description.trim(),
        itemCategoryId: itemCategoryId.trim(),
        unitOfMeasureId: unitOfMeasureId.trim(),
        minimumStock: parsedMinimumStock,
        unitPrice: parsedUnitPrice,
        isActive,
      });

      onSuccess();
    } catch {
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Edit Inventory Item
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Update the inventory item information below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Item Code *
            </label>
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Item Name *
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Category ID *
            </label>
            <input
              value={itemCategoryId}
              onChange={(event) =>
                setItemCategoryId(event.target.value)
              }
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Unit of Measure ID *
            </label>
            <input
              value={unitOfMeasureId}
              onChange={(event) =>
                setUnitOfMeasureId(event.target.value)
              }
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Minimum Stock *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={minimumStock}
              onChange={(event) =>
                setMinimumStock(event.target.value)
              }
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Unit Price *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={unitPrice}
              onChange={(event) =>
                setUnitPrice(event.target.value)
              }
              className={inputClassName}
              required
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            rows={3}
            className={inputClassName}
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          <span className="text-sm font-medium text-gray-700">
            Active
          </span>
        </label>

        {validationError && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
            {validationError}
          </div>
        )}

        {updateMutation.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {updateMutation.error instanceof Error
              ? updateMutation.error.message
              : "Failed to update inventory item."}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={updateMutation.isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateMutation.isPending? "Saving...": "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}
"use client";
import { useState } from "react";
import Link from "next/link";
import { useInventoryItem } from "../hooks/use-inventory-items";
import { InventoryEditForm } from "./inventory-edit-form";

interface InventoryDetailProps {id: string;}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function DetailField({label,value,}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 wrap-break-word font-medium text-gray-900">
        {value}
      </p>
    </div>
  );
}

export function InventoryDetail({ id }: InventoryDetailProps) {
  const {
    data: item,
    isLoading,
    isError,
    error,
    refetch,
  } = useInventoryItem(id);

  const [isEditMode, setIsEditMode] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading inventory detail...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Failed to load inventory detail
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error instanceof Error
            ? error.message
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

  if (!item) {
    return (
      <div className="rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900">
          Inventory item not found
        </h2>

        <Link
          href="/inventory"
          className="mt-4 inline-block text-sm text-blue-600 hover:underline"
        >
          Back to Inventory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/inventory"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Inventory
        </Link>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Inventory Detail
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900">
              {item.name}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Item Code: {item.code}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${
                item.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {item.isActive ? "Active" : "Inactive"}
            </span>

            {!isEditMode && (
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Edit Item
              </button>
            )}
          </div>
        </div>
      </div>

      {isEditMode ? (
        <InventoryEditForm
          item={item}
          onCancel={() => setIsEditMode(false)}
          onSuccess={() => setIsEditMode(false)}
        />
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Item Information
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField label="Item Code" value={item.code} />
            <DetailField label="Item Name" value={item.name} />
            <DetailField
              label="Category"
              value={item.itemCategoryName || "-"}
            />
            <DetailField
              label="Unit of Measure"
              value={item.unitOfMeasureName || "-"}
            />
            <DetailField
              label="Minimum Stock"
              value={item.minimumStock}
            />
            <DetailField
              label="Unit Price"
              value={formatCurrency(item.unitPrice)}
            />
          </div>

          <div className="mt-4 rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Description</p>
            <p className="mt-2 whitespace-pre-wrap text-gray-900">
              {item.description || "-"}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
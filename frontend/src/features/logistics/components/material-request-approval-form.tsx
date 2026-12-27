"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  useApproveMaterialRequest,
  useMaterialRequest,
} from "../hooks/use-material-requests";

import type { MaterialRequest } from "../types/material-request";

interface MaterialRequestApprovalFormProps {
  id: string;
}

interface ApprovalItemForm {
  materialRequestItemId: string;
  itemCode: string;
  itemName: string;
  requestedQuantity: number;
  approvedQuantity: string;
  notes: string | null;
}

// Parent component: fetch data and handle loading/error/status.
export function MaterialRequestApprovalForm({
  id,
}: MaterialRequestApprovalFormProps) {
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
          This material request cannot be approved.
        </p>

        <p className="mt-1 text-sm text-yellow-700">
          Only material requests with PENDING status can be approved.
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

  return (
    <MaterialRequestApprovalFields
      key={request.id}
      request={request}
    />
  );
}

// Child component: handle approval form and its state.
function MaterialRequestApprovalFields({
  request,
}: {
  request: MaterialRequest;
}) {
  const approveMutation = useApproveMaterialRequest(request.id);

  // Initialize state directly from the loaded request.
  const [approvalItems, setApprovalItems] = useState<
    ApprovalItemForm[]
  >(() =>
    request.items.map((item) => ({
      materialRequestItemId: item.id,
      itemCode: item.itemCode,
      itemName: item.itemName,
      requestedQuantity: item.requestedQuantity,
      approvedQuantity: String(item.requestedQuantity),
      notes: item.notes,
    }))
  );

  const [validationError, setValidationError] = useState("");

  function updateApprovedQuantity(
    index: number,
    value: string
  ) {
    setApprovalItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, approvedQuantity: value }
          : item
      )
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setValidationError("");

    if (approvalItems.length === 0) {
      setValidationError(
        "This material request does not contain any items."
      );
      return;
    }

    const invalidItem = approvalItems.some((item) => {
      const quantity = Number(item.approvedQuantity);

      return (
        item.approvedQuantity.trim() === "" ||
        !Number.isFinite(quantity) ||
        quantity < 0 ||
        quantity > item.requestedQuantity ||
        !/^\d+(\.\d{1,3})?$/.test(item.approvedQuantity)
      );
    });

    if (invalidItem) {
      setValidationError(
        "Approved quantity must be between zero and requested quantity, with up to 3 decimal places."
      );
      return;
    }

    try {
      await approveMutation.mutateAsync({
        items: approvalItems.map((item) => ({
          materialRequestItemId: item.materialRequestItemId,
          approvedQuantity: Number(item.approvedQuantity),
        })),
      });
    } catch {
      // API error is displayed below.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Request Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-base font-semibold text-gray-900">
          Request Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Request Number
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {request.requestNumber}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Requesting Location
            </p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {request.requestingLocationName}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Destination Location
            </p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {request.destinationLocationName}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Priority
            </p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {request.priority}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Required Date
            </p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {request.requiredDate
                ? new Date(
                    `${request.requiredDate}T00:00:00`
                  ).toLocaleDateString("id-ID")
                : "-"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Current Status
            </p>
            <p className="mt-1 text-sm font-semibold text-yellow-700">
              {request.status}
            </p>
          </div>
        </div>

        {request.notes && (
          <div className="mt-5 border-t border-gray-100 pt-4">
            <p className="text-xs font-medium uppercase text-gray-500">
              Request Notes
            </p>
            <p className="mt-1 text-sm text-gray-700">
              {request.notes}
            </p>
          </div>
        )}
      </section>

      {/* Approval Items */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            Item Approval
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review requested quantities and enter approved quantities.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Item
                </th>

                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Requested Quantity
                </th>

                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Approved Quantity
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {approvalItems.map((item, index) => (
                <tr key={item.materialRequestItemId}>
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {item.itemName}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.itemCode}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-gray-700">
                    {item.requestedQuantity.toLocaleString("id-ID")}
                  </td>

                  <td className="min-w-48 px-5 py-4">
                    <input
                      type="number"
                      min="0"
                      max={item.requestedQuantity}
                      step="0.001"
                      value={item.approvedQuantity}
                      onChange={(event) =>
                        updateApprovedQuantity(
                          index,
                          event.target.value
                        )
                      }
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      Max: {item.requestedQuantity.toLocaleString("id-ID")}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-200 px-5 py-3 text-sm text-gray-500">
          Total Items: {approvalItems.length}
        </div>
      </section>

      {/* Validation and API Error */}
      {(validationError || approveMutation.isError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {validationError ||
            (approveMutation.error instanceof Error
              ? approveMutation.error.message
              : "Failed to approve material request. Please try again.")}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={`/logistics/material-requests/${request.id}`}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={
            approveMutation.isPending ||
            approvalItems.length === 0
          }
          className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {approveMutation.isPending
            ? "Approving..."
            : "Approve Material Request"}
        </button>
      </div>
    </form>
  );
}

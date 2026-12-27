"use client";
import Link from "next/link";
import { useMaterialRequest } from "../hooks/use-material-requests";
import { MaterialRequestStatusUpdateForm } from "./material-request-status-update-form";

interface MaterialRequestDetailProps {
  id: string;
}

function formatDate(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusClass(status: string): string {
  switch (status.toUpperCase()) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";
    case "APPROVED":
      return "bg-blue-100 text-blue-800";
    case "IN_PROGRESS":
      return "bg-indigo-100 text-indigo-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "REJECTED":
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 break-word text-sm font-medium text-gray-900">
        {value || "-"}
      </p>
    </div>
  );
}

export function MaterialRequestDetail({
  id,
}: MaterialRequestDetailProps) {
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
        Loading material request details...
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-red-600">
          Failed to load material request details.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {error instanceof Error
            ? error.message
            : "Material request data could not be found."}
        </p>

        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/logistics/material-requests"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">
              {request.requestNumber}
            </h2>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(request.status)}`}
            >
              {request.status.replaceAll("_", " ")}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Material Request details and requested items.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/logistics/material-requests"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to List
          </Link>

        {request.status === "PENDING" && (
        <>
         <Link
            href={`/logistics/material-requests/${request.id}/edit`}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            Edit Request
          </Link>
          <Link
            href={`/logistics/material-requests/${request.id}/approve`}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
          >
          Approve Request
        </Link>
        </>
        )}
        </div>
      </div>

      {/* Request Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-5 text-base font-semibold text-gray-900">
          Request Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField
            label="Request Number"
            value={request.requestNumber}
          />

          <DetailField
            label="Request Date"
            value={formatDateTime(request.requestDate)}
          />

          <DetailField
            label="Required Date"
            value={formatDate(request.requiredDate)}
          />

          <DetailField
            label="Requesting Location"
            value={`${request.requestingLocationCode} - ${request.requestingLocationName}`}
          />

          <DetailField
            label="Destination Location"
            value={`${request.destinationLocationCode} - ${request.destinationLocationName}`}
          />

          <DetailField
            label="Priority"
            value={request.priority}
          />

          <DetailField
            label="Requested By User ID"
            value={request.requestedByUserId}
          />

          <DetailField
            label="Approved By User ID"
            value={request.approvedByUserId}
          />

          <DetailField
            label="Approved At"
            value={formatDateTime(request.approvedAt)}
          />

          <DetailField
            label="Created At"
            value={formatDateTime(request.createdAt)}
          />

          <DetailField
            label="Last Updated At"
            value={formatDateTime(request.updatedAt)}
          />
        </div>

        <div className="mt-5 border-t border-gray-100 pt-5">
          <DetailField
            label="Request Notes"
            value={request.notes}
          />
        </div>
      </section>

      {/* Requested Items */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h3 className="text-base font-semibold text-gray-900">
            Requested Items
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Items included in this material request.
          </p>
        </div>

        {!request.items || request.items.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No requested items found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    No.
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Item Code
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Item Name
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Requested Quantity
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Approved Quantity
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Notes
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {request.items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {index + 1}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-900">
                      {item.itemCode}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {item.itemName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-gray-700">
                      {item.requestedQuantity.toLocaleString("id-ID")}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-gray-700">
                      {item.approvedQuantity === null
                        ? "-"
                        : item.approvedQuantity.toLocaleString("id-ID")}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.notes || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-200 px-5 py-3 text-sm text-gray-500">
          Total Items: {request.items?.length ?? 0}
        </div>
      </section>
{/* Related Shipments */}
<section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
  <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">
        Related Shipments
      </h2>
      <p className="text-sm text-gray-500">
        Shipments associated with this material request.
      </p>
    </div>

    <span className="text-sm font-medium text-gray-600">
      {request.shipments?.length ?? 0} Shipment(s)
    </span>
  </div>

  {!request.shipments || request.shipments.length === 0 ? (
    <div className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center">
      <p className="text-sm font-medium text-gray-600">
        No shipments found.
      </p>
      <p className="mt-1 text-xs text-gray-400">
        No shipment has been created for this material request yet.
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Shipment Number
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Tracking Number
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Route
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Shipped Date
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
              Estimated Arrival
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 bg-white">
          {request.shipments.map((shipment) => (
            <tr key={shipment.id}>
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                {shipment.shipmentNumber}
              </td>

              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {shipment.trackingNumber || "-"}
              </td>

              <td className="min-w-55 px-4 py-3 text-sm text-gray-600">
                <div>
                  <p>
                    {shipment.originLocationCode} -{" "}
                    {shipment.originLocationName}
                  </p>
                  <p className="mt-1 text-gray-400">
                    to {shipment.destinationLocationCode} -{" "}
                    {shipment.destinationLocationName}
                  </p>
                </div>
              </td>

              <td className="whitespace-nowrap px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                    shipment.status
                  )}`}
                >
                  {shipment.status.replaceAll("_", " ")}
                </span>
              </td>

              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {shipment.shippedAt
                  ? formatDate(shipment.shippedAt)
                  : "-"}
              </td>

              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {shipment.estimatedArrivalAt
                  ? formatDate(shipment.estimatedArrivalAt)
                  : "-"}
              </td>

              <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                <Link
                  href={`/logistics/shipments/${shipment.id}`}
                  className="font-medium text-blue-600 hover:text-blue-800"
                >
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>
      {/* Update Status */}
      <MaterialRequestStatusUpdateForm
        id={request.id}
        currentStatus={request.status}
      />
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { useShipment } from "../hooks/use-shipments";
import { ShipmentAddItemForm } from "./shipment-add-item-form";
import { ShipmentStatusUpdateForm } from "./shipment-status-update-form";

interface ShipmentDetailProps {
  id: string;
}
function formatDateTime(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    PREPARING: "bg-yellow-100 text-yellow-700",
    IN_TRANSIT: "bg-blue-100 text-blue-700",
    DELAYED: "bg-red-100 text-red-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-gray-100 text-gray-600",
  };

  const labels: Record<string, string> = {
    PREPARING: "Preparing",
    IN_TRANSIT: "In Transit",
    DELAYED: "Delayed",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {labels[status] ?? status}
    </span>
  );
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
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-medium text-gray-900">
        {value || "-"}
      </p>
    </div>
  );
}

export function ShipmentDetail({ id }: ShipmentDetailProps) {
  const {
    data: shipment,
    isLoading,
    isError,
    error,
    refetch,
  } = useShipment(id);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [itemSuccess, setItemSuccess] = useState(false);
  const [isStatusUpdateOpen, setIsStatusUpdateOpen] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading shipment details...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-red-700">
          Failed to load shipment
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>

        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>

          <Link
            href="/logistics/shipments"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to Shipments
          </Link>
        </div>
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

        <Link
          href="/logistics/shipments"
          className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to Shipments
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Shipment Summary */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
       <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">
              Shipment Number
            </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900">
            {shipment.shipmentNumber}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
            Created at {formatDateTime(shipment.createdAt)}
            </p>
          </div>
        <div className="flex flex-wrap items-center gap-3">
          {getStatusBadge(shipment.status)}
          {shipment.status !== "DELIVERED" && shipment.status !== "CANCELLED" && (
          <button
              type="button"
              onClick={() => {
              setStatusSuccess(false);
              setIsStatusUpdateOpen(true);
        }}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Update Status
         </button>
        )}

        {shipment.status !== "DELIVERED" &&
         shipment.status !== "CANCELLED" && (
      <Link
        href={`/logistics/shipments/${shipment.id}/edit`}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        Edit Shipment
      </Link>
      )}
      </div>
        </div>
        <div className="mt-5 grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField
            label="Tracking Number"
            value={shipment.trackingNumber}
          />

          <DetailField
            label="Carrier Name"
            value={shipment.carrierName}
          />

          <DetailField
            label="Material Request ID"
            value={shipment.materialRequestId}
          />

          <DetailField
            label="Created By User ID"
            value={shipment.createdByUserId}
          />
        </div>
        {statusSuccess && (
        <div role="status"
          className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          Shipment status updated successfully.
        </div>
        )}
      </section>

      {/* Location Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="text-base font-semibold text-gray-900">
          Location Information
        </h3>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Origin Location
            </p>

            <h4 className="mt-2 text-lg font-semibold text-gray-900">
              {shipment.originLocationName}
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Code: {shipment.originLocationCode}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Destination Location
            </p>

            <h4 className="mt-2 text-lg font-semibold text-gray-900">
              {shipment.destinationLocationName}
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Code: {shipment.destinationLocationCode}
            </p>
          </div>
        </div>
      </section>

      {/* Delivery Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="text-base font-semibold text-gray-900">
          Delivery Information
        </h3>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField
            label="Shipped Date"
            value={formatDateTime(shipment.shippedAt)}
          />

          <DetailField
            label="Estimated Arrival"
            value={formatDateTime(shipment.estimatedArrivalAt)}
          />

          <DetailField
            label="Delivered Date"
            value={formatDateTime(shipment.deliveredAt)}
          />
        </div>

        <div className="mt-5 border-t border-gray-100 pt-5">
          <DetailField
            label="Notes"
            value={shipment.notes}
          />
        </div>
      </section>

      {/* Shipment Items */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h3 className="text-base font-semibold text-gray-900">
        Shipment Items
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        Items included in this shipment.
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
        {shipment.items?.length ?? 0} item(s)
      </span>

      {shipment.status !== "DELIVERED" &&
        shipment.status !== "CANCELLED" && (
          <button
            type="button"
            onClick={() => {
              setItemSuccess(false);
              setIsAddItemOpen(true);
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Add Item
          </button>
        )}
    </div>
  </div>

  {itemSuccess && (
    <div
      role="status"
      className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
    >
      Shipment item added successfully.
    </div>
  )}

        {!shipment.items || shipment.items.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
            <p className="font-medium text-gray-700">
              No shipment items
            </p>

            <p className="mt-1 text-sm text-gray-500">
              No items have been added to this shipment yet.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-150 text-left text-sm">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Item Code
                  </th>

                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Item Name
                  </th>

                  <th className="px-4 py-3 text-right font-semibold text-gray-700">
                    Quantity
                  </th>

                  <th className="px-4 py-3 font-semibold text-gray-700">
                    Notes
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {shipment.items.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                      {item.itemCode}
                    </td>

                    <td className="px-4 py-3 text-gray-700">
                      {item.itemName}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700">
                      {item.quantity}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {item.notes || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Tracking History */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Tracking History
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Shipment status and tracking event history.
          </p>
        </div>

        {!shipment.trackingEvents ||
        shipment.trackingEvents.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
            <p className="font-medium text-gray-700">
              No tracking history
            </p>

            <p className="mt-1 text-sm text-gray-500">
              No tracking events are available for this shipment.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {[...shipment.trackingEvents]
              .sort(
                (a, b) =>
                  new Date(b.eventDate).getTime() -
                  new Date(a.eventDate).getTime()
              )
              .map((event, index) => (
                <div key={event.id} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                      {index + 1}
                    </div>

                    {index !==
                      shipment.trackingEvents.length - 1 && (
                      <div className="mt-2 min-h-8 w-px flex-1 bg-gray-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      {getStatusBadge(event.status)}

                      <span className="text-xs text-gray-500">
                        {formatDateTime(event.eventDate)}
                      </span>
                    </div>

                    <p className="mt-2 font-medium text-gray-900">
                      {event.description}
                    </p>

                    {event.locationName && (
                      <p className="mt-1 text-sm text-gray-500">
                        Location: {event.locationName}
                      </p>
                    )}

                    {(event.latitude !== null ||
                      event.longitude !== null) && (
                      <p className="mt-1 text-xs text-gray-400">
                        Coordinates: {event.latitude ?? "-"},{" "}
                        {event.longitude ?? "-"}
                      </p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
      {/* Add Shipment Item Modal */}
      {isAddItemOpen && (
        <ShipmentAddItemForm
          shipmentId={shipment.id}
          onClose={() => setIsAddItemOpen(false)}
          onAdded={() => setItemSuccess(true)}
        />
      )}
      {/* Update Shipment Status Modal */}
      {isStatusUpdateOpen && (
       <ShipmentStatusUpdateForm
          shipmentId={shipment.id}
          currentStatus={shipment.status}
          onClose={() => setIsStatusUpdateOpen(false)}
          onUpdated={() => setStatusSuccess(true)}
        />
)}
    </div>
  );
}

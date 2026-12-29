"use client";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import {useShipments,} from "../hooks/use-shipments";
import {useMaterialRequests,} from "../hooks/use-material-requests";

function formatDate(value: string | null): string {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: number): string {
 if(!value) return "-"; 
 const date = new Date(value);
 if (Number.isNaN(date.getTime())) return "-";
 return date.toLocaleString("id-ID", { 
  day: "2-digit",
  month: "short",
  year: "numeric", 
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit", 
 })
}

function getStatusClass(status: string): string {
  switch (status.toUpperCase()) {
    case "PREPARING":
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";

    case "IN_TRANSIT":
    case "APPROVED":
      return "bg-blue-100 text-blue-800";

    case "IN_PROGRESS":
      return "bg-indigo-100 text-indigo-800";

    case "DELIVERED":
    case "COMPLETED":
      return "bg-green-100 text-green-800";

    case "DELAYED":
      return "bg-orange-100 text-orange-800";

    case "REJECTED":
    case "CANCELLED":
      return "bg-red-100 text-red-800";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className="rounded-lg bg-gray-100 p-2">
          <Icon className="h-5 w-5 text-gray-600" />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-gray-900">
        {value.toLocaleString("id-ID")}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}

function StatusOverview({
  title,
  description,
  statuses,
  total,
}: {
  title: string;
  description: string;
  statuses: { label: string; count: number }[];
  total: number;
}) {
  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold text-gray-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {statuses.map((status) => {
          const percentage =
            total > 0
              ? Math.round((status.count / total) * 100)
              : 0;

          return (
            <div key={status.label}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">
                  {status.label}
                </span>

                <span className="text-gray-500">
                  {status.count.toLocaleString("id-ID")} ({percentage}%)
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 border-t pt-3 text-sm text-gray-500">
        Total:{" "}
        <span className="font-semibold text-gray-900">
          {total.toLocaleString("id-ID")}
        </span>
      </div>
    </section>
  );
}

export function LogisticsDashboard() {
  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentError,
    error: shipmentError,
    isFetching: isFetchingShipments,
    dataUpdatedAt: shipmentsUpdatedAt,
    refetch: refetchShipments,
  } = useShipments();

  const {
    data: materialRequests = [],
    isLoading: isLoadingRequests,
    isError: isRequestError,
    error: requestError,
    isFetching: isFetchingRequests,
    dataUpdatedAt: requestsUpdatedAt,
    refetch: refetchRequests,
  } = useMaterialRequests();

  const isLoading = isLoadingShipments || isLoadingRequests;
  const isFetching = isFetchingShipments || isFetchingRequests;
  const hasError = isShipmentError || isRequestError;
  const lastUpdatedAt = shipmentsUpdatedAt > 0 && requestsUpdatedAt > 0
    ? Math.min(shipmentsUpdatedAt, requestsUpdatedAt)
    : 0;

  const handleRefresh = async () => {
    await Promise.all([
      refetchShipments(),
      refetchRequests(),
    ]);
  };

  const shipmentSummary = {
    total: shipments.length,
    preparing: shipments.filter((item) => item.status.toUpperCase() === "PREPARING").length,
    inTransit: shipments.filter((item) => item.status.toUpperCase() === "IN_TRANSIT").length,
    delivered: shipments.filter((item) => item.status.toUpperCase() === "DELIVERED").length,
    delayed: shipments.filter((item) => item.status.toUpperCase() === "DELAYED").length,
    cancelled: shipments.filter((item) => item.status.toUpperCase() === "CANCELLED").length,
  };

  const requestSummary = {
    total: materialRequests.length,
    pending: materialRequests.filter((item) => item.status.toUpperCase() === "PENDING").length,
    approved: materialRequests.filter((item) => item.status.toUpperCase() === "APPROVED").length,
    inProgress: materialRequests.filter((item) => item.status.toUpperCase() === "IN_PROGRESS").length,
    completed: materialRequests.filter((item) => item.status.toUpperCase() === "COMPLETED").length,
    rejected: materialRequests.filter((item) => item.status.toUpperCase() === "REJECTED").length,
    cancelled: materialRequests.filter((item) => item.status.toUpperCase() === "CANCELLED").length,
  };

  const recentShipments = [...shipments]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const recentMaterialRequests = [...materialRequests]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center text-sm text-gray-500">
        Loading logistics dashboard...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load logistics dashboard
          </h2>
        </div>

        {isShipmentError && (
          <p className="mt-2 text-sm text-gray-600">
            Shipment:{" "}
            {shipmentError instanceof Error
              ? shipmentError.message
              : "An unexpected error occurred."}
          </p>
        )}

        {isRequestError && (
          <p className="mt-2 text-sm text-gray-600">
            Material Request:{" "}
            {requestError instanceof Error
              ? requestError.message
              : "An unexpected error occurred."}
          </p>
        )}

        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h2 className="text-lg font-semibold text-gray-900">
                Logistics Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
                Overview of shipment activities and material requests.
            </p>

            <p className="mt-2 text-xs text-gray-500">
                Last Updated:{" "}
            <span className="font-medium text-gray-700">
            {lastUpdatedAt > 0 ? formatDateTime(lastUpdatedAt)
            : "Not available"}
            </span>
            </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Shipment Summary */}
      <section className="space-y-3">
        <h2 className="font-semibold text-gray-900">
          Shipment Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            title="Total Shipments"
            value={shipmentSummary.total}
            description="All registered shipments"
            icon={Package}
          />

          <SummaryCard
            title="Preparing"
            value={shipmentSummary.preparing}
            description="Shipments being prepared"
            icon={Clock}
          />

          <SummaryCard
            title="In Transit"
            value={shipmentSummary.inTransit}
            description="Shipments on the way"
            icon={Truck}
          />

          <SummaryCard
            title="Delivered"
            value={shipmentSummary.delivered}
            description="Successfully delivered"
            icon={CheckCircle2}
          />

          <SummaryCard
            title="Delayed"
            value={shipmentSummary.delayed}
            description="Delayed shipments"
            icon={Activity}
          />
         <SummaryCard
            title="Cancelled"
            value={shipmentSummary.cancelled}
            description="Cancelled shipments"
            icon={XCircle}
        />
        </div>
      </section>

      {/* Material Request Summary */}
      <section className="space-y-3">
        <h2 className="font-semibold text-gray-900">
          Material Request Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Total Requests"
            value={requestSummary.total}
            description="All material requests"
            icon={Package}
          />

          <SummaryCard
            title="Pending"
            value={requestSummary.pending}
            description="Waiting for approval"
            icon={Clock}
          />

          <SummaryCard
            title="Approved"
            value={requestSummary.approved}
            description="Approved requests"
            icon={CheckCircle2}
          />

          <SummaryCard
            title="In Progress"
            value={requestSummary.inProgress}
            description="Requests being processed"
            icon={Activity}
          />

          <SummaryCard
            title="Completed"
            value={requestSummary.completed}
            description="Completed requests"
            icon={CheckCircle2}
          />
          <SummaryCard
            title="Rejected"
            value={requestSummary.rejected}
            description="Rejected requests"
            icon={XCircle}
          />
          <SummaryCard
            title="Cancelled"
            value={requestSummary.cancelled}
            description="Cancelled requests"
            icon={XCircle}
        />
        </div>
      </section>

      {/* Status Overview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <StatusOverview
          title="Shipment Status Overview"
          description="Distribution of shipments by current status."
          total={shipmentSummary.total}
          statuses={[
            { label: "Preparing", count: shipmentSummary.preparing },
            { label: "In Transit", count: shipmentSummary.inTransit },
            { label: "Delivered", count: shipmentSummary.delivered },
            { label: "Delayed", count: shipmentSummary.delayed },
            { label: "Cancelled", count: shipmentSummary.cancelled },
          ]}
        />

        <StatusOverview
          title="Material Request Status Overview"
          description="Distribution of material requests by current status."
          total={requestSummary.total}
          statuses={[
            { label: "Pending", count: requestSummary.pending },
            { label: "Approved", count: requestSummary.approved },
            { label: "In Progress", count: requestSummary.inProgress },
            { label: "Completed", count: requestSummary.completed },
            { label: "Rejected", count: requestSummary.rejected },
            { label: "Cancelled", count: requestSummary.cancelled },
          ]}
        />
      </div>

      {/* Recent Shipments */}
      <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Recent Shipments
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest registered shipments.
            </p>
          </div>

          <Link
            href="/logistics/shipments"
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View All
          </Link>
        </div>

        {recentShipments.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            No shipments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Shipment
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Tracking Number
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Route
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Estimated Arrival
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {recentShipments.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium">
                      <Link
                        href={`/logistics/shipments/${shipment.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {shipment.shipmentNumber}
                      </Link>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {shipment.trackingNumber || "-"}
                    </td>

                    <td className="min-w-55 px-5 py-4 text-sm text-gray-600">
                      {shipment.originLocationName} →{" "}
                      {shipment.destinationLocationName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(shipment.status)}`}
                      >
                        {shipment.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {formatDate(shipment.estimatedArrivalAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Material Requests */}
      <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Recent Material Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest submitted material requests.
            </p>
          </div>

          <Link
            href="/logistics/material-requests"
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View All
          </Link>
        </div>

        {recentMaterialRequests.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            No material requests found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Request Number
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Requesting Location
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Destination
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Priority
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Request Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {recentMaterialRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium">
                      <Link
                        href={`/logistics/material-requests/${request.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {request.requestNumber}
                      </Link>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {request.requestingLocationName}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {request.destinationLocationName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {request.priority}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(request.status)}`}
                      >
                        {request.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {formatDate(request.requestDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
"use client";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  Send,
  Truck,
  XCircle,
} from "lucide-react";

import { useShipments } from "@/features/logistics/hooks/use-shipments";
import { useMaterialRequests } from "@/features/logistics/hooks/use-material-requests";
import { OverviewStatCard } from "./overview-stat-card";

export function LogisticsOverview() {
  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentsError,
    refetch: refetchShipments,
    isFetching: isFetchingShipments,
  } = useShipments();

  const {
    data: materialRequests = [],
    isLoading: isLoadingRequests,
    isError: isRequestsError,
    refetch: refetchRequests,
    isFetching: isFetchingRequests,
  } = useMaterialRequests();

  const isLoading = isLoadingShipments || isLoadingRequests;
  const hasError = isShipmentsError || isRequestsError;
  const isFetching = isFetchingShipments || isFetchingRequests;

  // Shipment statistics
  const totalShipments = shipments.length;

  const preparingShipments = shipments.filter(
    (item) => item.status?.toUpperCase() === "PREPARING",).length;

  const inTransitShipments = shipments.filter(
    (item) => item.status?.toUpperCase() === "IN_TRANSIT",).length;

  const deliveredShipments = shipments.filter(
    (item) => item.status?.toUpperCase() === "DELIVERED",).length;

  const delayedShipments = shipments.filter(
    (item) => item.status?.toUpperCase() === "DELAYED",).length;

  // Material request statistics
  const totalRequests = materialRequests.length;

  const pendingRequests = materialRequests.filter(
    (item) => item.status?.toUpperCase() === "PENDING",).length;

  const approvedRequests = materialRequests.filter(
    (item) => item.status?.toUpperCase() === "APPROVED",).length;

  const inProgressRequests = materialRequests.filter(
    (item) => item.status?.toUpperCase() === "IN_PROGRESS",).length;

  const completedRequests = materialRequests.filter(
    (item) => item.status?.toUpperCase() === "COMPLETED",).length;

  const handleRefresh = async () => {
    await Promise.all([
      refetchShipments(),
      refetchRequests(),
    ]);
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
        Loading logistics overview...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <h2 className="font-semibold">
            Failed to load logistics overview
          </h2>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Shipment or material request data could not be retrieved.
          Please check the API connection and try again.
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Logistics & Tracking Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of shipments and material requests.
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

      {/* Shipment Overview */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900">
          Shipment Overview
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <OverviewStatCard
            title="Total Shipments"
            value={totalShipments}
            description="All registered shipments"
            icon={Package}
          />

          <OverviewStatCard
            title="Preparing"
            value={preparingShipments}
            description="Shipments being prepared"
            icon={Clock3}
            iconClassName="bg-yellow-100 text-yellow-700"
          />

          <OverviewStatCard
            title="In Transit"
            value={inTransitShipments}
            description="Shipments currently in transit"
            icon={Truck}
            iconClassName="bg-blue-100 text-blue-700"
          />

          <OverviewStatCard
            title="Delivered"
            value={deliveredShipments}
            description="Successfully delivered shipments"
            icon={CheckCircle2}
            iconClassName="bg-green-100 text-green-700"
          />

          <OverviewStatCard
            title="Delayed"
            value={delayedShipments}
            description="Shipments reported as delayed"
            icon={AlertTriangle}
            iconClassName="bg-red-100 text-red-700"
          />
        </div>
      </div>

      {/* Material Request Overview */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900">
          Material Request Overview
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <OverviewStatCard
            title="Total Requests"
            value={totalRequests}
            description="All registered material requests"
            icon={Send}
          />

          <OverviewStatCard
            title="Pending"
            value={pendingRequests}
            description="Requests waiting for review"
            icon={Clock3}
            iconClassName="bg-yellow-100 text-yellow-700"
          />

          <OverviewStatCard
            title="Approved"
            value={approvedRequests}
            description="Requests that have been approved"
            icon={CheckCircle2}
            iconClassName="bg-green-100 text-green-700"
          />

          <OverviewStatCard
            title="In Progress"
            value={inProgressRequests}
            description="Requests currently being processed"
            icon={Package}
            iconClassName="bg-blue-100 text-blue-700"
          />

          <OverviewStatCard
            title="Completed"
            value={completedRequests}
            description="Completed material requests"
            icon={CheckCircle2}
            iconClassName="bg-green-100 text-green-700"
          />
        </div>
      </div>
    </section>
  );
}

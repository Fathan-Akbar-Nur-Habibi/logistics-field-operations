"use client";

import Link from "next/link";
import { useMaintenanceRecord } from "@/features/maintenance/hooks/use-maintenance";

interface MaintenanceRecordDetailProps {id: string;}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatCurrency(value: number | null | undefined) {
  if (value == null) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium wrap-break-word">{value ?? "-"}</p>
    </div>
  );
}

export function MaintenanceRecordDetail({
  id,
}: MaintenanceRecordDetailProps) {
  const {
    data: record,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMaintenanceRecord(id);

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading maintenance record...
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="space-y-4 rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Maintenance record not found."}
        </p>

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Try Again
          </button>

          <Link
            href="/maintenance/records"
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Back to Records
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Maintenance Record
          </p>

          <h2 className="text-xl font-bold">
            {record.workOrderNumber}
          </h2>

          <p className="text-sm text-muted-foreground">
            {record.workOrderTitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isFetching && (
            <span className="text-xs text-muted-foreground">
              Updating...
            </span>
          )}

          <Link
            href="/maintenance/records"
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Back to Records
          </Link>
        </div>
      </div>

      {/* Work Order & Asset Information */}
      <section className="rounded-lg border p-5">
        <h3 className="mb-4 font-semibold">
          Work Order & Asset Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label="Work Order Number"
            value={record.workOrderNumber}
          />

          <InfoItem
            label="Work Order Title"
            value={record.workOrderTitle}
          />

          <InfoItem
            label="Asset Code"
            value={record.assetCode}
          />

          <InfoItem
            label="Asset Name"
            value={record.assetName}
          />

          <InfoItem
            label="Work Order ID"
            value={record.maintenanceWorkOrderId}
          />

          <InfoItem
            label="Asset ID"
            value={record.assetId}
          />
        </div>
      </section>

      {/* Maintenance Information */}
      <section className="rounded-lg border p-5">
        <h3 className="mb-4 font-semibold">
          Maintenance Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InfoItem
            label="Maintenance Date"
            value={formatDateTime(record.maintenanceDate)}
          />

          <InfoItem
            label="Performed By"
            value={record.performedByEmployeeName}
          />

          <InfoItem
            label="Performed By Employee ID"
            value={record.performedByEmployeeId}
          />
        </div>

        <div className="mt-5 space-y-2">
          <p className="text-sm text-muted-foreground">
            Work Description
          </p>

          <p className="whitespace-pre-wrap text-sm leading-6">
            {record.workDescription}
          </p>
        </div>

        <div className="mt-5 space-y-2">
          <p className="text-sm text-muted-foreground">
            Parts Replaced
          </p>

          <p className="whitespace-pre-wrap text-sm leading-6">
            {record.partsReplaced || "-"}
          </p>
        </div>
      </section>

      {/* Maintenance Cost */}
      <section className="rounded-lg border p-5">
        <h3 className="mb-4 font-semibold">
          Maintenance Cost
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <InfoItem
            label="Labor Cost"
            value={formatCurrency(record.laborCost)}
          />

          <InfoItem
            label="Parts Cost"
            value={formatCurrency(record.partsCost)}
          />

          <InfoItem
            label="Actual Cost"
            value={formatCurrency(record.actualCost)}
          />
        </div>
      </section>

      {/* Notes & Audit Information */}
      <section className="rounded-lg border p-5">
        <h3 className="mb-4 font-semibold">
          Additional Information
        </h3>

        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Notes</p>

            <p className="whitespace-pre-wrap text-sm leading-6">
              {record.notes || "-"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoItem
              label="Created At"
              value={formatDateTime(record.createdAt)}
            />

            <InfoItem
              label="Updated At"
              value={formatDateTime(record.updatedAt)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

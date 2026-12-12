"use client";
import Link from "next/link";
import { useCrewSchedule } from "@/features/crew/hooks/use-crew-schedules";

interface CrewScheduleDetailProps {
  id: string;
}

function formatWorkDate(value: string) {
  if (!value) return "-";

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function formatTime(value: string) {
  if (!value) return "-";
  return value.slice(0, 5);
}

function formatDateTime(value: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getStatusClass(status: string) {
  switch (status.toUpperCase()) {
    case "SCHEDULED":
      return "bg-blue-100 text-blue-700";
    case "IN_PROGRESS":
      return "bg-yellow-100 text-yellow-700";
    case "COMPLETED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "-"}</p>
    </div>
  );
}

export function CrewScheduleDetail({ id }: CrewScheduleDetailProps) {
  const {
    data: schedule,
    isLoading,
    isError,
    error,
    refetch,
  } = useCrewSchedule(id);

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading crew schedule details...
      </div>
    );
  }

  if (isError || !schedule) {
    return (
      <div className="space-y-4 rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Crew schedule not found."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Employee Information */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">Employee Information</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DetailItem
            label="Employee Number"
            value={schedule.employeeNumber}
          />
          <DetailItem
            label="Employee Name"
            value={schedule.employeeName}
          />
        </div>
      </section>

      {/* Shift Information */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">Shift Information</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DetailItem label="Shift Code" value={schedule.shiftCode} />
          <DetailItem label="Shift Name" value={schedule.shiftName} />
          <DetailItem
            label="Start Time"
            value={formatTime(schedule.startTime)}
          />
          <DetailItem
            label="End Time"
            value={formatTime(schedule.endTime)}
          />
        </div>
      </section>

      {/* Location Information */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">Location Information</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DetailItem label="Location Code" value={schedule.locationCode} />
          <DetailItem label="Location Name" value={schedule.locationName} />
        </div>
      </section>

      {/* Schedule Information */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">Schedule Information</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DetailItem
            label="Work Date"
            value={formatWorkDate(schedule.workDate)}
          />

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Status</p>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                schedule.status
              )}`}
            >
              {schedule.status.replaceAll("_", " ")}
            </span>
          </div>

          <div className="space-y-1 md:col-span-2">
            <p className="text-sm text-muted-foreground">Notes</p>
            <p className="whitespace-pre-wrap font-medium">
              {schedule.notes || "-"}
            </p>
          </div>
        </div>
      </section>

      {/* Record Information */}
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">Record Information</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DetailItem
            label="Created At"
            value={formatDateTime(schedule.createdAt)}
          />
          <DetailItem
            label="Updated At"
            value={formatDateTime(schedule.updatedAt)}
          />
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap justify-end gap-3">
        <Link
          href="/crew/schedules"
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          Back to Schedules
        </Link>

        <Link
          href={`/crew/schedules/${schedule.id}/edit`}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Edit Schedule
        </Link>
      </div>
    </div>
  );
}

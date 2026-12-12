"use client";
import Link from "next/link";
import { useShift } from "../hooks/use-shifts";

interface ShiftDetailProps {
  id: string;
}

function formatTime(value: string) {
  if (!value) return "-";
  return value.slice(0, 5);
}

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ShiftDetail({ id }: ShiftDetailProps) {
  const {
    data: shift,
    isLoading,
    isError,
    error,
  } = useShift(id);

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading shift details...
      </div>
    );
  }

  if (isError || !shift) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="font-medium text-destructive">
          Failed to load shift details.
        </p>

        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Shift data was not found."}
        </p>

        <Link
          href="/crew/shifts"
          className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
        >
          Back to Shift Management
        </Link>
      </div>
    );
  }

  const details = [
    {
      label: "Shift Code",
      value: shift.code,
    },
    {
      label: "Shift Name",
      value: shift.name,
    },
    {
      label: "Start Time",
      value: formatTime(shift.startTime),
    },
    {
      label: "End Time",
      value: formatTime(shift.endTime),
    },
    {
      label: "Description",
      value: shift.description || "-",
    },
    {
      label: "Created At",
      value: formatDate(shift.createdAt),
    },
    {
      label: "Updated At",
      value: formatDate(shift.updatedAt),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Shift Information
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete information about this work shift.
            </p>
          </div>

          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${
              shift.isActive
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {shift.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-sm text-muted-foreground">
                {item.label}
              </p>

              <p className="wrap-break-word text-sm font-medium">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Link
          href="/crew/shifts"
          className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
        >
          Back to Shift Management
        </Link>

        <Link
          href={`/crew/shifts/${shift.id}/edit`}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Edit Shift
        </Link>
      </div>
    </div>
  );
}

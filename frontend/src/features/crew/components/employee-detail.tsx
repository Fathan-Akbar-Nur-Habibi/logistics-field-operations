"use client";
import { useEmployee } from "../hooks/use-crew";
interface EmployeeDetailProps {
  employeeId: string;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

interface DetailItemProps {
  label: string;
  value: string | null | undefined;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">
        {label}
      </p>

      <p className="font-medium wrap-break-word">
        {value || "-"}
      </p>
    </div>
  );
}

export function EmployeeDetail({
  employeeId,
}: EmployeeDetailProps) {
  const {
    data: employee,
    isLoading,
    isError,
    error,
    refetch,
  } = useEmployee(employeeId);

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading employee details...
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load employee details."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Employee not found
  if (!employee) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Employee not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Employee Summary */}
      <div className="flex flex-col gap-4 rounded-lg border p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">
            Employee Number
          </p>

          <h2 className="text-xl font-bold tracking-tight">
            {employee.employeeNumber}
          </h2>

          <p className="text-sm text-muted-foreground">
            {employee.fullName}
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-sm font-medium ${
            employee.isActive
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          {employee.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Personal Information */}
      <div className="space-y-5 rounded-lg border p-6">
        <div>
          <h3 className="text-base font-semibold">
            Personal Information
          </h3>

          <p className="text-sm text-muted-foreground">
            Employee personal and contact information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Employee Number"
            value={employee.employeeNumber}
          />

          <DetailItem
            label="Full Name"
            value={employee.fullName}
          />

          <DetailItem
            label="Email Address"
            value={employee.email}
          />

          <DetailItem
            label="Phone Number"
            value={employee.phoneNumber}
          />
        </div>
      </div>

      {/* Employment Information */}
      <div className="space-y-5 rounded-lg border p-6">
        <div>
          <h3 className="text-base font-semibold">
            Employment Information
          </h3>

          <p className="text-sm text-muted-foreground">
            Employee department, position, and employment status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Department"
            value={employee.department}
          />

          <DetailItem
            label="Position"
            value={employee.position}
          />

          <DetailItem
            label="Hire Date"
            value={formatDate(employee.hireDate)}
          />

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              Employment Status
            </p>

            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                employee.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {employee.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>

      {/* Record Information */}
      <div className="space-y-5 rounded-lg border p-6">
        <div>
          <h3 className="text-base font-semibold">
            Record Information
          </h3>

          <p className="text-sm text-muted-foreground">
            Employee record creation and update information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <DetailItem
            label="Created At"
            value={formatDateTime(employee.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDateTime(employee.updatedAt)}
          />
        </div>
      </div>
    </div>
  );
}

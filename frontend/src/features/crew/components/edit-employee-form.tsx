"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {useEmployee,useUpdateEmployee,} from "../hooks/use-crew";
import type {Employee,UpdateEmployeeRequest,} from "../types/employee";

interface EditEmployeeFormProps {
  employeeId: string;
}

function mapEmployeeToForm(
  employee: Employee
): UpdateEmployeeRequest {
  return {
    fullName: employee.fullName,
    email: employee.email,
    phoneNumber: employee.phoneNumber,
    position: employee.position,
    department: employee.department,
    hireDate: employee.hireDate.slice(0, 10),
    isActive: employee.isActive,
  };
}

export function EditEmployeeForm({
  employeeId,
}: EditEmployeeFormProps) {
  const router = useRouter();

  const {
    data: employee,
    isLoading,
    isError,
    error,
    refetch,
  } = useEmployee(employeeId);

  const updateEmployee = useUpdateEmployee();

  const [formState, setFormState] =
    useState<UpdateEmployeeRequest | null>(null);

  const [validationError, setValidationError] = useState("");

  // Use employee data as initial form values.
  // Once the user edits a field, formState takes precedence.
  const form = employee
    ? formState ?? mapEmployeeToForm(employee)
    : null;

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) {
    if (!employee || !form) return;

    const { name, value } = event.target;

    setFormState(
      (previous: UpdateEmployeeRequest | null) => ({
        ...(previous ?? mapEmployeeToForm(employee)),
        [name]:
          name === "isActive"
            ? value === "true"
            : value,
      })
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setValidationError("");

    if (!employee || !form) return;

    if (
      !form.fullName.trim() ||
      !form.position.trim() ||
      !form.department.trim() ||
      !form.hireDate
    ) {
      setValidationError(
        "Please complete all required fields."
      );
      return;
    }

    const payload: UpdateEmployeeRequest = {
      fullName: form.fullName.trim(),
      email: form.email?.trim() || null,
      phoneNumber: form.phoneNumber?.trim() || null,
      position: form.position.trim(),
      department: form.department.trim(),
      hireDate: form.hireDate,
      isActive: form.isActive,
    };

    try {
      await updateEmployee.mutateAsync({
        id: employeeId,
        payload,
      });

      router.push("/crew/employees");
      router.refresh();
    } catch (error) {
      setValidationError(
        error instanceof Error
          ? error.message
          : "Failed to update employee."
      );
    }
  }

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

        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Try Again
          </button>

          <button
            type="button"
            onClick={() => router.push("/crew/employees")}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  if (!employee || !form) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Employee not found.
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">
          Employee Information
        </h2>

        <p className="text-sm text-muted-foreground">
          Update the employee details below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          {/* Employee Number */}
          <div className="space-y-2">
            <label
              htmlFor="employeeNumber"
              className="text-sm font-medium"
            >
              Employee Number
            </label>

            <input
              id="employeeNumber"
              value={employee.employeeNumber}
              disabled
              className="w-full rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground"
            />

            <p className="text-xs text-muted-foreground">
              Employee Number cannot be changed.
            </p>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <label
              htmlFor="fullName"
              className="text-sm font-medium"
            >
              Full Name *
            </label>

            <input
              id="fullName"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              required
              maxLength={150}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium"
            >
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email ?? ""}
              onChange={handleChange}
              maxLength={150}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label
              htmlFor="phoneNumber"
              className="text-sm font-medium"
            >
              Phone Number
            </label>

            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber ?? ""}
              onChange={handleChange}
              maxLength={30}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Position */}
          <div className="space-y-2">
            <label
              htmlFor="position"
              className="text-sm font-medium"
            >
              Position *
            </label>

            <input
              id="position"
              name="position"
              value={form.position}
              onChange={handleChange}
              required
              maxLength={100}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Department */}
          <div className="space-y-2">
            <label
              htmlFor="department"
              className="text-sm font-medium"
            >
              Department *
            </label>

            <input
              id="department"
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              maxLength={100}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Hire Date */}
          <div className="space-y-2">
            <label
              htmlFor="hireDate"
              className="text-sm font-medium"
            >
              Hire Date *
            </label>

            <input
              id="hireDate"
              name="hireDate"
              type="date"
              value={form.hireDate}
              onChange={handleChange}
              required
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Employment Status */}
          <div className="space-y-2">
            <label
              htmlFor="isActive"
              className="text-sm font-medium"
            >
              Employment Status
            </label>

            <select
              id="isActive"
              name="isActive"
              value={String(form.isActive)}
              onChange={handleChange}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {/* Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {validationError}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => router.push("/crew/employees")}
            disabled={updateEmployee.isPending}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updateEmployee.isPending}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateEmployee.isPending
              ? "Updating..."
              : "Update Employee"}
          </button>
        </div>
      </form>
    </div>
  );
}

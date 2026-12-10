"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useCreateEmployee } from "../hooks/use-crew";
import type { CreateEmployeeRequest } from "../types/employee";

const initialForm: CreateEmployeeRequest = {
  employeeNumber: "",
  fullName: "",
  email: "",
  phoneNumber: "",
  position: "",
  department: "",
  hireDate: new Date().toISOString().split("T")[0],
  isActive: true,
};

export function EmployeeForm() {
  const router = useRouter();
  const createEmployee = useCreateEmployee();

  const [form, setForm] = useState<CreateEmployeeRequest>(initialForm);
  const [validationError, setValidationError] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setValidationError("");

    if (
      !form.employeeNumber.trim() ||
      !form.fullName.trim() ||
      !form.position.trim() ||
      !form.department.trim() ||
      !form.hireDate
    ) {
      setValidationError("Please complete all required fields.");
      return;
    }

    const payload: CreateEmployeeRequest = {
      employeeNumber: form.employeeNumber.trim(),
      fullName: form.fullName.trim(),
      email: form.email?.trim() || null,
      phoneNumber: form.phoneNumber?.trim() || null,
      position: form.position.trim(),
      department: form.department.trim(),
      hireDate: form.hireDate,
      isActive: form.isActive,
    };

    try {
      await createEmployee.mutateAsync(payload);
      router.push("/crew/employees");
      router.refresh();
    } catch (error) {
      setValidationError(
        error instanceof Error
          ? error.message
          : "Failed to create employee."
      );
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Employee Information</h2>
        <p className="text-sm text-muted-foreground">
          Enter the employee details below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="employeeNumber"
              className="text-sm font-medium"
            >
              Employee Number *
            </label>
            <input
              id="employeeNumber"
              name="employeeNumber"
              value={form.employeeNumber}
              onChange={handleChange}
              required
              maxLength={50}
              placeholder="EMP001"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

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
              placeholder="Enter full name"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email ?? ""}
              onChange={handleChange}
              maxLength={150}
              placeholder="employee@example.com"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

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
              placeholder="Enter phone number"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="position" className="text-sm font-medium">
              Position *
            </label>
            <input
              id="position"
              name="position"
              value={form.position}
              onChange={handleChange}
              required
              maxLength={100}
              placeholder="e.g. Field Operator"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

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
              placeholder="e.g. Operations"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="hireDate" className="text-sm font-medium">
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

          <div className="space-y-2">
            <label htmlFor="isActive" className="text-sm font-medium">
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

        {validationError && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {validationError}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => router.push("/crew/employees")}
            disabled={createEmployee.isPending}
            className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={createEmployee.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createEmployee.isPending
              ? "Saving..."
              : "Create Employee"}
          </button>
        </div>
      </form>
    </div>
  );
}
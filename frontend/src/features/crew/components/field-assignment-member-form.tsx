"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-client";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import { useAddFieldAssignmentMember } from "../hooks/use-add-field-assignment-member";

interface FieldAssignmentMemberFormProps {
  assignmentId: string;
}

export function FieldAssignmentMemberForm({
  assignmentId,
}: FieldAssignmentMemberFormProps) {
  const [employeeId, setEmployeeId] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data: employees,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["crew", "employees", "member-options"],
    queryFn: () => fieldAssignmentApi.getEmployees(),
  });

  const mutation = useAddFieldAssignmentMember();

  const activeEmployees = (employees ?? []).filter(
    (employee) => employee.isActive
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!employeeId) {
      setErrorMessage("Please select an employee.");
      return;
    }

    try {
      await mutation.mutateAsync({
        assignmentId,
        payload: {
          employeeId,
          responsibility: responsibility.trim() || null,
        },
      });

      setEmployeeId("");
      setResponsibility("");
      setSuccessMessage("Employee successfully added to this assignment.");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to add employee.");
      }
    }
  };

  return (
    <div className="rounded-lg border bg-card p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold">Add Assignment Member</h2>
        <p className="text-sm text-muted-foreground">
          Select an active employee to assign to this field assignment.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">
          Loading employees...
        </p>
      ) : isError ? (
        <div className="space-y-3">
          <p className="text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load employees."}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md border px-3 py-2 text-sm hover:bg-muted"
          >
            Retry
          </button>
        </div>
      ) : activeEmployees.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No active employees available.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="employeeId" className="text-sm font-medium">
                Employee <span className="text-red-500">*</span>
              </label>

              <select
                id="employeeId"
                value={employeeId}
                onChange={(event) => setEmployeeId(event.target.value)}
                required
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Employee</option>

                {activeEmployees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.employeeNumber} - {employee.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="responsibility"
                className="text-sm font-medium"
              >
                Responsibility
              </label>

              <input
                id="responsibility"
                value={responsibility}
                onChange={(event) =>
                  setResponsibility(event.target.value)
                }
                maxLength={200}
                placeholder="e.g. Field Supervisor"
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={mutation.isPending || !employeeId}
              className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? "Adding Member..." : "Add Member"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

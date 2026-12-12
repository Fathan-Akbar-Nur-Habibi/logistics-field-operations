"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-client";
import { useEmployees } from "@/features/crew/hooks/use-crew";
import {
  useCrewSchedule,
  useCrewShifts,
  useUpdateCrewSchedule,
} from "@/features/crew/hooks/use-crew-schedules";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import type { UpdateCrewScheduleRequest } from "../types/crew-schedule";

interface CrewScheduleEditFormProps {
  scheduleId: string;
}

function mapScheduleToForm(
  schedule: NonNullable<ReturnType<typeof useCrewSchedule>["data"]>
): UpdateCrewScheduleRequest {
  return {
    employeeId: schedule.employeeId,
    shiftId: schedule.shiftId,
    locationId: schedule.locationId,
    workDate: schedule.workDate.slice(0, 10),
    status: schedule.status,
    notes: schedule.notes ?? "",
  };
}

export function CrewScheduleEditForm({scheduleId,}: CrewScheduleEditFormProps) {
  const router = useRouter();
  const [formState, setFormState] = useState<UpdateCrewScheduleRequest | null>(null);
  const {
    data: schedule,
    isLoading: scheduleLoading,
    isError: scheduleError,
    error: scheduleErrorData,
    refetch,
  } = useCrewSchedule(scheduleId);
  const {
    data: employees,
    isLoading: employeesLoading,
    isError: employeesError,
  } = useEmployees();

  const {
    data: shifts,
    isLoading: shiftsLoading,
    isError: shiftsError,
  } = useCrewShifts();

  const {
    data: locations,
    isLoading: locationsLoading,
    isError: locationsError,
  } = useAssetLocations();
  const updateMutation = useUpdateCrewSchedule();
  const form = schedule? formState ?? mapScheduleToForm(schedule): null;
  const isLoadingLookups = employeesLoading || shiftsLoading || locationsLoading;
  const hasLookupError = employeesError || shiftsError || locationsError;
  const activeEmployees = (employees ?? []).filter(
    (employee) =>
      employee.isActive ||
      employee.id === schedule?.employeeId
  );

  const activeShifts = (shifts ?? []).filter(
    (shift) =>
      shift.isActive ||
      shift.id === schedule?.shiftId
  );

  function handleChange(
    name: keyof UpdateCrewScheduleRequest,
    value: string
  ) {
    if (!schedule) return;

    setFormState((previous) => ({...(previous ?? mapScheduleToForm(schedule)),
      [name]: value,
    }));
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    updateMutation.reset();
    try {
      await updateMutation.mutateAsync({
        id: scheduleId,
        payload: {
          employeeId: form.employeeId,
          shiftId: form.shiftId,
          locationId: form.locationId,
          workDate: form.workDate,
          status: form.status,
          notes: form.notes?.trim() || null,
        },
      });

      router.push("/crew/schedules");
      router.refresh();
    } catch {
      // Error display updateMutation.error.
    }
  }

  if (scheduleLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading crew schedule...
      </div>
    );
  }

  if (scheduleError || !schedule || !form) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {scheduleErrorData instanceof Error
            ? scheduleErrorData.message
            : "Crew schedule not found."}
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

  const errorMessage =
    updateMutation.error instanceof ApiError
      ? updateMutation.error.message
      : updateMutation.error instanceof Error
        ? updateMutation.error.message
        : "Failed to update crew schedule.";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Employee */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-employee"
          className="text-sm font-medium"
        >
          Employee <span className="text-destructive">*</span>
        </label>

        <select
          id="edit-schedule-employee"
          value={form.employeeId}
          onChange={(event) =>
            handleChange("employeeId", event.target.value)
          }
          required
          disabled={isLoadingLookups || hasLookupError}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Select Employee</option>

          {activeEmployees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.employeeNumber} - {employee.fullName}
              {!employee.isActive ? " (Inactive)" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Shift */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-shift"
          className="text-sm font-medium"
        >
          Shift <span className="text-destructive">*</span>
        </label>

        <select
          id="edit-schedule-shift"
          value={form.shiftId}
          onChange={(event) =>
            handleChange("shiftId", event.target.value)
          }
          required
          disabled={isLoadingLookups || hasLookupError}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Select Shift</option>

          {activeShifts.map((shift) => (
            <option key={shift.id} value={shift.id}>
              {shift.code} - {shift.name} (
              {shift.startTime.slice(0, 5)} -{" "}
              {shift.endTime.slice(0, 5)})
              {!shift.isActive ? " (Inactive)" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-location"
          className="text-sm font-medium"
        >
          Location <span className="text-destructive">*</span>
        </label>

        <select
          id="edit-schedule-location"
          value={form.locationId}
          onChange={(event) =>
            handleChange("locationId", event.target.value)
          }
          required
          disabled={isLoadingLookups || hasLookupError}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Select Location</option>

          {(locations ?? []).map((location) => (
            <option key={location.id} value={location.id}>
              {location.code} - {location.name}
              {location.city ? ` (${location.city})` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Work Date */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-work-date"
          className="text-sm font-medium"
        >
          Work Date <span className="text-destructive">*</span>
        </label>

        <input
          id="edit-schedule-work-date"
          type="date"
          value={form.workDate}
          onChange={(event) =>
            handleChange("workDate", event.target.value)
          }
          required
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />
      </div>

      {/* Status */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-status"
          className="text-sm font-medium"
        >
          Status <span className="text-destructive">*</span>
        </label>

        <select
          id="edit-schedule-status"
          value={form.status}
          onChange={(event) =>
            handleChange("status", event.target.value)
          }
          required
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="SCHEDULED">Scheduled</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="edit-schedule-notes"
          className="text-sm font-medium"
        >
          Notes
        </label>

        <textarea
          id="edit-schedule-notes"
          value={form.notes ?? ""}
          onChange={(event) =>
            handleChange("notes", event.target.value)
          }
          maxLength={1000}
          rows={4}
          placeholder="Enter additional schedule notes..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />

        <p className="text-xs text-muted-foreground">
          Maximum 1000 characters.
        </p>
      </div>

      {/* Lookup states */}
      {isLoadingLookups && (
        <p className="text-sm text-muted-foreground">
          Loading employees, shifts, and locations...
        </p>
      )}

      {hasLookupError && (
        <p className="text-sm text-destructive">
          Failed to load employee, shift, or location options.
          Please refresh the page and try again.
        </p>
      )}

      {/* Mutation error */}
      {updateMutation.isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
          <p className="text-sm text-destructive">
            {errorMessage}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/crew/schedules")}
          disabled={updateMutation.isPending}
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            updateMutation.isPending ||
            isLoadingLookups ||
            hasLookupError
          }
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateMutation.isPending
            ? "Saving..."
            : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

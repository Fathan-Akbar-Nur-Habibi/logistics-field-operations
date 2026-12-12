
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { ApiError } from "@/lib/api/api-client";

import { useEmployees } from "@/features/crew/hooks/use-crew";
import {
  useCreateCrewSchedule,
  useCrewShifts,
} from "@/features/crew/hooks/use-crew-schedules";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";

interface CrewScheduleFormState {
  employeeId: string;
  shiftId: string;
  locationId: string;
  workDate: string;
  notes: string;
}

export function CrewScheduleCreateForm() {
  const router = useRouter();

  const [form, setForm] = useState<CrewScheduleFormState>({
    employeeId: "",
    shiftId: "",
    locationId: "",
    workDate: "",
    notes: "",
  });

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

  const createMutation = useCreateCrewSchedule();

  const activeEmployees = (employees ?? []).filter(
    (employee) => employee.isActive
  );

  const activeShifts = (shifts ?? []).filter(
    (shift) => shift.isActive
  );

  const isLoadingLookups =
    employeesLoading || shiftsLoading || locationsLoading;

  const hasLookupError =
    employeesError || shiftsError || locationsError;

  const isLookupEmpty =
    activeEmployees.length === 0 ||
    activeShifts.length === 0 ||
    (locations ?? []).length === 0;

  function handleChange(
    name: keyof CrewScheduleFormState,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createMutation.reset();

    try {
      await createMutation.mutateAsync({
        employeeId: form.employeeId,
        shiftId: form.shiftId,
        locationId: form.locationId,
        workDate: form.workDate,
        notes: form.notes.trim() || null,
      });

      router.push("/crew/schedules");
      router.refresh();
    } catch {
      // Error ditampilkan melalui createMutation.error.
    }
  }

  const errorMessage =
    createMutation.error instanceof ApiError
      ? createMutation.error.message
      : createMutation.error instanceof Error
        ? createMutation.error.message
        : "Failed to create crew schedule.";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Employee */}
      <div className="space-y-2">
        <label
          htmlFor="schedule-employee"
          className="text-sm font-medium"
        >
          Employee <span className="text-destructive">*</span>
        </label>

        <select
          id="schedule-employee"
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
            </option>
          ))}
        </select>

        <p className="text-xs text-muted-foreground">
          Only active employees can be scheduled.
        </p>
      </div>

      {/* Shift */}
      <div className="space-y-2">
        <label
          htmlFor="schedule-shift"
          className="text-sm font-medium"
        >
          Shift <span className="text-destructive">*</span>
        </label>

        <select
          id="schedule-shift"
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
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <label
          htmlFor="schedule-location"
          className="text-sm font-medium"
        >
          Location <span className="text-destructive">*</span>
        </label>

        <select
          id="schedule-location"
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
          htmlFor="schedule-work-date"
          className="text-sm font-medium"
        >
          Work Date <span className="text-destructive">*</span>
        </label>

        <input
          id="schedule-work-date"
          type="date"
          value={form.workDate}
          onChange={(event) =>
            handleChange("workDate", event.target.value)
          }
          required
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="schedule-notes"
          className="text-sm font-medium"
        >
          Notes
        </label>

        <textarea
          id="schedule-notes"
          value={form.notes}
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

      {!isLoadingLookups && !hasLookupError && isLookupEmpty && (
        <p className="text-sm text-destructive">
          Cannot create a schedule because employee, shift,
          or location options are unavailable. Please make sure
          the required master data exists.
        </p>
      )}

      {/* Mutation error */}
      {createMutation.isError && (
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
          disabled={createMutation.isPending}
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            createMutation.isPending ||
            isLoadingLookups ||
            hasLookupError ||
            isLookupEmpty
          }
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createMutation.isPending
            ? "Creating..."
            : "Create Schedule"}
        </button>
      </div>
    </form>
  );
}

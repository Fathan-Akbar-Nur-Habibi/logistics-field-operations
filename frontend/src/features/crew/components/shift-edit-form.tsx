"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useShift, useUpdateShift } from "../hooks/use-shifts";
import type { Shift } from "../types/shift";

interface ShiftEditFormProps {
  id: string;
}

interface ShiftEditFieldsProps {
  shift: Shift;
  onCancel: () => void;
}

function toTimeInput(value: string) {
  if (!value) return "";
  return value.slice(0, 5);
}

function ShiftEditFields({
  shift,
  onCancel,
}: ShiftEditFieldsProps) {
  const updateShift = useUpdateShift();

  const [name, setName] = useState(shift.name);
  const [startTime, setStartTime] = useState(
    toTimeInput(shift.startTime),
  );
  const [endTime, setEndTime] = useState(
    toTimeInput(shift.endTime),
  );
  const [description, setDescription] = useState(
    shift.description ?? "",
  );
  const [isActive, setIsActive] = useState(shift.isActive);
  const [validationError, setValidationError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!name.trim()) {
      setValidationError("Shift Name is required.");
      return;
    }

    if (!startTime || !endTime) {
      setValidationError("Start Time and End Time are required.");
      return;
    }

    updateShift.mutate(
      {
        id: shift.id,
        payload: {
          name: name.trim(),
          startTime,
          endTime,
          description: description.trim() || null,
          isActive,
        },
      },
      {
        onSuccess: () => {
          onCancel();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Shift Information
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update the work shift details.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="shift-code" className="text-sm font-medium">
              Shift Code
            </label>
            <input
              id="shift-code"
              type="text"
              value={shift.code}
              disabled
              className="h-10 w-full rounded-md border bg-muted px-3 text-sm text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">
              Shift Code cannot be changed.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="shift-name" className="text-sm font-medium">
              Shift Name <span className="text-destructive">*</span>
            </label>
            <input
              id="shift-name"
              type="text"
              maxLength={100}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="start-time" className="text-sm font-medium">
              Start Time <span className="text-destructive">*</span>
            </label>
            <input
              id="start-time"
              type="time"
              required
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="end-time" className="text-sm font-medium">
              End Time <span className="text-destructive">*</span>
            </label>
            <input
              id="end-time"
              type="time"
              required
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              maxLength={500}
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter shift description (optional)"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              Maximum 500 characters.
            </p>
          </div>

          <div className="flex items-center gap-3 md:col-span-2">
            <input
              id="shift-active"
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="h-4 w-4 rounded border"
            />
            <label htmlFor="shift-active" className="text-sm font-medium">
              Active
            </label>
          </div>
        </div>

        {validationError && (
          <p className="mt-4 text-sm text-destructive">
            {validationError}
          </p>
        )}

        {updateShift.isError && (
          <p className="mt-4 text-sm text-destructive">
            {updateShift.error instanceof Error
              ? updateShift.error.message
              : "Failed to update shift. Please try again."}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={updateShift.isPending}
          className="h-10 rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={updateShift.isPending}
          className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateShift.isPending ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

export function ShiftEditForm({ id }: ShiftEditFormProps) {
  const router = useRouter();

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
      </div>
    );
  }

  return (
    <ShiftEditFields
      key={shift.id}
      shift={shift}
      onCancel={() => {
        router.push("/crew/shifts");
        router.refresh();
      }}
    />
  );
}

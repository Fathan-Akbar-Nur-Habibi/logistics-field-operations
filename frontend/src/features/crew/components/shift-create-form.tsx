"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCreateShift } from "../hooks/use-shifts";

export function ShiftCreateForm() {
  const router = useRouter();
  const createShift = useCreateShift();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("15:00");
  const [description, setDescription] = useState("");

  const [validationError, setValidationError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!code.trim() || !name.trim()) {
      setValidationError("Shift Code and Shift Name are required.");
      return;
    }

    if (!startTime || !endTime) {
      setValidationError("Start Time and End Time are required.");
      return;
    }

    createShift.mutate(
      {
        code: code.trim(),
        name: name.trim(),
        startTime,
        endTime,
        description: description.trim() || null,
      },
      {
        onSuccess: () => {
          router.push("/crew/shifts");
          router.refresh();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Shift Information</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the details of the new work shift.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="shift-code" className="text-sm font-medium">
              Shift Code <span className="text-destructive">*</span>
            </label>
            <input
              id="shift-code"
              type="text"
              maxLength={30}
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="e.g. SHIFT-1"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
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
              placeholder="e.g. Morning Shift"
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
        </div>

        {validationError && (
          <p className="mt-4 text-sm text-destructive">
            {validationError}
          </p>
        )}

        {createShift.isError && (
          <p className="mt-4 text-sm text-destructive">
            {createShift.error instanceof Error
              ? createShift.error.message
              : "Failed to create shift. Please try again."}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/crew/shifts")}
          disabled={createShift.isPending}
          className="h-10 rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={createShift.isPending}
          className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createShift.isPending ? "Saving..." : "Create Shift"}
        </button>
      </div>
    </form>
  );
}

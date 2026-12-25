"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCreateFieldAssignment } from "../hooks/use-create-field-assignment";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import { ApiError } from "@/lib/api/api-client";
import type { CreateFieldAssignmentRequest } from "../types/field-assignment";

export function FieldAssignmentCreateForm() {
  const router = useRouter();
  const mutation = useCreateFieldAssignment();
  const {
    data: locations,
    isLoading: isLoadingLocations,
    isError: isLocationsError,
  } = useAssetLocations();

  const [assignmentNumber, setAssignmentNumber] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationId, setLocationId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [errorMessage, setErrorMessage] = useState("");

  const isSubmitting = mutation.isPending;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!assignmentNumber.trim() || !title.trim() || !locationId) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (!startDate || !endDate) {
      setErrorMessage("Start date and end date are required.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setErrorMessage("End date cannot be earlier than start date.");
      return;
    }

    const payload: CreateFieldAssignmentRequest = {
      assignmentNumber: assignmentNumber.trim(),
      title: title.trim(),
      description: description.trim() || null,
      locationId,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      priority,
    };

    try {
      await mutation.mutateAsync(payload);
      router.push("/crew/field-assignments");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to create field assignment.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Assignment Information</h2>
          <p className="text-sm text-muted-foreground">
            Enter the basic information for this field assignment.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="assignmentNumber" className="text-sm font-medium">
              Assignment Number <span className="text-red-500">*</span>
            </label>
            <input
              id="assignmentNumber"
              value={assignmentNumber}
              onChange={(event) => setAssignmentNumber(event.target.value)}
              maxLength={50}
              required
              placeholder="e.g. FA-2026-001"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Assignment Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
              placeholder="Enter assignment title"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={4}
              placeholder="Enter assignment description"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground">
              Maximum 2000 characters.
            </p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="locationId" className="text-sm font-medium">
              Operational Location <span className="text-red-500">*</span>
            </label>
            <select
              id="locationId"
              value={locationId}
              onChange={(event) => setLocationId(event.target.value)}
              required
              disabled={isLoadingLocations || isLocationsError || !locations?.length}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">
                {isLoadingLocations
                  ? "Loading locations..."
                  : isLocationsError
                    ? "Unable to load locations"
                    : !locations?.length
                      ? "No active locations available"
                      : "Select operational location"}
              </option>

              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>

            {isLocationsError && (
              <p className="text-xs text-red-600">
                Failed to load operational locations. Please refresh the page.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Schedule & Priority</h2>
          <p className="text-sm text-muted-foreground">
            Set the assignment schedule and priority level.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="startDate" className="text-sm font-medium">
              Start Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              id="startDate"
              type="datetime-local"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="endDate" className="text-sm font-medium">
              End Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              id="endDate"
              type="datetime-local"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              required
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="priority" className="text-sm font-medium">
              Priority <span className="text-red-500">*</span>
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              required
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/crew/field-assignments"
          className="inline-flex h-10 items-center justify-center rounded-md border px-5 text-sm font-medium transition-colors hover:bg-muted"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isSubmitting || isLoadingLocations || isLocationsError || !locations?.length}
          className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Creating..." : "Create Assignment"}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-client";
import { useAssetLocations } from "@/features/assets/hooks/use-asset-lookups";
import { useUpdateFieldAssignment } from "../hooks/use-update-field-assignment";
import type {
  FieldAssignment,
  UpdateFieldAssignmentRequest,
} from "../types/field-assignment";

interface FieldAssignmentEditFormProps {
  assignment: FieldAssignment;
}

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60_000);

  return localDate.toISOString().slice(0, 16);
}

export function FieldAssignmentEditForm({
  assignment,
}: FieldAssignmentEditFormProps) {
  const router = useRouter();
  const mutation = useUpdateFieldAssignment();

  const {
    data: locations,
    isLoading: isLoadingLocations,
    isError: isLocationsError,
  } = useAssetLocations();

  const [title, setTitle] = useState(assignment.title);
  const [description, setDescription] = useState(
    assignment.description ?? ""
  );
  const [locationId, setLocationId] = useState(assignment.locationId);
  const [startDate, setStartDate] = useState(
    toDateTimeLocal(assignment.startDate)
  );
  const [endDate, setEndDate] = useState(
    toDateTimeLocal(assignment.endDate)
  );
  const [priority, setPriority] = useState(assignment.priority);
  const [errorMessage, setErrorMessage] = useState("");

  const isSubmitting = mutation.isPending;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!title.trim() || !locationId || !startDate || !endDate) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setErrorMessage("End date cannot be earlier than start date.");
      return;
    }

    const payload: UpdateFieldAssignmentRequest = {
      title: title.trim(),
      description: description.trim() || null,
      locationId,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      priority,
    };

    try {
      await mutation.mutateAsync({
        id: assignment.id,
        payload,
      });

      router.push("/crew/field-assignments");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to update field assignment.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Assignment Information */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Assignment Information
          </h2>
          <p className="text-sm text-muted-foreground">
            Update the information for this field assignment.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Assignment Number - Read Only */}
          <div className="space-y-2">
            <label
              htmlFor="assignmentNumber"
              className="text-sm font-medium"
            >
              Assignment Number
            </label>
            <input
              id="assignmentNumber"
              value={assignment.assignmentNumber}
              readOnly
              className="h-10 w-full cursor-not-allowed rounded-md border bg-muted px-3 text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Assignment number cannot be changed.
            </p>
          </div>

          {/* Title */}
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

          {/* Description */}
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

          {/* Location */}
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="locationId" className="text-sm font-medium">
              Operational Location <span className="text-red-500">*</span>
            </label>

            <select
              id="locationId"
              value={locationId}
              onChange={(event) => setLocationId(event.target.value)}
              required
              disabled={isLoadingLocations || isLocationsError}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            >
              <option value="">Select operational location</option>

              {locations?.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}

              {locationId &&
                !locations?.some(
                  (location) => location.id === locationId
                ) && (
                  <option value={locationId}>
                    {assignment.locationCode} - {assignment.locationName}
                  </option>
                )}
            </select>

            {isLocationsError && (
              <p className="text-xs text-red-600">
                Failed to load operational locations.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Schedule & Priority */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Schedule & Priority</h2>
          <p className="text-sm text-muted-foreground">
            Update the assignment schedule and priority level.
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
          className="inline-flex h-10 items-center justify-center rounded-md border px-5 text-sm font-medium hover:bg-muted"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isSubmitting || isLoadingLocations || isLocationsError}
          className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

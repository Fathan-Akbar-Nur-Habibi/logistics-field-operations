"use client";
import { useState } from "react";
import { useCreateMaintenanceRecord } from "@/features/maintenance/hooks/use-maintenance";
import type { CreateMaintenanceRecordRequest } from "@/features/maintenance/types/maintenance";

interface MaintenanceRecordCreateFormProps {
  maintenanceWorkOrderId: string;
  workOrderNumber?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function MaintenanceRecordCreateForm({
  maintenanceWorkOrderId,
  workOrderNumber,
  onSuccess,
  onCancel,
}: MaintenanceRecordCreateFormProps) {
  const createMutation = useCreateMaintenanceRecord();

  const [performedByEmployeeId, setPerformedByEmployeeId] = useState("");
  const [maintenanceDate, setMaintenanceDate] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [partsReplaced, setPartsReplaced] = useState("");
  const [laborCost, setLaborCost] = useState("");
  const [partsCost, setPartsCost] = useState("");
  const [notes, setNotes] = useState("");

  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (!maintenanceDate) {
      setValidationError("Maintenance date is required.");
      return;
    }

    if (workDescription.trim().length < 3) {
      setValidationError("Work description must be at least 3 characters.");
      return;
    }

    if (workDescription.length > 2000) {
      setValidationError("Work description cannot exceed 2000 characters.");
      return;
    }

    if (partsReplaced.length > 1000) {
      setValidationError("Parts replaced cannot exceed 1000 characters.");
      return;
    }

    if (notes.length > 1000) {
      setValidationError("Notes cannot exceed 1000 characters.");
      return;
    }

    const parsedLaborCost =
      laborCost.trim() === "" ? null : Number(laborCost);

    const parsedPartsCost =
      partsCost.trim() === "" ? null : Number(partsCost);

    if (
      (parsedLaborCost !== null &&
        (!Number.isFinite(parsedLaborCost) || parsedLaborCost < 0)) ||
      (parsedPartsCost !== null &&
        (!Number.isFinite(parsedPartsCost) || parsedPartsCost < 0))
    ) {
      setValidationError("Costs must be valid numbers greater than or equal to 0.");
      return;
    }

    const request: CreateMaintenanceRecordRequest = {
      maintenanceWorkOrderId,
      performedByEmployeeId: performedByEmployeeId.trim() || null,
      maintenanceDate: new Date(maintenanceDate).toISOString(),
      workDescription: workDescription.trim(),
      partsReplaced: partsReplaced.trim() || null,
      laborCost: parsedLaborCost,
      partsCost: parsedPartsCost,
      notes: notes.trim() || null,
    };

    try {
      await createMutation.mutateAsync(request);
      onSuccess();
    } catch {
      // Error is displayed below using the mutation state.
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-lg border p-5"
    >
      <div>
        <h2 className="text-lg font-semibold">
          Create Maintenance Record
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Record the maintenance activity performed for this work order.
        </p>
      </div>

      {/* Work Order */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Maintenance Work Order
        </label>

        <input
          type="text"
          value={workOrderNumber ?? maintenanceWorkOrderId}
          disabled
          className="h-10 w-full rounded-md border bg-muted px-3 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          The record will automatically be linked to this work order.
        </p>
      </div>

      {/* Performed By */}
      <div className="space-y-2">
        <label
          htmlFor="performed-by"
          className="text-sm font-medium"
        >
          Performed By Employee ID
        </label>

        <input
          id="performed-by"
          type="text"
          value={performedByEmployeeId}
          onChange={(event) =>
            setPerformedByEmployeeId(event.target.value)
          }
          placeholder="Enter employee ID (optional)"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />
      </div>

      {/* Maintenance Date */}
      <div className="space-y-2">
        <label
          htmlFor="maintenance-date"
          className="text-sm font-medium"
        >
          Maintenance Date *
        </label>

        <input
          id="maintenance-date"
          type="datetime-local"
          required
          value={maintenanceDate}
          onChange={(event) => setMaintenanceDate(event.target.value)}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />
      </div>

      {/* Work Description */}
      <div className="space-y-2">
        <label
          htmlFor="work-description"
          className="text-sm font-medium"
        >
          Work Description *
        </label>

        <textarea
          id="work-description"
          required
          minLength={3}
          maxLength={2000}
          rows={4}
          value={workDescription}
          onChange={(event) => setWorkDescription(event.target.value)}
          placeholder="Describe the maintenance work performed..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          {workDescription.length}/2000 characters
        </p>
      </div>

      {/* Parts Replaced */}
      <div className="space-y-2">
        <label
          htmlFor="parts-replaced"
          className="text-sm font-medium"
        >
          Parts Replaced
        </label>

        <textarea
          id="parts-replaced"
          maxLength={1000}
          rows={3}
          value={partsReplaced}
          onChange={(event) => setPartsReplaced(event.target.value)}
          placeholder="List replaced parts (optional)..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          {partsReplaced.length}/1000 characters
        </p>
      </div>

      {/* Costs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="labor-cost"
            className="text-sm font-medium"
          >
            Labor Cost
          </label>

          <input
            id="labor-cost"
            type="number"
            min="0"
            step="0.01"
            value={laborCost}
            onChange={(event) => setLaborCost(event.target.value)}
            placeholder="0"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="parts-cost"
            className="text-sm font-medium"
          >
            Parts Cost
          </label>

          <input
            id="parts-cost"
            type="number"
            min="0"
            step="0.01"
            value={partsCost}
            onChange={(event) => setPartsCost(event.target.value)}
            placeholder="0"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="record-notes"
          className="text-sm font-medium"
        >
          Notes
        </label>

        <textarea
          id="record-notes"
          maxLength={1000}
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Additional notes (optional)..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          {notes.length}/1000 characters
        </p>
      </div>

      {/* Validation Error */}
      {(validationError || createMutation.isError) && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
          <p className="text-sm text-destructive">
            {validationError ||
              (createMutation.error instanceof Error
                ? createMutation.error.message
                : "Failed to create maintenance record.")}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={createMutation.isPending}
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createMutation.isPending
            ? "Saving..."
            : "Create Maintenance Record"}
        </button>
      </div>
    </form>
  );
}

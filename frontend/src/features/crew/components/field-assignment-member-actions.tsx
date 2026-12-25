"use client";
import { useState } from "react";
import { ApiError } from "@/lib/api/api-client";
import { useCheckInFieldAssignmentMember } from "../hooks/use-check-in-field-assignment-member";
import { useCheckOutFieldAssignmentMember } from "../hooks/use-check-out-field-assignment-member";

interface FieldAssignmentMemberActionsProps {
  assignmentId: string;
  memberId: string;
  checkInTime: string | null;
  checkOutTime: string | null;
}

export function FieldAssignmentMemberActions({
  assignmentId,
  memberId,
  checkInTime,
  checkOutTime,
}: FieldAssignmentMemberActionsProps) {
  const checkInMutation = useCheckInFieldAssignmentMember();
  const checkOutMutation = useCheckOutFieldAssignmentMember();

  const [errorMessage, setErrorMessage] = useState("");

  const handleCheckIn = async () => {
    setErrorMessage("");

    try {
      await checkInMutation.mutateAsync({
        assignmentId,
        memberId,
      });
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Failed to check in employee."
      );
    }
  };

  const handleCheckOut = async () => {
    setErrorMessage("");

    try {
      await checkOutMutation.mutateAsync({
        assignmentId,
        memberId,
      });
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Failed to check out employee."
      );
    }
  };

  const isPending =
    checkInMutation.isPending || checkOutMutation.isPending;

  return (
    <div className="min-w-32.5 space-y-2">
      {!checkInTime ? (
        <button
          type="button"
          onClick={handleCheckIn}
          disabled={isPending || Boolean(checkOutTime)}
          className="rounded-md border border-green-300 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {checkInMutation.isPending ? "Checking in..." : "Check In"}
        </button>
      ) : !checkOutTime ? (
        <button
          type="button"
          onClick={handleCheckOut}
          disabled={isPending}
          className="rounded-md border border-blue-300 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {checkOutMutation.isPending ? "Checking out..." : "Check Out"}
        </button>
      ) : (
        <span className="text-xs font-medium text-muted-foreground">
          Shift Completed
        </span>
      )}

      {errorMessage && (
        <p className="max-w-45 text-xs text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

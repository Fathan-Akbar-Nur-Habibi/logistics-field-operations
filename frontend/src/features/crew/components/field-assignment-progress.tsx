type AssignmentMember = {
  status: string;
};

type FieldAssignmentProgressProps = {
  members: AssignmentMember[];
};

export function FieldAssignmentProgress({
  members,
}: FieldAssignmentProgressProps) {
  const activeMembers = members.filter(
    (member) => member.status.toUpperCase() !== "CANCELLED"
  );

  const totalMembers = activeMembers.length;

  const assignedCount = activeMembers.filter(
    (member) => member.status.toUpperCase() === "ASSIGNED"
  ).length;

  const checkedInCount = activeMembers.filter(
    (member) => member.status.toUpperCase() === "CHECKED_IN"
  ).length;

  const checkedOutCount = activeMembers.filter(
    (member) => member.status.toUpperCase() === "CHECKED_OUT"
  ).length;

  const progress =
    totalMembers === 0
      ? 0
      : Math.round((checkedOutCount / totalMembers) * 100);

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Assignment Progress
          </h2>
          <p className="text-sm text-muted-foreground">
            Progress based on assigned members attendance.
          </p>
        </div>

        <span className="text-2xl font-bold tabular-nums">
          {progress}%
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Assignment completion progress"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            progress === 100
              ? "bg-green-500"
              : progress > 0
                ? "bg-blue-500"
                : "bg-gray-400"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Member Summary */}
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">
            Total Members
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {totalMembers}
          </p>
        </div>

        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">
            Assigned
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {assignedCount}
          </p>
        </div>

        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">
            Checked In
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {checkedInCount}
          </p>
        </div>

        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">
            Checked Out
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {checkedOutCount}
          </p>
        </div>
      </div>

      {totalMembers === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">
          No active members assigned. Progress will be calculated
          once members are added.
        </p>
      )}
    </div>
  );
}

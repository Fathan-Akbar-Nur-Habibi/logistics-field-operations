type AssignmentMember = {
  id: string;
  employeeName: string;
  employeeNumber: string;
  status: string;
  checkInTime: string | null;
  checkOutTime: string | null;
};

type FieldAssignmentMemberSummaryProps = {
  members: AssignmentMember[];
};

export function FieldAssignmentMemberSummary({
  members,
}: FieldAssignmentMemberSummaryProps) {
  const activeMembers = members.filter(
    (member) => member.status.toUpperCase() !== "CANCELLED"
  );

  const total = activeMembers.length;

  const assigned = activeMembers.filter(
    (member) => member.status.toUpperCase() === "ASSIGNED"
  );

  const checkedIn = activeMembers.filter(
    (member) => member.status.toUpperCase() === "CHECKED_IN"
  );

  const checkedOut = activeMembers.filter(
    (member) => member.status.toUpperCase() === "CHECKED_OUT"
  );

  const attended = checkedIn.length + checkedOut.length;

  const attendanceRate =
    total === 0 ? 0 : Math.round((attended / total) * 100);

  const cancelled = members.filter(
    (member) => member.status.toUpperCase() === "CANCELLED"
  ).length;

  const statusItems = [
    {
      label: "Assigned",
      count: assigned.length,
      color: "bg-yellow-500",
      textColor: "text-yellow-700",
    },
    {
      label: "Checked In",
      count: checkedIn.length,
      color: "bg-green-500",
      textColor: "text-green-700",
    },
    {
      label: "Checked Out",
      count: checkedOut.length,
      color: "bg-blue-500",
      textColor: "text-blue-700",
    },
  ];

  const pendingMembers = activeMembers.filter(
    (member) => member.status.toUpperCase() === "ASSIGNED"
  );

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Member Summary & Attendance
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of member assignment and attendance status.
          </p>
        </div>

        <div className="rounded-lg bg-muted/50 px-4 py-2">
          <p className="text-xs text-muted-foreground">
            Attendance Rate
          </p>
          <p className="text-xl font-bold tabular-nums">
            {attendanceRate}%
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Total Active
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {total}
          </p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Assigned
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {assigned.length}
          </p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Checked In
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {checkedIn.length}
          </p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Checked Out
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {checkedOut.length}
          </p>
        </div>
      </div>

      {/* Attendance Distribution */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Attendance Distribution
          </h3>
          <span className="text-xs text-muted-foreground">
            {attended} of {total} members attended
          </span>
        </div>

        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          {total > 0 &&
            statusItems.map((item) => (
              <div
                key={item.label}
                className={`${item.color} transition-all duration-300`}
                style={{
                  width: `${(item.count / total) * 100}%`,
                }}
                title={`${item.label}: ${item.count}`}
              />
            ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {statusItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${item.color}`}
              />
              <span className="text-muted-foreground">
                {item.label}
              </span>
              <span className="font-semibold tabular-nums">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Check-in */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            Pending Check-in
          </h3>
          <span className="text-xs text-muted-foreground">
            {pendingMembers.length} member(s)
          </span>
        </div>

        {pendingMembers.length === 0 ? (
          <div className="rounded-md bg-muted/40 p-4 text-sm text-muted-foreground">
            All active members have checked in or checked out.
          </div>
        ) : (
          <div className="divide-y rounded-md border">
            {pendingMembers.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium">
                    {member.employeeName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {member.employeeNumber}
                  </p>
                </div>

                <span className="inline-flex w-fit rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-700">
                  Awaiting Check-in
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {cancelled > 0 && (
        <p className="text-xs text-muted-foreground">
          {cancelled} cancelled member(s) excluded from attendance calculation.
        </p>
      )}

      {total === 0 && (
        <p className="text-sm text-muted-foreground">
          No active members available for attendance calculation.
        </p>
      )}
    </div>
  );
}

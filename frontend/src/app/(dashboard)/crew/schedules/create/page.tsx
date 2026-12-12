import Link from "next/link";
import { CrewScheduleCreateForm } from "@/features/crew/components/crew-schedule-create-form";

export default function CreateCrewSchedulePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Create Crew Schedule
          </h1>

          <p className="text-muted-foreground">
            Assign an employee to a shift and operational location.
          </p>
        </div>

        <Link
          href="/crew/schedules"
          className="inline-flex w-fit items-center rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          Back to Schedules
        </Link>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <CrewScheduleCreateForm />
      </div>
    </div>
  );
}

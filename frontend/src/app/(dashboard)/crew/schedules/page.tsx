import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CrewScheduleTable } from "@/features/crew/components/crew-schedule-table";

export default function CrewSchedulesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Crew Scheduling
          </h1>

          <p className="text-muted-foreground">
            Manage employee work schedules, shifts, and operational locations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/crew"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Crew & Field Operations
          </Link>

          <Link
            href="/crew/schedules/create"
            className="inline-flex h-10 items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            + Create Schedule
          </Link>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold">
            Crew Schedule Management
          </h2>

          <p className="text-sm text-muted-foreground">
            View and manage employee schedules based on work dates,
            assigned shifts, and operational locations.
          </p>
        </div>

        <CrewScheduleTable />
      </div>
    </div>
  );
}

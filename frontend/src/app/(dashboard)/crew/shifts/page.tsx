import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShiftTable } from "@/features/crew/components/shift-table";

export default function ShiftsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Shift Management
          </h1>

          <p className="text-sm text-muted-foreground">
            Manage work shifts, working hours, and shift availability
            for crew operations.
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
            href="/crew/shifts/new"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            + Create Shift
          </Link>
        </div>
      </div>

      <ShiftTable />
    </div>
  );
}

import Link from "next/link";
import { ShiftTable } from "@/features/crew/components/shift-table";

export default function ShiftsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Shift Management
        </h1>

        <p className="text-sm text-muted-foreground">
          Manage work shifts, working hours, and shift availability
          for crew operations.
        </p>
      </div>
      <Link href="/crew/shifts/new" 
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              + Create Shift
      </Link>
      <ShiftTable />
    </div>
  );
}

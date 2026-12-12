import Link from "next/link";
import { ShiftCreateForm } from "@/features/crew/components/shift-create-form";

export default function CreateShiftPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href="/crew/shifts"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Shift Management
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Create Shift
          </h1>
          <p className="text-sm text-muted-foreground">
            Add a new work shift for crew operations.
          </p>
        </div>
      </div>

      <ShiftCreateForm />
    </div>
  );
}
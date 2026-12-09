import { MaintenanceRecordTable } from "@/features/maintenance/components/maintenance-record-table";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default function MaintenanceRecordsPage() {
  return (
    <div className="space-y-6">
    <Link
        href="/maintenance"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
      <ArrowLeft className="h-4 w-4" />
        Back to Maintenance
      </Link>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Maintenance Records
        </h1>

        <p className="text-muted-foreground">
          View and manage maintenance activity records.
        </p>
      </div>

      <MaintenanceRecordTable />
    </div>
  );
}

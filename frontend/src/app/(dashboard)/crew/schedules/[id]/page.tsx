import Link from "next/link";
import { CrewScheduleDetail } from "@/features/crew/components/crew-schedule-detail";

interface CrewScheduleDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CrewScheduleDetailPage({params,
}: CrewScheduleDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Crew Schedule Detail
          </h1>

          <p className="text-sm text-muted-foreground">
            View detailed information about this crew schedule.
          </p>
        </div>

        <Link
          href="/crew/schedules"
          className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          Back to Schedules
        </Link>
      </div>

      {/* Schedule Detail */}
      <CrewScheduleDetail id={id} />
    </div>
  );
}
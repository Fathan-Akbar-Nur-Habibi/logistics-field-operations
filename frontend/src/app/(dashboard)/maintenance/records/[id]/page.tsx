import { MaintenanceRecordDetail } from "@/features/maintenance/components/maintenance-record-detail";

interface MaintenanceRecordPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MaintenanceRecordPage({
  params,
}: MaintenanceRecordPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Maintenance Record Details
        </h1>

        <p className="text-muted-foreground">
          View complete maintenance activity information.
        </p>
      </div>

      <MaintenanceRecordDetail id={id} />
    </div>
  );
}

import { MaintenanceWorkOrderDetail } from "@/features/maintenance/components/maintenance-work-order-detail";

interface MaintenanceWorkOrderDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MaintenanceWorkOrderDetailPage({params,
}: MaintenanceWorkOrderDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Work Order Details
        </h1>

        <p className="text-muted-foreground">
          View maintenance work order information and details.
        </p>
      </div>

      <MaintenanceWorkOrderDetail id={id} />
    </div>
  );
}

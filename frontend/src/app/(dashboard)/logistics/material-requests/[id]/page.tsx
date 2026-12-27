import { MaterialRequestDetail } from "@/features/logistics/components/material-request-detail";
interface MaterialRequestDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MaterialRequestDetailPage({
  params,
}: MaterialRequestDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Material Request Detail
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View material request information and requested items.
        </p>
      </div>

      <MaterialRequestDetail id={id} />
    </div>
  );
}

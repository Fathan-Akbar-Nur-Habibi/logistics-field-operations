import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShipmentDetail } from "@/features/logistics/components/shipment-detail";
interface ShipmentDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ShipmentDetailPage({
  params,
}: ShipmentDetailPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/logistics/shipments"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shipments
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Shipment Details
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View shipment information, delivery details, items, and tracking history.
        </p>
      </div>

      <ShipmentDetail id={id} />
    </div>
  );
}

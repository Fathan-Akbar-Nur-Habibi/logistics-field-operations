import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShipmentEditForm } from "@/features/logistics/components/shipment-edit-form";

interface ShipmentEditPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ShipmentEditPage({
  params,
}: ShipmentEditPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/logistics/shipments/${id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shipment Details
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Edit Shipment
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update shipment delivery and location information.
        </p>
      </div>

      <ShipmentEditForm id={id} />
    </div>
  );
}

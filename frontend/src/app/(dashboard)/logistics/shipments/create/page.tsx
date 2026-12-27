import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShipmentCreateForm } from "@/features/logistics/components/shipment-create-form";

export default function CreateShipmentPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <Link
          href="/logistics/shipments"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shipments
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Create Shipment
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a new shipment and configure its delivery information.
        </p>
      </div>
      <ShipmentCreateForm />
    </div>
  );
}

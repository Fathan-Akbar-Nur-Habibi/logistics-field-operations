import { ShipmentTrackingTable } from "@/features/logistics/components/shipment-tracking-table";

export default function ShipmentTrackingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Shipment Tracking
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor shipment status, delivery progress, and tracking information.
        </p>
      </div>

      <ShipmentTrackingTable />
    </div>
  );
}

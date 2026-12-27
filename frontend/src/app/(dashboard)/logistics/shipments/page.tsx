import { ShipmentTable } from "@/features/logistics/components/shipment-table";
export default function ShipmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Shipment Management
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage shipments, monitor delivery progress, and track
          logistics activities.
        </p>
      </div>

      <ShipmentTable />
    </div>
  );
}

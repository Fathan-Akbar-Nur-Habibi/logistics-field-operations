import { AssetMovementTable } from "@/features/assets/components/asset-movement-table";
import { PermissionGate } from "@/features/auth/components/permission-gate";

export default function AssetMovementsPage() {
  return (
    <PermissionGate permission="ASSET.VIEW">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Asset Movement History
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and monitor the history of asset location transfers.
          </p>
        </div>

        <AssetMovementTable />
      </div>
    </PermissionGate>
  );
}

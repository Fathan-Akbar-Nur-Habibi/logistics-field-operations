import { AssetTable } from "@/features/assets/components/asset-table";
import { PermissionGate } from "@/features/auth/components/permission-gate";

export default function AssetsPage() {
  return (
    <PermissionGate permission="ASSET.VIEW">
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Asset Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage and monitor your company assets.
            </p>
          </div>
        </div>

        <AssetTable />
      </div>
    </PermissionGate>
  );
}

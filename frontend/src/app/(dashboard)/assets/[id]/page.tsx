import { AssetDetail } from "@/features/assets/components/asset-detail";
import { PermissionGate } from "@/features/auth/components/permission-gate";

interface AssetDetailPageProps {params: Promise<{id: string;}>;}

export default async function AssetDetailPage({params,}: AssetDetailPageProps) {
  const { id } = await params;

  return (
    <PermissionGate permission="ASSET.VIEW">
      <AssetDetail assetId={id} />
    </PermissionGate>
  );
}

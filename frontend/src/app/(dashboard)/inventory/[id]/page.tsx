"use client";
import { use } from "react";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { InventoryDetail } from "@/features/inventory/components/inventory-detail";

interface InventoryDetailPageProps {params: Promise<{id: string;}>;}

export default function InventoryDetailPage({params,}: InventoryDetailPageProps) 
{
  const { id } = use(params);

  return (
    <PermissionGate
      permission="INVENTORY.VIEW"
      fallback={
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Access Denied
          </h2>
          <p className="mt-2 text-sm text-red-600">
            You do not have permission to access Inventory.
          </p>
        </div>
      }
    >
      <InventoryDetail id={id} />
    </PermissionGate>
  );
}

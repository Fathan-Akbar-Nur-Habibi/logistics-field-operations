import Link from "next/link";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { InventoryTable } from "@/features/inventory/components/inventory-table";

export default function InventoryPage() {
  return (
    <PermissionGate
      permission="INVENTORY.VIEW"
      fallback={
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Access Denied
          </h2>
          <p className="mt-2 text-sm text-red-600">
            You do not have permission to access the Inventory page.
          </p>
        </div>
      }
    >
      <div className="space-y-6">  
        {/* Page Header */}
<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
  <div>
    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
      Logistics & Field Operations
    </p>

    <h1 className="mt-2 text-2xl font-bold text-gray-900">
      Inventory Management
    </h1>

    <p className="mt-2 text-sm text-gray-500">
      Manage inventory items, stock levels, and inventory movements.
    </p>
  </div>

  <div className="flex flex-wrap gap-3">
    <Link
      href="/inventory/stocks"
      className="inline-flex w-fit items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
    >
      View Inventory Stocks
    </Link>

    <Link
      href="/inventory/transactions"
      className="inline-flex w-fit items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
    >
      Transaction History
    </Link>
  </div>
</div>


        {/* Inventory Data */}
        <InventoryTable />
      </div>
    </PermissionGate>
  );
}

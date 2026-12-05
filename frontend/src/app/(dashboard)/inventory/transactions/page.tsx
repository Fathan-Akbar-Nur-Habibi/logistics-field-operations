
import Link from "next/link";

import { PermissionGate } from "@/features/auth/components/permission-gate";
import { InventoryTransactionTable } from "@/features/inventory/components/inventory-transaction-table";

export default function InventoryTransactionsPage() {
  return (
    <PermissionGate
      permission="INVENTORY.VIEW"
      fallback={
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Access Denied
          </h2>

          <p className="mt-2 text-sm text-red-600">
            You do not have permission to access Inventory Transactions.
          </p>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <Link
            href="/inventory"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Back to Inventory
          </Link>

          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Logistics & Field Operations
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900">
              Inventory Transaction History
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor all inventory stock-in and stock-out transactions.
            </p>
          </div>
        </div>

        <InventoryTransactionTable />
      </div>
    </PermissionGate>
  );
}

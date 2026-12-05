import Link from "next/link";
import {InventoryStockTable} from "@/features/inventory/components/inventory-stock-table";
import {PermissionGate} from "@/features/auth/components/permission-gate";

export default function InventoryStocksPage() { 
return ( 
 <PermissionGate permission="INVENTORY.VIEW">
      <div className="space-y-6">
        <div>
          <Link
            href="/inventory"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Back to Inventory
          </Link>
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Inventory Stocks
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Monitor inventory quantities across storage locations.
            </p>
          </div>
        </div>
        <InventoryStockTable />
      </div>
    </PermissionGate>
  );
}
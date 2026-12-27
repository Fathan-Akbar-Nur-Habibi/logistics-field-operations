import { MaterialRequestTable } from "@/features/logistics/components/material-request-table";

export default function MaterialRequestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Material Request Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor material requests across operational locations.
          </p>
        </div>

        <a
          href="/logistics/material-requests/create"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Create Material Request
        </a>
      </div>

      <MaterialRequestTable />
    </div>
  );
}

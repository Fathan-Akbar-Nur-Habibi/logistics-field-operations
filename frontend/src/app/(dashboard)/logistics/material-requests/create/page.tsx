import { MaterialRequestCreateForm } from "@/features/logistics/components/material-request-create-form";

export default function CreateMaterialRequestPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Create Material Request
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Submit a new material request for operational requirements.
        </p>
      </div>

      <MaterialRequestCreateForm />
    </div>
  );
}

import { MaterialRequestEditForm } from "@/features/logistics/components/material-request-edit-form";

interface EditMaterialRequestPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditMaterialRequestPage({
  params,
}: EditMaterialRequestPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Edit Material Request
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update material request information and requested items.
        </p>
      </div>

      <MaterialRequestEditForm id={id} />
    </div>
  );
}

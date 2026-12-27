import { MaterialRequestApprovalForm } from "@/features/logistics/components/material-request-approval-form";

interface MaterialRequestApprovalPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MaterialRequestApprovalPage({
  params,
}: MaterialRequestApprovalPageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Approve Material Request
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review requested items and determine approved quantities.
        </p>
      </div>

      <MaterialRequestApprovalForm id={id} />
    </div>
  );
}

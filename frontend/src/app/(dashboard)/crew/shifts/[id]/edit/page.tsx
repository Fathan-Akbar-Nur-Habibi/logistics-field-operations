import Link from "next/link";
import { notFound } from "next/navigation";
import { ShiftEditForm } from "@/features/crew/components/shift-edit-form";

interface EditShiftPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditShiftPage({
  params,
}: EditShiftPageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href="/crew/shifts"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Shift Management
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Edit Shift
          </h1>
          <p className="text-sm text-muted-foreground">
            Update shift information and availability.
          </p>
        </div>
      </div>

      <ShiftEditForm id={id} />
    </div>
  );
}
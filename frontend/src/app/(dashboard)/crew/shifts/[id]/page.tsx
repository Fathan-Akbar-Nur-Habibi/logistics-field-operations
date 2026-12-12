import Link from "next/link";
import { ShiftDetail } from "@/features/crew/components/shift-detail";

interface ShiftDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ShiftDetailPage({
  params,
}: ShiftDetailPageProps) {
  const { id } = await params;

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
            Shift Detail
          </h1>
          <p className="text-sm text-muted-foreground">
            View complete work shift information.
          </p>
        </div>
      </div>

      <ShiftDetail id={id} />
    </div>
  );
}

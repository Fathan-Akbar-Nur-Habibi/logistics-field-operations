import { HealthStatus } from "@/features/dashboard/components/health-status";
export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="text-sm font-medium text-primary">
          LOGISTICS & FIELD OPERATIONS
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Application Overview
        </h1>

        <p className="mt-2 text-muted-foreground">
          Welcome to Logistics Management System.
        </p>
      </header>

      <section>
        <HealthStatus />
      </section>
    </div>
  );
}

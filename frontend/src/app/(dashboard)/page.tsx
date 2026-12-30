import { OperationalSummary } from "@/features/dashboard/components/operational-summary";
import { OperationalActivityChart } from "@/features/dashboard/components/operational-activity-chart";
import { MaintenanceCostAnalysis } from "@/features/dashboard/components/maintenance-cost-analysis";
import { InventoryStockHealth } from "@/features/dashboard/components/inventory-stock-health";
import { AssetUtilizationAnalysis } from "@/features/dashboard/components/asset-utilization-analysis";
import { AssetInventoryOverview } from "@/features/dashboard/components/asset-inventory-overview";
import { MaintenanceOverview } from "@/features/dashboard/components/maintenance-overview";
import { CrewOverview } from "@/features/dashboard/components/crew-overview";
import { LogisticsOverview } from "@/features/dashboard/components/logistics-overview";

import { DashboardSection } from "@/features/dashboard/components/dashboard-section";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 pb-10">
      <header className="space-y-2">
        <p className="text-sm font-semibold tracking-wider text-primary">
          LOGISTICS & FIELD OPERATIONS
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Application Overview
        </h1>

        <p className="text-sm text-gray-500">
          Monitor operational performance, assets, inventory,
          maintenance, crew, and logistics activities.
        </p>
      </header>

      {/* Main KPI */}
      <DashboardSection
        title="Operational Summary"
        description="Key indicators across all operational modules."
      >
        <OperationalSummary />
      </DashboardSection>

      {/* Analytics */}
      <DashboardSection
        title="Operational Analytics"
        description="Historical activity, maintenance expenses, and operational health."
      >
        <div className="space-y-8">
          <OperationalActivityChart />
          <MaintenanceCostAnalysis />
          <InventoryStockHealth />
          <AssetUtilizationAnalysis />
        </div>
      </DashboardSection>

      {/* Module Overview */}
      <DashboardSection
        title="Module Overview"
        description="Detailed operational statistics by business module."
      >
        <div className="space-y-8">
          <AssetInventoryOverview />
          <MaintenanceOverview />
          <CrewOverview />
          <LogisticsOverview />
        </div>
      </DashboardSection>
    </div>
  );
}

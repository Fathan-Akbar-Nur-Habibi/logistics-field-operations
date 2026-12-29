import Link from "next/link";
import {
  Package,
  Truck,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { LogisticsDashboard } from "@/features/logistics/components/logistics-dashboard";

const logisticsMenus = [
  {
    title: "Shipment Management",
    description:
      "Create, manage, and monitor material shipments between operational locations.",
    href: "/logistics/shipments",
    icon: Truck,
  },
  {
    title: "Material Request",
    description:
      "Manage material requests submitted by operational teams and field locations.",
    href: "/logistics/material-requests",
    icon: Package,
  },
  {
    title: "Shipment Tracking",
    description:
      "Monitor shipment progress, delivery status, and tracking history.",
    href: "/logistics/tracking",
    icon: MapPin,
  },
];

export default function LogisticsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Logistics & Tracking
        </h1>

        <p className="text-muted-foreground">
          Manage material requests, shipments, and delivery tracking
          for field operations.
        </p>
      </div>

      {/* Logistics Dashboard */}
      <LogisticsDashboard />

      {/* Logistics Navigation */}
      <section className="space-y-3">
        <h2 className="font-semibold text-gray-900">
          Logistics Management
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {logisticsMenus.map((menu) => {
            const Icon = menu.icon;

            return (
              <Link
                key={menu.title}
                href={menu.href}
                className="group rounded-lg border p-5 transition-colors hover:bg-muted/50"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-lg bg-muted p-3">
                    <Icon className="h-6 w-6" />
                  </div>

                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>

                <div className="mt-5 space-y-2">
                  <h3 className="font-semibold">
                    {menu.title}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {menu.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
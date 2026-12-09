import Link from "next/link";
import {
  ClipboardList,
  CalendarDays,
  Wrench,
  ArrowRight,
} from "lucide-react";

const maintenanceMenus = [
  {
    title: "Maintenance Plans",
    description:
      "Manage preventive maintenance plans and schedules for assets.",
    href: "/maintenance/plans",
    icon: CalendarDays,
  },
  {
    title: "Maintenance Work Orders",
    description:
      "Create, assign, monitor, and manage maintenance work orders.",
    href: "/maintenance/work-orders",
    icon: Wrench,
  },
  {
    title: "Maintenance Records",
    description:
      "View and manage maintenance activities and their costs.",
    href: "/maintenance/records",
    icon: ClipboardList,
  },
];

export default function MaintenancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Maintenance Management
        </h1>

        <p className="text-muted-foreground">
          Manage preventive and corrective maintenance activities,
          work orders, and maintenance history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {maintenanceMenus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Link
              key={menu.href}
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
                <h2 className="font-semibold">{menu.title}</h2>

                <p className="text-sm text-muted-foreground">
                  {menu.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

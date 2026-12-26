import Link from "next/link";
import {
  Users,
  CalendarDays,
  Clock,
  MapPin,
  ArrowRight,
} from "lucide-react";

const crewMenus = [
  {
    title: "Employee Management",
    description:
      "Manage employee information, profiles, and workforce data.",
    href: "/crew/employees",
    icon: Users,
  },
  {
    title: "Crew Scheduling",
    description:
      "Plan, organize, and manage crew schedules for field operations.",
    href: "/crew/schedules",
    icon: CalendarDays,
  },
  {
    title: "Shift Management",
    description:
      "Manage operational shifts, working hours, and shift assignments.",
    href: "/crew/shifts",
    icon: Clock,
  },
  {
    title: "Field Assignments",
    description:
      "Manage field assignments, crew members, locations, and attendance.",
    href: "/crew/field-assignments",
    icon: MapPin,
  },
];

export default function CrewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Crew & Field Operations
        </h1>

        <p className="text-muted-foreground">
          Manage employees, crew schedules, shifts, and field assignments
          for operational activities.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {crewMenus.map((menu) => {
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

"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";

interface NavigationItem {
  label: string;
  href: string;
  permission?: string;
}

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/",
    permission: "DASHBOARD.VIEW",
  },
  {
    label: "Inventory",
    href: "/inventory",
    permission: "INVENTORY.VIEW",
  },
  {
    label: "Asset",
    href: "/assets",
    permission: "ASSET.VIEW",
  },
  {
    label: "Maintenance",
    href: "/maintenance",
    permission: "MAINTENANCE.VIEW",
  },
  {
    label: "Crew & Field Operations",
    href: "/crew",
    permission: "CREW.VIEW",
  },
  {
    label: "Logistics & Tracking",
    href: "/logistics",
    permission: "LOGISTICS.VIEW",
  },
  {
    label: "User Management",
    href: "/users",
    permission: "USER_ACCESS.VIEW",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout, hasPermission } = useAuth();

  const visibleNavigation = navigationItems.filter((item) => {
    if (!item.permission) {
      return true;
    }

    return hasPermission(item.permission);
  });

  function handleLogout() {
    logout();
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col border-b border-border bg-card md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="border-b border-border px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Logistics System
        </p>

        <h1 className="mt-2 text-lg font-bold">
          Field Operations
        </h1>
      </div>

      <nav className="flex-1 space-y-1 overflow-x-auto p-3 md:overflow-x-visible">
        {visibleNavigation.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <p className="truncate text-sm font-semibold">
          {user?.fullName}
        </p>

        <p className="truncate text-xs text-muted-foreground">
          {user?.username}
        </p>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 w-full rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

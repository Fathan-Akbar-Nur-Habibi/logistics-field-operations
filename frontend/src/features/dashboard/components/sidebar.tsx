"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
interface NavigationChild {
  label: string;
  href: string;
  permission?: string;
}
interface NavigationItem {
  label: string;
  href: string;
  permission?: string;
  children?: NavigationChild[];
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
    label: "Asset Management",
    href: "/assets",
    permission: "ASSET.VIEW",
    children: [
      {
        label: "Asset List",
        href: "/assets",
        permission: "ASSET.VIEW",
      },
      {
        label: "Asset Movement History",
        href: "/assets/movements",
        permission: "ASSET.VIEW",
      },
    ],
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

  const visibleNavigation = navigationItems
    .filter((item) => {
      if (!item.permission) return true;

      return hasPermission(item.permission);
    })
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) => {
        if (!child.permission) return true;

        return hasPermission(child.permission);
      }),
    }));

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
          const hasChildren = Boolean(item.children?.length);

          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          if (hasChildren) {
            return (
              <div key={item.href} className="space-y-1">
                <p
                  className={`rounded-lg px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {item.label}
                </p>

                <div className="space-y-1 pl-3">
                  {item.children?.map((child) => {
                    const isChildActive =
                      child.href === "/"
                        ? pathname === "/"
                        : pathname === child.href ||
                          pathname.startsWith(`${child.href}/`);

                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                          isChildActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          }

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

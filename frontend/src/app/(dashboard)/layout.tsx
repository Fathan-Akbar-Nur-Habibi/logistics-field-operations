import type { ReactNode } from "react";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { Sidebar } from "@/features/dashboard/components/sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col bg-background md:flex-row">
        <Sidebar />

        <main className="min-w-0 flex-1 p-6 md:p-10">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}

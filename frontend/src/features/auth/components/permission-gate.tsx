"use client";
import type { ReactNode } from "react";
import { useAuth } from "@/providers/auth-provider";

interface PermissionGateProps {permission: string;children: ReactNode;fallback?: ReactNode;}

export function PermissionGate({permission,children,fallback = null,}: PermissionGateProps) {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}

import { http } from "@/lib/api/http";
import type { HealthResponse } from "../types/health";

export const healthService = {
  getHealth(): Promise<HealthResponse> {
    return http.get<HealthResponse>("/api/health");
  },
};
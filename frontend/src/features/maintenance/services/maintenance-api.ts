import { apiRequest } from "@/lib/api/api-client";
import type {
  MaintenancePlan,
  MaintenancePlanQuery,
  CreateMaintenancePlanRequest,
  UpdateMaintenancePlanRequest,
  MaintenanceWorkOrder,
  MaintenanceWorkOrderQuery,
  CreateMaintenanceWorkOrderRequest,
  UpdateMaintenanceWorkOrderRequest,
  UpdateMaintenanceWorkOrderStatusRequest,
  MaintenanceRecord,
  MaintenanceRecordQuery,
  CreateMaintenanceRecordRequest,
} from "../types/maintenance";

export const maintenanceApi = {

  async getMaintenancePlans(
    params: MaintenancePlanQuery = {},
  ): Promise<MaintenancePlan[]> {
    const query = new URLSearchParams();

    if (params.search) {
      query.append("search", params.search);
    }

    if (params.assetId) {
      query.append("assetId", params.assetId);
    }

    if (params.isActive !== undefined) {
      query.append("isActive", String(params.isActive));
    }

    const queryString = query.toString();
    const endpoint = queryString
      ? `/api/maintenance/plans?${queryString}`
      : "/api/maintenance/plans";

    return apiRequest<MaintenancePlan[]>(endpoint);
  },

  async getMaintenancePlanById(id: string): Promise<MaintenancePlan> {
    return apiRequest<MaintenancePlan>(`/api/maintenance/plans/${id}`);
  },

  async createMaintenancePlan(request: CreateMaintenancePlanRequest,
  ): Promise<MaintenancePlan> {
    return apiRequest<MaintenancePlan>("/api/maintenance/plans", {
      method: "POST",
      body: request,
    });
  },

  async updateMaintenancePlan(id: string,request: UpdateMaintenancePlanRequest,
  ): Promise<MaintenancePlan> {
    return apiRequest<MaintenancePlan>(`/api/maintenance/plans/${id}`, {
      method: "PUT",
      body: request,
    });
  },

  async getMaintenanceWorkOrders(params: MaintenanceWorkOrderQuery = {},
  ): Promise<MaintenanceWorkOrder[]> {
    const query = new URLSearchParams();

    if (params.search) {
      query.append("search", params.search);
    }

    if (params.assetId) {
      query.append("assetId", params.assetId);
    }

    if (params.status) {
      query.append("status", params.status);
    }

    if (params.priority) {
      query.append("priority", params.priority);
    }

    if (params.maintenanceType) {
      query.append("maintenanceType", params.maintenanceType);
    }

    const queryString = query.toString();
    const endpoint = queryString
      ? `/api/maintenance/work-orders?${queryString}`
      : "/api/maintenance/work-orders";

    return apiRequest<MaintenanceWorkOrder[]>(endpoint);
  },

  async getMaintenanceWorkOrderById(
    id: string,
  ): Promise<MaintenanceWorkOrder> {
    return apiRequest<MaintenanceWorkOrder>(
      `/api/maintenance/work-orders/${id}`,
    );
  },

  async createMaintenanceWorkOrder(request: CreateMaintenanceWorkOrderRequest,
  ): Promise<MaintenanceWorkOrder> {
    return apiRequest<MaintenanceWorkOrder>("/api/maintenance/work-orders", {
      method: "POST",
      body: request,
    });
  },

  async updateMaintenanceWorkOrder(
    id: string,
    request: UpdateMaintenanceWorkOrderRequest,
  ): Promise<MaintenanceWorkOrder> {
    return apiRequest<MaintenanceWorkOrder>(
      `/api/maintenance/work-orders/${id}`,
      {
        method: "PUT",
        body: request,
      },
    );
  },

  async updateMaintenanceWorkOrderStatus(id: string, 
    request: UpdateMaintenanceWorkOrderStatusRequest,) 
    : Promise<MaintenanceWorkOrder> {
    return apiRequest<MaintenanceWorkOrder>(
      `/api/maintenance/work-orders/${id}/status`,
      {
        method: "PATCH",
        body: request,
      },
    );
  },

  async getMaintenanceRecords(params: MaintenanceRecordQuery = {},): Promise<MaintenanceRecord[]> {
    const query = new URLSearchParams();
    if (params.maintenanceWorkOrderId) {
      query.append("maintenanceWorkOrderId", params.maintenanceWorkOrderId);
    }

    const queryString = query.toString();
    const endpoint = queryString
      ? `/api/maintenance/records?${queryString}`
      : "/api/maintenance/records";
    return apiRequest<MaintenanceRecord[]>(endpoint);
  },

  async getMaintenanceRecordById(id: string): Promise<MaintenanceRecord> {
    return apiRequest<MaintenanceRecord>(`/api/maintenance/records/${id}`);
  },

  async createMaintenanceRecord(request: CreateMaintenanceRecordRequest,): Promise<MaintenanceRecord> {
    return apiRequest<MaintenanceRecord>("/api/maintenance/records", {
      method: "POST",
      body: request,
    });
  },
};

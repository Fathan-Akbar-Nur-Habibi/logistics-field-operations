export type MaintenanceType = "PREVENTIVE" | "CORRECTIVE";

export type MaintenancePriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type MaintenanceWorkOrderStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface MaintenancePlan {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  planName: string;
  description: string;
  intervalDays: number;
  startDate: string;
  nextMaintenanceDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface MaintenanceWorkOrder {
  id: string;
  workOrderNumber: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  maintenancePlanId: string | null;
  maintenancePlanName: string | null;
  maintenanceType: MaintenanceType;
  title: string;
  description: string;
  scheduledDate: string;
  completedDate: string | null;
  priority: MaintenancePriority;
  status: MaintenanceWorkOrderStatus;
  estimatedCost: number | null;
  actualCost: number | null;
  assignedToEmployeeId: string | null;
  assignedToEmployeeName: string | null;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface MaintenanceRecord {
  id: string;
  maintenanceWorkOrderId: string;
  workOrderNumber: string;
  workOrderTitle: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  performedByEmployeeId: string | null;
  performedByEmployeeName: string | null;
  maintenanceDate: string;
  workDescription: string;
  partsReplaced: string | null;
  laborCost: number | null;
  partsCost: number | null;
  actualCost: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateMaintenancePlanRequest {
  assetId: string;
  planName: string;
  description: string;
  intervalDays: number;
  startDate: string;
}

export interface UpdateMaintenancePlanRequest {
  planName: string;
  description: string;
  intervalDays: number;
  startDate: string;
  isActive: boolean;
}

export interface CreateMaintenanceWorkOrderRequest {
  assetId: string;
  maintenancePlanId: string | null;
  maintenanceType: MaintenanceType;
  title: string;
  description: string;
  scheduledDate: string;
  priority: MaintenancePriority;
  estimatedCost: number | null;
  assignedToEmployeeId: string | null;
}

export interface UpdateMaintenanceWorkOrderRequest {
  maintenanceType: MaintenanceType;
  title: string;
  description: string;
  scheduledDate: string;
  priority: MaintenancePriority;
  estimatedCost: number | null;
  assignedToEmployeeId: string | null;
}

export interface UpdateMaintenanceWorkOrderStatusRequest {
  status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
}

export interface CreateMaintenanceRecordRequest {
  maintenanceWorkOrderId: string;
  performedByEmployeeId: string | null;
  maintenanceDate: string;
  workDescription: string;
  partsReplaced: string | null;
  laborCost: number | null;
  partsCost: number | null;
  notes: string | null;
}

export interface MaintenancePlanQuery {
  search?: string;
  assetId?: string;
  isActive?: boolean;
}

export interface MaintenanceWorkOrderQuery {
  search?: string;
  assetId?: string;
  status?: MaintenanceWorkOrderStatus;
  priority?: MaintenancePriority;
  maintenanceType?: MaintenanceType;
}

export interface MaintenanceRecordQuery {
  maintenanceWorkOrderId?: string;
}

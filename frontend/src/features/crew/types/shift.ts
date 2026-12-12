export interface Shift {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ShiftQuery {
  search?: string;
  isActive?: boolean;
}
export interface CreateShiftRequest {
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  description?: string | null;
}
export interface UpdateShiftRequest {
  name: string;
  startTime: string;
  endTime: string;
  description?: string | null;
  isActive: boolean;
}
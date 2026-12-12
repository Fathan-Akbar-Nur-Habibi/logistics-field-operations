import { apiRequest } from "@/lib/api/api-client";
import type { CreateShiftRequest,Shift, ShiftQuery, UpdateShiftRequest } from "../types/shift";

const BASE_URL = "/api/crew/shifts";

export const shiftApi = {
  async getShifts(params: ShiftQuery = {}): Promise<Shift[]> {
    const query = new URLSearchParams();

    if (params.search) {
      query.set("search", params.search);
    }

    if (params.isActive !== undefined) {
      query.set("isActive", String(params.isActive));
    }

    const queryString = query.toString();
    const endpoint = queryString
      ? `${BASE_URL}?${queryString}`
      : BASE_URL;

    return apiRequest<Shift[]>(endpoint);
  },

  async getShiftById(id: string): Promise<Shift> {
    return apiRequest<Shift>(`${BASE_URL}/${id}`);
  },
  
  async createShift(payload: CreateShiftRequest): Promise<Shift> {
  return apiRequest<Shift>(BASE_URL, {
    method: "POST",
    body: {
      ...payload,
      startTime: `${payload.startTime}:00`,
      endTime: `${payload.endTime}:00`,
    },
  });
},

async updateShift(id: string,payload: UpdateShiftRequest,
): Promise<Shift> {
  return apiRequest<Shift>(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: {
      ...payload,
      startTime: `${payload.startTime}:00`,
      endTime: `${payload.endTime}:00`,
    },
  });
 },
};

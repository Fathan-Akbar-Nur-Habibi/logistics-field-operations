import { apiRequest } from "@/lib/api/api-client";
import type {
  CreateCrewScheduleRequest,
  CrewSchedule,
  CrewShiftOption,
  UpdateCrewScheduleRequest,
} from "../types/crew-schedule";

const BASE_URL = "/api/crew/schedules";
const SHIFT_URL = "/api/crew/shifts";

export const crewScheduleApi = {
  async getCrewSchedules(): Promise<CrewSchedule[]> {
    return apiRequest<CrewSchedule[]>(BASE_URL);
  },

  async getCrewScheduleById(id: string): Promise<CrewSchedule> {
    return apiRequest<CrewSchedule>(`${BASE_URL}/${id}`);
  },

  async createCrewSchedule(
    payload: CreateCrewScheduleRequest
  ): Promise<CrewSchedule> {
    return apiRequest<CrewSchedule>(BASE_URL, {
      method: "POST",
      body: payload,
    });
  },

  async getShifts(): Promise<CrewShiftOption[]> {
    return apiRequest<CrewShiftOption[]>(SHIFT_URL);
  },

    async updateCrewSchedule(id: string,payload: UpdateCrewScheduleRequest
        ): Promise<CrewSchedule> {
        return apiRequest<CrewSchedule>(`${BASE_URL}/${id}`, {
        method: "PUT",
        body: payload,
        });
    },
};

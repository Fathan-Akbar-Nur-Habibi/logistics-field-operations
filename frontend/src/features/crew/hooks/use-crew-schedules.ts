import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { crewScheduleApi } from "../services/crew-schedule-api";
import type {CreateCrewScheduleRequest,UpdateCrewScheduleRequest} from "../types/crew-schedule";

export const crewScheduleKeys = {
  all: ["crew-schedules"] as const,

  lists: () => [...crewScheduleKeys.all, "list"] as const,

  details: () => [...crewScheduleKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...crewScheduleKeys.details(), id] as const,

  shifts: () => ["crew", "shifts"] as const,
};

export function useCrewSchedules() {
  return useQuery({
    queryKey: crewScheduleKeys.lists(),
    queryFn: () => crewScheduleApi.getCrewSchedules(),
  });
}

export function useCrewSchedule(id: string) {
  return useQuery({
    queryKey: crewScheduleKeys.detail(id),
    queryFn: () => crewScheduleApi.getCrewScheduleById(id),
    enabled: Boolean(id),
  });
}

export function useCrewShifts() {
  return useQuery({
    queryKey: crewScheduleKeys.shifts(),
    queryFn: () => crewScheduleApi.getShifts(),
  });
}

export function useCreateCrewSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCrewScheduleRequest) =>
      crewScheduleApi.createCrewSchedule(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: crewScheduleKeys.lists(),
      });
    },
  });
}

export function useUpdateCrewSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCrewScheduleRequest;
    }) => crewScheduleApi.updateCrewSchedule(id, payload),

    onSuccess: async (updatedSchedule) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: crewScheduleKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: crewScheduleKeys.detail(updatedSchedule.id),
        }),
      ]);
    },
  });
}


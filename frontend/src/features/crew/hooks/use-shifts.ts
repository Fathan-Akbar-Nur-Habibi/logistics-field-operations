import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { shiftApi } from "../services/shift-api";

import type {
  CreateShiftRequest,
  ShiftQuery,
  UpdateShiftRequest
} from "../types/shift";

export const shiftKeys = {
  all: ["crew", "shifts"] as const,
  lists: () => [...shiftKeys.all, "list"] as const,
  list: (params: ShiftQuery) => [...shiftKeys.lists(), params] as const,
  details: () => [...shiftKeys.all, "detail"] as const,
  detail: (id: string) => [...shiftKeys.details(), id] as const,
};

export function useShifts(params: ShiftQuery = {}) {
  return useQuery({
    queryKey: shiftKeys.list(params),
    queryFn: () => shiftApi.getShifts(params),
  });
}

export function useShift(id: string) {
  return useQuery({
    queryKey: shiftKeys.detail(id),
    queryFn: () => shiftApi.getShiftById(id),
    enabled: Boolean(id),
  });
}

export function useCreateShift() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateShiftRequest) =>
      shiftApi.createShift(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: shiftKeys.all,
      });
    },
  });
}

export function useUpdateShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateShiftRequest;
    }) => shiftApi.updateShift(id, payload),

    onSuccess: (updatedShift) => {
      queryClient.invalidateQueries({
        queryKey: shiftKeys.all,
      });

      queryClient.setQueryData(
        shiftKeys.detail(updatedShift.id),
        updatedShift,
      );
    },
  });
}

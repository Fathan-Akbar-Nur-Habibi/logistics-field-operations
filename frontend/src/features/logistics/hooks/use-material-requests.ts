"use client";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { materialRequestApi } from "../services/material-request-api";
import type {
  ApproveMaterialRequestRequest,
  CreateMaterialRequestRequest,
  MaterialRequestQueryParams,
  UpdateMaterialRequestRequest,
  UpdateMaterialRequestStatusRequest,
} from "../types/material-request";

// Query Keys
export const materialRequestKeys = {
  all: ["logistics", "material-requests"] as const,
  lists: () => [...materialRequestKeys.all,"list",] as const,
  list: (params: MaterialRequestQueryParams) => [...materialRequestKeys.lists(),params,] as const,
  details: () => [...materialRequestKeys.all,"detail",] as const,
  detail: (id: string) => [...materialRequestKeys.details(),id,] as const,
};

// Get Material Request List
export function useMaterialRequests(
  params: MaterialRequestQueryParams = {}
) {
  return useQuery({
    queryKey: materialRequestKeys.list(params),
    queryFn: () =>
      materialRequestApi.getMaterialRequests(params),
  });
}

// Get Material Request Detail
export function useMaterialRequest(id: string) {
  return useQuery({queryKey: materialRequestKeys.detail(id),
    queryFn: () => materialRequestApi.getMaterialRequestById(id),
    enabled: Boolean(id),
  });
}

// Create Material Request
export function useCreateMaterialRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      request: CreateMaterialRequestRequest
    ) =>
      materialRequestApi.createMaterialRequest(request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: materialRequestKeys.lists(),
      });
    },
  });
}

// Update Material Request
export function useUpdateMaterialRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      request: UpdateMaterialRequestRequest
    ) =>
      materialRequestApi.updateMaterialRequest(id,request),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.lists(),
        }),

        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.detail(id),
        }),
      ]);
    },
  });
}

// Approve Material Request
export function useApproveMaterialRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      request: ApproveMaterialRequestRequest
    ) =>
      materialRequestApi.approveMaterialRequest(id,request),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.lists(),
        }),

        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.detail(id),
        }),
      ]);
    },
  });
}

// Update Material Request Status
export function useUpdateMaterialRequestStatus(
  id: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      request: UpdateMaterialRequestStatusRequest
    ) =>
      materialRequestApi.updateMaterialRequestStatus(id,request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.lists(),
        }),

        queryClient.invalidateQueries({
          queryKey: materialRequestKeys.detail(id),
        }),
      ]);
    },
  });
}

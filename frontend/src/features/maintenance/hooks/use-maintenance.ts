"use client";

import {useMutation,useQuery,useQueryClient,} from "@tanstack/react-query";
import { maintenanceApi } from "../services/maintenance-api";

import type {
  MaintenancePlanQuery,
  MaintenanceWorkOrderQuery,
  MaintenanceRecordQuery,
  CreateMaintenancePlanRequest,
  UpdateMaintenancePlanRequest,
  CreateMaintenanceWorkOrderRequest,
  UpdateMaintenanceWorkOrderRequest,
  UpdateMaintenanceWorkOrderStatusRequest,
  CreateMaintenanceRecordRequest,
} from "../types/maintenance";

export const maintenanceKeys = {
  all: ["maintenance"] as const,

  plans: () => [...maintenanceKeys.all, "plans"] as const,
  planList: (params: MaintenancePlanQuery) =>
    [...maintenanceKeys.plans(), params] as const,
  planDetail: (id: string) =>
    [...maintenanceKeys.plans(), "detail", id] as const,

  workOrders: () => [...maintenanceKeys.all, "work-orders"] as const,
  workOrderList: (params: MaintenanceWorkOrderQuery) =>
    [...maintenanceKeys.workOrders(), params] as const,
  workOrderDetail: (id: string) =>
    [...maintenanceKeys.workOrders(), "detail", id] as const,

  records: () => [...maintenanceKeys.all, "records"] as const,
  recordList: (params: MaintenanceRecordQuery) =>
    [...maintenanceKeys.records(), params] as const,
  recordDetail: (id: string) =>
    [...maintenanceKeys.records(), "detail", id] as const,
};

export function useMaintenancePlans(
  params: MaintenancePlanQuery = {},
) {
  return useQuery({
    queryKey: maintenanceKeys.planList(params),
    queryFn: () => maintenanceApi.getMaintenancePlans(params),
  });
}

export function useMaintenancePlan(id: string) {
  return useQuery({
    queryKey: maintenanceKeys.planDetail(id),
    queryFn: () => maintenanceApi.getMaintenancePlanById(id),
    enabled: Boolean(id),
  });
}

export function useCreateMaintenancePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateMaintenancePlanRequest) =>
      maintenanceApi.createMaintenancePlan(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.plans(),
      });
    },
  });
}

export function useUpdateMaintenancePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateMaintenancePlanRequest;
    }) => maintenanceApi.updateMaintenancePlan(id, request),

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.plans(),
      });

      queryClient.setQueryData(
        maintenanceKeys.planDetail(data.id),
        data,
      );
    },
  });
}

export function useMaintenanceWorkOrders(
  params: MaintenanceWorkOrderQuery = {},
) {
  return useQuery({
    queryKey: maintenanceKeys.workOrderList(params),
    queryFn: () => maintenanceApi.getMaintenanceWorkOrders(params),
  });
}

export function useMaintenanceWorkOrder(id: string) {
  return useQuery({
    queryKey: maintenanceKeys.workOrderDetail(id),
    queryFn: () => maintenanceApi.getMaintenanceWorkOrderById(id),
    enabled: Boolean(id),
  });
}

export function useCreateMaintenanceWorkOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateMaintenanceWorkOrderRequest) =>
      maintenanceApi.createMaintenanceWorkOrder(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrders(),
      });

      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.plans(),
      });
    },
  });
}


export function useUpdateMaintenanceWorkOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateMaintenanceWorkOrderRequest;
    }) => maintenanceApi.updateMaintenanceWorkOrder(id, request),

    onSuccess: (data, variables) => {
      // Refresh Work Order list
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrders(),
      });

      // Update detail cache
      queryClient.setQueryData(
        maintenanceKeys.workOrderDetail(variables.id),
        data,
      );

      // Refresh detail from backend
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrderDetail(variables.id),
      });
    },
  });
}


export function useUpdateMaintenanceWorkOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateMaintenanceWorkOrderStatusRequest;
    }) => maintenanceApi.updateMaintenanceWorkOrderStatus(id, request),

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrders(),
      });

      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.records(),
      });

      queryClient.setQueryData(
        maintenanceKeys.workOrderDetail(data.id),
        data,
      );
    },
  });
}

export function useMaintenanceRecords(
  params: MaintenanceRecordQuery = {},
) {
  return useQuery({
    queryKey: maintenanceKeys.recordList(params),
    queryFn: () => maintenanceApi.getMaintenanceRecords(params),
  });
}

export function useMaintenanceRecord(id: string) {
  return useQuery({
    queryKey: maintenanceKeys.recordDetail(id),
    queryFn: () => maintenanceApi.getMaintenanceRecordById(id),
    enabled: Boolean(id),
  });
}

export function useCreateMaintenanceRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateMaintenanceRecordRequest) =>
      maintenanceApi.createMaintenanceRecord(request),

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.records(),
      });

      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrders(),
      });

      queryClient.setQueryData(
        maintenanceKeys.recordDetail(data.id),
        data,
      );

      queryClient.invalidateQueries({
        queryKey: maintenanceKeys.workOrderDetail(
          data.maintenanceWorkOrderId,
        ),
      });
    },
  });
}

"use client";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { shipmentApi } from "../services/shipment-api";
import type {
  AddShipmentItemRequest,
  CreateShipmentRequest,
  ShipmentQueryParams,
  UpdateShipmentRequest,
  UpdateShipmentStatusRequest,
} from "../types/shipment";

export const shipmentKeys = {
  all: ["logistics", "shipments"] as const,
  lists: () => [...shipmentKeys.all, "list"] as const,
  list: (params: ShipmentQueryParams) =>[...shipmentKeys.lists(), params] as const,
  details: () => [...shipmentKeys.all, "detail"] as const,
  detail: (id: string) =>[...shipmentKeys.details(), id] as const,
};

export function useShipments(params: ShipmentQueryParams = {}) {
  return useQuery({
    queryKey: shipmentKeys.list(params),
    queryFn: () => shipmentApi.getShipments(params),
  });
}

export function useShipment(id: string) {
  return useQuery({
    queryKey: shipmentKeys.detail(id),
    queryFn: () => shipmentApi.getShipmentById(id),
    enabled: Boolean(id),
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateShipmentRequest) =>
      shipmentApi.createShipment(request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: shipmentKeys.lists(),
      });
    },
  });
}

export function useUpdateShipment(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateShipmentRequest) =>
      shipmentApi.updateShipment(id, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.detail(id),
        }),
      ]);
    },
  });
}

export function useAddShipmentItem(shipmentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: AddShipmentItemRequest) =>
      shipmentApi.addShipmentItem(shipmentId, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.detail(shipmentId),
        }),
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.lists(),
        }),
      ]);
    },
  });
}

export function useUpdateShipmentStatus(shipmentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateShipmentStatusRequest) =>
      shipmentApi.updateShipmentStatus(shipmentId, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.detail(shipmentId),
        }),
        queryClient.invalidateQueries({
          queryKey: shipmentKeys.lists(),
        }),
      ]);
    },
  });
}

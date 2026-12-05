"use client";

import {useMutation,useQuery,useQueryClient,} from "@tanstack/react-query";
import { inventoryApi } from "../services/inventory-api";
import type {InventoryItemQuery,InventoryItemRequest,InventoryStockQuery, InventoryTransactionQuery} from "../types/inventory";

export function useInventoryItems(params: InventoryItemQuery = {}) {
  return useQuery({
    queryKey: ["inventory", "items", params],
    queryFn: () => inventoryApi.getItems(params),
  });
}

export function useInventoryItem(id: string) {
  return useQuery({
    queryKey: ["inventory", "item", id],
    queryFn: () => inventoryApi.getItemById(id),
    enabled: Boolean(id),
  });
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: InventoryItemRequest) =>
      inventoryApi.createItem(request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["inventory", "items"],
      });
    },
  });
}

export function useUpdateInventoryItem(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      request: Partial<InventoryItemRequest> & {
        isActive?: boolean;
      }
    ) => inventoryApi.updateItem(id, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["inventory", "items"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["inventory", "item", id],
        }),
      ]);
    },

  });
}
export function useInventoryStocks(params: InventoryStockQuery = {}) {
  return useQuery({
    queryKey: ["inventory", "stocks", params],
    queryFn: () => inventoryApi.getStocks(params),
  });
}
export function useInventoryTransactions(params: InventoryTransactionQuery = {}
) {
  return useQuery({
    queryKey: ["inventory", "transactions", params],
    queryFn: () => inventoryApi.getTransactions(params),
  });
}
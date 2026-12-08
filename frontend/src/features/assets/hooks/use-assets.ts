import {useQuery,useMutation,useQueryClient,} from "@tanstack/react-query";
import { assetApi } from "../services/asset-api";
import type {AssetQuery,CreateAssetRequest,UpdateAssetRequest,AssetMovementRequest,} from "../types/asset";

// Query keys
export const assetKeys = {
  all: ["assets"] as const,

  lists: () => [...assetKeys.all, "list"] as const,

  list: (params: AssetQuery) =>
    [...assetKeys.lists(), params] as const,

  details: () => [...assetKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...assetKeys.details(), id] as const,

  movements: () => [...assetKeys.all, "movements"] as const,

  movement: (assetId?: string) =>
    [...assetKeys.movements(), assetId ?? "all"] as const,
};

// Get all assets
export function useAssets(params: AssetQuery = {}) {
  return useQuery({
    queryKey: assetKeys.list(params),
    queryFn: () => assetApi.getAssets(params),
  });
}

// Get asset detail
export function useAsset(id: string) {
  return useQuery({
    queryKey: assetKeys.detail(id),
    queryFn: () => assetApi.getAssetById(id),
    enabled: Boolean(id),
  });
}

// Create asset
export function useCreateAsset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateAssetRequest) =>
      assetApi.createAsset(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetKeys.all,
      });
    },
  });
}

// Update asset
export function useUpdateAsset(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateAssetRequest) =>
      assetApi.updateAsset(id, request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: assetKeys.detail(id),
      });
    },
  });
}

// Get asset movement history
export function useAssetMovements(assetId?: string) {
  return useQuery({
    queryKey: assetKeys.movement(assetId),
    queryFn: () => assetApi.getMovements(assetId),
  });
}

// Move asset
export function useMoveAsset(assetId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: AssetMovementRequest) =>
      assetApi.moveAsset(assetId, request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assetKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: assetKeys.movement(assetId),
      });
    },
  });
}

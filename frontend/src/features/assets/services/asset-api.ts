
import { apiRequest } from "@/lib/api/api-client";
import type {
  Asset,
  AssetQuery,
  PagedResponse,
  CreateAssetRequest,
  UpdateAssetRequest,
  AssetMovement,
  AssetMovementHistory,
  AssetMovementRequest,
  AssetCategoryOption,
  LocationOption,
} from "../types/asset";

export const assetApi = {
  async getAssets(
    params: AssetQuery = {}
  ): Promise<PagedResponse<Asset>> {
    const query = new URLSearchParams();

    if (params.search) {
      query.append("search", params.search);
    }

    if (params.assetCategoryId) {
      query.append("assetCategoryId", params.assetCategoryId);
    }

    if (params.locationId) {
      query.append("locationId", params.locationId);
    }

    if (params.status) {
      query.append("status", params.status);
    }

    query.append("pageNumber", String(params.pageNumber ?? 1));
    query.append("pageSize", String(params.pageSize ?? 10));

    return apiRequest<PagedResponse<Asset>>(
      `/api/assets?${query.toString()}`
    );
  },

  async getAssetById(id: string): Promise<Asset> {
    return apiRequest<Asset>(`/api/assets/${id}`);
  },

  async createAsset(request: CreateAssetRequest): Promise<Asset> {
    return apiRequest<Asset>("/api/assets", {
      method: "POST",
      body: request,
    });
  },

  async updateAsset(
    id: string,
    request: UpdateAssetRequest
  ): Promise<Asset> {
    return apiRequest<Asset>(`/api/assets/${id}`, {
      method: "PUT",
      body: request,
    });
  },

  async getMovements(
    assetId?: string
  ): Promise<AssetMovementHistory[]> {
    const query = new URLSearchParams();

    if (assetId) {
      query.append("assetId", assetId);
    }

    const queryString = query.toString();
    const endpoint = queryString
      ? `/api/assets/movements?${queryString}`
      : "/api/assets/movements";

    return apiRequest<AssetMovementHistory[]>(endpoint);
  },

  async moveAsset(
    id: string,
    request: AssetMovementRequest
  ): Promise<AssetMovement> {
    return apiRequest<AssetMovement>(
      `/api/assets/${id}/movements`,
      {
        method: "POST",
        body: request,
      }
    );
  },

  getAssetCategories: () =>
    apiRequest<AssetCategoryOption[]>("/api/assets/categories"),

  getLocations: () =>
    apiRequest<LocationOption[]>("/api/assets/locations"),
};

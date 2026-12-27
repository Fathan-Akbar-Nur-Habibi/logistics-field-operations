import { apiRequest } from "@/lib/api/api-client";
import type {
  MaterialRequest,
  MaterialRequestQueryParams,
  CreateMaterialRequestRequest,
  UpdateMaterialRequestRequest,
  ApproveMaterialRequestRequest,
  UpdateMaterialRequestStatusRequest,
} from "../types/material-request";

function buildQueryString(
  params: Record<string, string | undefined>
): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.append(key, value);
    }
  });

  const queryString = query.toString();

  return queryString ? `?${queryString}` : "";
}

export const materialRequestApi = {
  getMaterialRequests: (
    params: MaterialRequestQueryParams = {}
  ) => {
    const queryString = buildQueryString({
      search: params.search,
      status: params.status,
      priority: params.priority,
      requestingLocationId: params.requestingLocationId,
      destinationLocationId: params.destinationLocationId,
      requestDateFrom: params.requestDateFrom,
      requestDateTo: params.requestDateTo,
    });

    return apiRequest<MaterialRequest[]>(
      `/api/logistics/material-requests${queryString}`
    );
  },

  getMaterialRequestById: (id: string) => {
    return apiRequest<MaterialRequest>(
      `/api/logistics/material-requests/${id}`
    );
  },

  createMaterialRequest: (
    request: CreateMaterialRequestRequest
  ) => {
    return apiRequest<MaterialRequest>(
      "/api/logistics/material-requests",
      {
        method: "POST",
        body: request,
      }
    );
  },

  updateMaterialRequest: (
    id: string,
    request: UpdateMaterialRequestRequest
  ) => {
    return apiRequest<MaterialRequest>(
      `/api/logistics/material-requests/${id}`,
      {
        method: "PUT",
        body: request,
      }
    );
  },

  approveMaterialRequest: (
    id: string,
    request: ApproveMaterialRequestRequest
  ) => {
    return apiRequest<MaterialRequest>(
      `/api/logistics/material-requests/${id}/approve`,
      {
        method: "PATCH",
        body: request,
      }
    );
  },

  updateMaterialRequestStatus: (
    id: string,
    request: UpdateMaterialRequestStatusRequest
  ) => {
    return apiRequest<MaterialRequest>(
      `/api/logistics/material-requests/${id}/status`,
      {
        method: "PATCH",
        body: request,
      }
    );
  },
};

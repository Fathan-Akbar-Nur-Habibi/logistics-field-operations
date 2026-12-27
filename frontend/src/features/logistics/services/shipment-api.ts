import { apiRequest } from "@/lib/api/api-client";
import type {
  Shipment,
  ShipmentQueryParams,
  CreateShipmentRequest,
  UpdateShipmentRequest,
  UpdateShipmentStatusRequest,
  AddShipmentItemRequest,
  ShipmentItem,
} from "../types/shipment";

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

export const shipmentApi = {
  getShipments: (params: ShipmentQueryParams = {}) => {
    const queryString = buildQueryString({
      search: params.search,
      status: params.status,
      originLocationId: params.originLocationId,
      destinationLocationId: params.destinationLocationId,
      materialRequestId: params.materialRequestId,
      shippedAtFrom: params.shippedAtFrom,
      shippedAtTo: params.shippedAtTo,
    });

    return apiRequest<Shipment[]>(
      `/api/logistics/shipments${queryString}`
    );
  },

  getShipmentById: (id: string) => {
    return apiRequest<Shipment>(
      `/api/logistics/shipments/${id}`
    );
  },

  createShipment: (request: CreateShipmentRequest) => {
    return apiRequest<Shipment>(
      "/api/logistics/shipments",
      {
        method: "POST",
        body: request,
      }
    );
  },

  updateShipment: (
    id: string,
    request: UpdateShipmentRequest
  ) => {
    return apiRequest<Shipment>(
      `/api/logistics/shipments/${id}`,
      {
        method: "PUT",
        body: request,
      }
    );
  },

  updateShipmentStatus: (
    id: string,
    request: UpdateShipmentStatusRequest
  ) => {
    return apiRequest<Shipment>(
      `/api/logistics/shipments/${id}/status`,
      {
        method: "PATCH",
        body: request,
      }
    );
  },

  addShipmentItem: (
    id: string,
    request: AddShipmentItemRequest
  ) => {
    return apiRequest<ShipmentItem>(
      `/api/logistics/shipments/${id}/items`,
      {
        method: "POST",
        body: request,
      }
    );
  },
};

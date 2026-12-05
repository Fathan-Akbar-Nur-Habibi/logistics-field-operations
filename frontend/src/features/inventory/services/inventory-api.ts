import { apiRequest } from "@/lib/api/api-client";
import type {
  InventoryItem,
  InventoryItemQuery,
  InventoryStock,
  InventoryStockQuery,
  InventoryTransaction,
  InventoryTransactionQuery,
  InventoryItemRequest,
} from "../types/inventory";

function buildQueryString(
  params: Record<string, string | boolean | undefined>
): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.append(key, String(value));
    }
  });

  const queryString = query.toString();

  return queryString ? `?${queryString}` : "";
}

export const inventoryApi = {
  getItems: (params: InventoryItemQuery = {}) => {
    const queryString = buildQueryString({
      search: params.search,
      isActive: params.isActive,
    });

    return apiRequest<InventoryItem[]>(
      `/api/inventory/items${queryString}`
    );
  },

  getItemById: (id: string) => {
    return apiRequest<InventoryItem>(
      `/api/inventory/items/${id}`
    );
  },

  createItem: (request: InventoryItemRequest) => {
    return apiRequest<InventoryItem>(
      "/api/inventory/items",
      {
        method: "POST",
        body: request,
      }
    );
  },

  updateItem: (
    id: string,
    request: Partial<InventoryItemRequest> & {
      isActive?: boolean;
    }
  ) => {
    return apiRequest<InventoryItem>(
      `/api/inventory/items/${id}`,
      {
        method: "PUT",
        body: request,
      }
    );
  },

getStocks: (params: InventoryStockQuery = {}) => {
  const queryString = buildQueryString({
    itemName: params.itemName,
    locationName: params.locationName,
  });

  return apiRequest<InventoryStock[]>(
    `/api/inventory/stocks${queryString}`
  );
},

  getTransactions: (
    params: InventoryTransactionQuery = {}
  ) => {
    const queryString = buildQueryString({
      itemId: params.itemId,
      locationId: params.locationId,
      transactionType: params.transactionType,
    });

    return apiRequest<InventoryTransaction[]>(
      `/api/inventory/transactions${queryString}`
    );
  },
};

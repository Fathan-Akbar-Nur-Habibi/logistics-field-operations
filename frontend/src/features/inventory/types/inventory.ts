export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  description: string | null;

  itemCategoryId: string;
  itemCategoryName: string;

  unitOfMeasureId: string;
  unitOfMeasureName: string;

  minimumStock: number;
  unitPrice: number;
  isActive: boolean;

  createdAt: string;
  updatedAt: string | null;
}

export interface InventoryItemRequest {
  code: string;
  name: string;
  description: string;

  itemCategoryId: string;
  unitOfMeasureId: string;

  minimumStock: number;
  unitPrice: number;
}

export interface InventoryStock {
  id: string;

  itemId: string;
  itemCode: string;
  itemName: string;

  locationId: string;
  locationCode: string;
  locationName: string;

  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minimumStock: number;

  isBelowMinimumStock: boolean;
}

export interface InventoryTransaction {
  id: string;
  transactionNumber: string;

  itemId: string;
  itemCode: string;
  itemName: string;

  locationId: string;
  locationCode: string;
  locationName: string;

  transactionType: string;
  quantity: number;
  unitPrice: number;

  referenceNumber: string | null;
  notes: string | null;
  performedByUserId: string | null;

  transactionDate: string;
}

export interface InventoryItemQuery {
  search?: string;
  isActive?: boolean;
}

export interface InventoryStockQuery {
   itemName?: string;
  locationName?: string;
}

export interface InventoryTransactionQuery {
  itemId?: string;
  locationId?: string;
  transactionType?: string;
}

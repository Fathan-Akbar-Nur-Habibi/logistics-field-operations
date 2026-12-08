export type AssetStatus =
  | "AVAILABLE"
  | "IN_USE"
  | "MAINTENANCE"
  | "RETIRED";

export interface Asset {
  id: string;
  assetCode: string;
  name: string;
  description: string | null;

  assetCategoryId: string;
  assetCategoryCode: string;
  assetCategoryName: string;

  locationId: string;
  locationCode: string;
  locationName: string;

  serialNumber: string | null;
  brand: string | null;
  model: string | null;

  purchaseDate: string | null;
  purchasePrice: number | null;
  warrantyExpiryDate: string | null;

  status: AssetStatus;

  qrCode: string | null;
  notes: string | null;

  createdAt: string;
  updatedAt: string | null;
}

export interface CreateAssetRequest {
  assetCode: string;
  name: string;
  description?: string | null;

  assetCategoryId: string;
  locationId: string;

  serialNumber?: string | null;
  brand?: string | null;
  model?: string | null;

  purchaseDate?: string | null;
  purchasePrice?: number | null;
  warrantyExpiryDate?: string | null;

  qrCode?: string | null;
  notes?: string | null;
}

export interface UpdateAssetRequest {
  name: string;
  description: string | null;

  assetCategoryId: string;

  serialNumber: string | null;
  brand: string | null;
  model: string | null;

  purchaseDate: string | null;
  purchasePrice: number | null;
  warrantyExpiryDate: string | null;

  qrCode: string | null;
  notes: string | null;

  status: AssetStatus;
}

export interface AssetQuery {
  search?: string;
  assetCategoryId?: string;
  locationId?: string;
  status?: AssetStatus;
  pageNumber?: number;
  pageSize?: number;
}

export interface AssetMovement {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;

  fromLocationId: string;
  fromLocationCode: string;
  fromLocationName: string;

  toLocationId: string;
  toLocationCode: string;
  toLocationName: string;

  movementDate: string;
  reason: string | null;
  movedByUserId: string | null;
}

export interface AssetMovementHistory {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;

  fromLocationName: string;
  toLocationName: string;

  movementDate: string;
  reason: string | null;
}

export interface AssetMovementRequest {
  toLocationId: string;
  reason: string | null;
}

export interface AssetCategoryOption {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface LocationOption {
  id: string;
  code: string;
  name: string;
  address?: string | null;
  city?: string | null;
  province?: string | null;
}

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

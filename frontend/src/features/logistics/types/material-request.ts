export interface MaterialRequest {
  id: string;
  requestNumber: string;

  requestingLocationId: string;
  requestingLocationCode: string;
  requestingLocationName: string;

  destinationLocationId: string;
  destinationLocationCode: string;
  destinationLocationName: string;

  requestDate: string;
  requiredDate: string | null;

  priority: string;
  status: string;
  notes: string | null;

  requestedByUserId: string | null;
  approvedByUserId: string | null;
  approvedAt: string | null;

  items: MaterialRequestItem[];
  shipments: MaterialRequestShipment[];
  createdAt: string;
  updatedAt: string | null;
}

export interface MaterialRequestItem {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;

  requestedQuantity: number;
  approvedQuantity: number | null;

  notes: string | null;
  createdAt: string;
}

export interface CreateMaterialRequestRequest {
  requestingLocationId: string;
  destinationLocationId: string;

  requiredDate?: string | null;
  priority?: string;
  notes?: string | null;

  items: CreateMaterialRequestItemRequest[];
}

export interface CreateMaterialRequestItemRequest {
  itemId: string;
  requestedQuantity: number;
  notes?: string | null;
}

export interface UpdateMaterialRequestRequest {
  requestingLocationId: string;
  destinationLocationId: string;

  requiredDate?: string | null;
  priority?: string;
  notes?: string | null;

  items: CreateMaterialRequestItemRequest[];
}

export interface ApproveMaterialRequestRequest {
  items: ApproveMaterialRequestItemRequest[];
}

export interface ApproveMaterialRequestItemRequest {
  materialRequestItemId: string;
  approvedQuantity: number;
}

export interface UpdateMaterialRequestStatusRequest {
  status: string;
  notes?: string | null;
}

export interface MaterialRequestQueryParams {
  search?: string;
  status?: string;
  priority?: string;
  requestingLocationId?: string;
  destinationLocationId?: string;
  requestDateFrom?: string;
  requestDateTo?: string;
}
export interface MaterialRequestShipment {
  id: string;
  shipmentNumber: string;
  trackingNumber: string | null;
  originLocationId: string;
  originLocationCode: string;
  originLocationName: string;
  destinationLocationId: string;
  destinationLocationCode: string;
  destinationLocationName: string;
  status: string;
  shippedAt: string | null;
  estimatedArrivalAt: string | null;
  deliveredAt: string | null;
}
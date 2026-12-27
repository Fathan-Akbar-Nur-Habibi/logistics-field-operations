export interface Shipment {
  id: string;
  shipmentNumber: string;

  materialRequestId: string | null;

  originLocationId: string;
  originLocationCode: string;
  originLocationName: string;

  destinationLocationId: string;
  destinationLocationCode: string;
  destinationLocationName: string;

  trackingNumber: string | null;
  carrierName: string | null;

  shippedAt: string | null;
  estimatedArrivalAt: string | null;
  deliveredAt: string | null;

  status: string;
  notes: string | null;

  createdByUserId: string | null;

  items: ShipmentItem[];
  trackingEvents: ShipmentTrackingEvent[];

  createdAt: string;
  updatedAt: string | null;
}

export interface ShipmentItem {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  notes: string | null;
  createdAt: string;
}

export interface ShipmentTrackingEvent {
  id: string;
  status: string;
  description: string;
  locationName: string | null;
  eventDate: string;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export interface CreateShipmentRequest {
  shipmentNumber: string;
  materialRequestId?: string | null;

  originLocationId: string;
  destinationLocationId: string;

  trackingNumber?: string | null;
  carrierName?: string | null;

  shippedAt?: string | null;
  estimatedArrivalAt?: string | null;

  notes?: string | null;
}

export interface UpdateShipmentRequest {
  originLocationId: string;
  destinationLocationId: string;
  materialRequestId: string | null;
  trackingNumber?: string | null;
  carrierName?: string | null;

  shippedAt?: string | null;
  estimatedArrivalAt?: string | null;

  notes?: string | null;
}

export interface UpdateShipmentStatusRequest {
  status: string;
  description?: string | null;
  locationName?: string | null;
  eventDate?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface AddShipmentItemRequest {
  itemId: string;
  quantity: number;
  notes?: string | null;
}

export interface ShipmentQueryParams {
  search?: string;
  status?: string;
  originLocationId?: string;
  destinationLocationId?: string;
  materialRequestId?: string;
  shippedAtFrom?: string;
  shippedAtTo?: string;
}

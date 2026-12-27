namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class MaterialRequestShipmentResponse
{
    public Guid Id { get; set; }
    public string ShipmentNumber { get; set; } = string.Empty;
    public string? TrackingNumber { get; set; }
    public Guid OriginLocationId { get; set; }
    public string OriginLocationCode { get; set; } = string.Empty;
    public string OriginLocationName { get; set; } = string.Empty;
    public Guid DestinationLocationId { get; set; }
    public string DestinationLocationCode { get; set; } = string.Empty;
    public string DestinationLocationName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset? ShippedAt { get; set; }
    public DateTimeOffset? EstimatedArrivalAt { get; set; }
    public DateTimeOffset? DeliveredAt { get; set; }
}
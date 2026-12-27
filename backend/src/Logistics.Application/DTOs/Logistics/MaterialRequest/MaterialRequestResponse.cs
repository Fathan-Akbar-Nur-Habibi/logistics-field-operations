namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class MaterialRequestResponse
{
    public Guid Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public Guid RequestingLocationId { get; set; }
    public string RequestingLocationCode { get; set; } = string.Empty;
    public string RequestingLocationName { get; set; } = string.Empty;
    public Guid DestinationLocationId { get; set; }
    public string DestinationLocationCode { get; set; } = string.Empty;
    public string DestinationLocationName { get; set; } = string.Empty;
    public DateTimeOffset RequestDate { get; set; }
    public DateOnly? RequiredDate { get; set; }
    public string Priority { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public Guid? RequestedByUserId { get; set; }
    public Guid? ApprovedByUserId { get; set; }
    public DateTimeOffset? ApprovedAt { get; set; }
    public List<MaterialRequestItemResponse> Items { get; set; } = new();
    public List<MaterialRequestShipmentResponse> Shipments { get; set; } = new();
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
}
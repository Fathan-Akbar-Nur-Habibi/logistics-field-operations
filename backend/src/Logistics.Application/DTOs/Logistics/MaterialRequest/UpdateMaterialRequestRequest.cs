namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class UpdateMaterialRequestRequest
{
    public Guid RequestingLocationId { get; set; }
    public Guid DestinationLocationId { get; set; }
    public DateOnly? RequiredDate { get; set; }
    public string Priority { get; set; } = "MEDIUM";
    public string? Notes { get; set; }
    public List<UpdateMaterialRequestItemRequest> Items { get; set; } = new();
}

public class UpdateMaterialRequestItemRequest
{
    public Guid ItemId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string? Notes { get; set; }
}
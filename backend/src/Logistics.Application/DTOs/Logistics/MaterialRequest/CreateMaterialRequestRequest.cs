namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class CreateMaterialRequestRequest
{
    public Guid RequestingLocationId { get; set; }
    public Guid DestinationLocationId { get; set; }
    public DateOnly? RequiredDate { get; set; }
    public string Priority { get; set; } = "MEDIUM";
    public string? Notes { get; set; }
    public List<CreateMaterialRequestItemRequest> Items { get; set; } = new();
}

public class CreateMaterialRequestItemRequest
{
    public Guid ItemId { get; set; }
    public decimal RequestedQuantity { get; set; }
    public string? Notes { get; set; }
}
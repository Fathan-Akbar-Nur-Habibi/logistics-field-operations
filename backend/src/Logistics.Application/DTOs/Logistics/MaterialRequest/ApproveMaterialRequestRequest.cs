namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class ApproveMaterialRequestRequest
{
    public List<ApproveMaterialRequestItemRequest> Items { get; set; } = new();
}

public class ApproveMaterialRequestItemRequest
{
    public Guid MaterialRequestItemId { get; set; }
    public decimal ApprovedQuantity { get; set; }
}
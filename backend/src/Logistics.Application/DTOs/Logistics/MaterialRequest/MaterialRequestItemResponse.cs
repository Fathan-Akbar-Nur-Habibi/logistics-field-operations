namespace Logistics.Application.DTOs.Logistics.MaterialRequest;

public class MaterialRequestItemResponse
{
    public Guid Id { get; set; }

    public Guid ItemId { get; set; }

    public string ItemCode { get; set; } = string.Empty;

    public string ItemName { get; set; } = string.Empty;

    public decimal RequestedQuantity { get; set; }

    public decimal? ApprovedQuantity { get; set; }

    public string? Notes { get; set; }

    public DateTimeOffset CreatedAt { get; set; }
}
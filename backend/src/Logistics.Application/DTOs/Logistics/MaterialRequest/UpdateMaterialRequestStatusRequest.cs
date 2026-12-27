namespace Logistics.Application.DTOs.Logistics.MaterialRequest;
public class UpdateMaterialRequestStatusRequest
{
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
}
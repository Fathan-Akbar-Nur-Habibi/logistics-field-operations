namespace Logistics.Application.DTOs.UserActivity;

public class AuditLogFilterRequest
{
    public string? Search { get; set; }

    public string? Action { get; set; }

    public string? EntityName { get; set; }

    public Guid? UserId { get; set; }

    public DateTimeOffset? StartDate { get; set; }

    public DateTimeOffset? EndDate { get; set; }

    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
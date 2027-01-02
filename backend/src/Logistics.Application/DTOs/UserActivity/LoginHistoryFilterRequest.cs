namespace Logistics.Application.DTOs.UserActivity;

public class LoginHistoryFilterRequest
{
    public string? Username { get; set; }
    public bool? IsSuccessful { get; set; }
    public DateTimeOffset? StartDate { get; set; }
    public DateTimeOffset? EndDate { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

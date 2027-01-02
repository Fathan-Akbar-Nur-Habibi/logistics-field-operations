namespace Logistics.Application.Interfaces.UserActivity;

public interface ICurrentUserContext
{
    Guid? UserId { get; }
    string? IpAddress { get; }
    string? UserAgent { get; }
}

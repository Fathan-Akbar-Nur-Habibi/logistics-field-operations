using System.Security.Claims;
using Logistics.Application.Interfaces.UserActivity;

namespace Logistics.API.Services.UserActivity;

public class CurrentUserContext : ICurrentUserContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserContext(
        IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    private HttpContext? HttpContext =>
        _httpContextAccessor.HttpContext;

    public Guid? UserId
    {
        get
        {
            var userId = HttpContext?
                .User
                .FindFirstValue("sub");

            return Guid.TryParse(userId, out var id)
                ? id
                : null;
        }
    }

    public string? IpAddress =>
        HttpContext?
            .Connection
            .RemoteIpAddress?
            .ToString();

    public string? UserAgent
    {
        get
        {
            var userAgent = HttpContext?
                .Request
                .Headers["User-Agent"]
                .ToString();

            return string.IsNullOrWhiteSpace(userAgent)
                ? null
                : userAgent.Length > 1000
                    ? userAgent[..1000]
                    : userAgent;
        }
    }
}

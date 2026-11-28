using Logistics.Application.DTOs.Auth;
namespace Logistics.Application.Interfaces.Auth;
public interface IAuthService
{
    Task<AuthResult> LoginAsync(LoginRequest request,string? ipAddress,string? userAgent,
        CancellationToken cancellationToken = default);
}

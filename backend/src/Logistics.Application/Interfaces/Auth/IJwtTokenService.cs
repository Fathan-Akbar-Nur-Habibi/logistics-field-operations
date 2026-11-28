using Logistics.Application.DTOs.Auth;
using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Auth;

public interface IJwtTokenService
{
    LoginResponse GenerateToken(User user,IReadOnlyCollection<string> roles,
        IReadOnlyCollection<string> permissions);
}

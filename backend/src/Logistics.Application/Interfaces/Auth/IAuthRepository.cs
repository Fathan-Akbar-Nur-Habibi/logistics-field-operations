using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Auth;

public interface IAuthRepository
{
    Task<User?> GetUserByUsernameOrEmailAsync(string usernameOrEmail,CancellationToken cancellationToken = default);
    Task<List<string>> GetUserRolesAsync(Guid userId,CancellationToken cancellationToken = default);
    Task<List<string>> GetUserPermissionsAsync(Guid userId,CancellationToken cancellationToken = default);
    Task AddLoginHistoryAsync(LoginHistory loginHistory,CancellationToken cancellationToken = default);
    Task UpdateUserAsync(User user,CancellationToken cancellationToken = default);
}

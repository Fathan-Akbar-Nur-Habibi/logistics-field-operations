using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Users;

public interface IUserRepository
{
    Task<List<User>> GetUsersAsync(
        string? search = null,
        bool? isActive = null,
        Guid? roleId = null,
        CancellationToken cancellationToken = default);

    Task<User?> GetUserByIdAsync(Guid id,CancellationToken cancellationToken = default);
    Task<User?> GetUserForUpdateAsync(Guid id,CancellationToken cancellationToken = default);
    Task<bool> UsernameExistsAsync(string username, Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<bool> EmailExistsAsync(string email,Guid? excludeId = null,
        CancellationToken cancellationToken = default);
        
    Task<int> CountActiveUsersWithRoleAsync(Guid roleId,CancellationToken cancellationToken = default);
    Task AddUserAsync(User user,CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task AddUserRoleAsync(UserRole userRole,CancellationToken cancellationToken = default);
    void RemoveUserRole(UserRole userRole);
}
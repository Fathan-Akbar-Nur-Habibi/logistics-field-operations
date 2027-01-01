using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Roles;

public interface IRoleRepository
{
    Task<List<Role>> GetRolesAsync(string? search = null,
        bool? isActive = null, CancellationToken cancellationToken = default);

    Task<Role?> GetRoleByIdAsync(Guid id,CancellationToken cancellationToken = default);

    Task<Role?> GetRoleForUpdateAsync(Guid id,CancellationToken cancellationToken = default);

    Task<bool> RoleCodeExistsAsync(string code,Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task AddRoleAsync(Role role,CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task<Role?> GetRoleWithPermissionsForUpdateAsync(
    Guid id,
    CancellationToken cancellationToken = default);

Task AddRolePermissionAsync(
    RolePermission rolePermission,
    CancellationToken cancellationToken = default);

void RemoveRolePermission(RolePermission rolePermission);
}
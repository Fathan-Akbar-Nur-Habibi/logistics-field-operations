using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Permissions;
public interface IPermissionRepository
{
    Task<List<Permission>> GetPermissionsAsync(string? search = null,string? module = null,CancellationToken cancellationToken = default);
    Task<Permission?> GetPermissionByIdAsync(Guid id,CancellationToken cancellationToken = default);
    Task<Permission?> GetPermissionForUpdateAsync(Guid id,CancellationToken cancellationToken = default);
    Task<bool> PermissionCodeExistsAsync(string code,Guid? excludeId = null,CancellationToken cancellationToken = default);
    Task AddPermissionAsync(Permission permission,CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}

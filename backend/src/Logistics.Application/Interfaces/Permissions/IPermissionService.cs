using Logistics.Application.DTOs.Permissions;

namespace Logistics.Application.Interfaces.Permissions;

public interface IPermissionService
{
    Task<List<PermissionResponseDto>> GetPermissionsAsync(string? search = null,
        string? module = null,
        CancellationToken cancellationToken = default);

    Task<PermissionResponseDto?> GetPermissionByIdAsync(Guid id,
        CancellationToken cancellationToken = default);

    Task<PermissionResponseDto> CreatePermissionAsync(CreatePermissionRequest request,
        CancellationToken cancellationToken = default);

    Task<PermissionResponseDto?> UpdatePermissionAsync(Guid id,UpdatePermissionRequest request,
        CancellationToken cancellationToken = default);
}

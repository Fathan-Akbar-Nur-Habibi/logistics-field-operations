using Logistics.Application.DTOs.Roles;

namespace Logistics.Application.Interfaces.Roles;
public interface IRoleService
{
    Task<List<RoleResponseDto>> GetRolesAsync(string? search = null,bool? isActive = null,
        CancellationToken cancellationToken = default);

    Task<RoleResponseDto?> GetRoleByIdAsync(Guid id,
        CancellationToken cancellationToken = default);

    Task<RoleResponseDto> CreateRoleAsync(CreateRoleRequest request,
        CancellationToken cancellationToken = default);

    Task<RoleResponseDto?> UpdateRoleAsync(Guid id,UpdateRoleRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> SetRoleActiveStatusAsync(Guid id, bool isActive,
        CancellationToken cancellationToken = default);
}

using Logistics.Application.DTOs.Roles;
using Logistics.Application.Interfaces.Roles;
using Logistics.Domain.Entities;

namespace Logistics.Application.Services.Roles;

public class RoleService : IRoleService
{
    private readonly IRoleRepository _roleRepository;
    public RoleService(IRoleRepository roleRepository)
    {
        _roleRepository = roleRepository;
    }

    public async Task<List<RoleResponseDto>> GetRolesAsync(
        string? search = null,
        bool? isActive = null,
        CancellationToken cancellationToken = default)
    {
        var roles = await _roleRepository.GetRolesAsync(
            search,
            isActive,
            cancellationToken);

        return roles.Select(MapToResponse).ToList();
    }

    public async Task<RoleResponseDto?> GetRoleByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var role = await _roleRepository.GetRoleByIdAsync(
            id,
            cancellationToken);

        return role == null ? null : MapToResponse(role);
    }

    public async Task<RoleResponseDto> CreateRoleAsync(
        CreateRoleRequest request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code.Trim().ToUpperInvariant();

        if (await _roleRepository.RoleCodeExistsAsync(
            code,
            cancellationToken: cancellationToken))
        {
            throw new InvalidOperationException(
                $"Role code '{code}' already exists.");
        }

        var role = new Role
        {
            Id = Guid.NewGuid(),
            Code = code,
            Name = request.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description)
                ? null
                : request.Description.Trim(),
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow
        };

        await _roleRepository.AddRoleAsync(role, cancellationToken);
        await _roleRepository.SaveChangesAsync(cancellationToken);

        return MapToResponse(role);
    }

    public async Task<RoleResponseDto?> UpdateRoleAsync(
        Guid id,
        UpdateRoleRequest request,
        CancellationToken cancellationToken = default)
    {
        var role = await _roleRepository.GetRoleForUpdateAsync(
            id,
            cancellationToken);

        if (role == null)
            return null;

        role.Name = request.Name.Trim();

        role.Description = string.IsNullOrWhiteSpace(request.Description)
            ? null
            : request.Description.Trim();

        role.UpdatedAt = DateTimeOffset.UtcNow;

        await _roleRepository.SaveChangesAsync(cancellationToken);

        return MapToResponse(role);
    }

    public async Task<bool> SetRoleActiveStatusAsync(
        Guid id,
        bool isActive,
        CancellationToken cancellationToken = default)
    {
        var role = await _roleRepository.GetRoleForUpdateAsync(
            id,
            cancellationToken);

        if (role == null)
            return false;

        if (!isActive &&
            string.Equals(
                role.Code,
                "SUPER_ADMIN",
                StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "The SUPER_ADMIN role cannot be deactivated.");
        }

        role.IsActive = isActive;
        role.UpdatedAt = DateTimeOffset.UtcNow;

        await _roleRepository.SaveChangesAsync(cancellationToken);

        return true;
    }

    private static RoleResponseDto MapToResponse(Role role)
    {
        return new RoleResponseDto
        {
            Id = role.Id,
            Code = role.Code,
            Name = role.Name,
            Description = role.Description,
            IsActive = role.IsActive,
            CreatedAt = role.CreatedAt,
            UserCount = role.UserRoles.Count,
            Permissions = role.RolePermissions
                .Select(x => new RolePermissionDto
                {
                    Id = x.Permission.Id,
                    Code = x.Permission.Code,
                    Name = x.Permission.Name,
                    Description = x.Permission.Description
                })
                .ToList()
        };
    }
}

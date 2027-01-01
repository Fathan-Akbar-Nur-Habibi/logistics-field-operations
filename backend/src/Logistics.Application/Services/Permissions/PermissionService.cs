using Logistics.Application.DTOs.Permissions;
using Logistics.Application.Interfaces.Permissions;
using Logistics.Domain.Entities;

namespace Logistics.Application.Services.Permissions;

public class PermissionService : IPermissionService
{
    private readonly IPermissionRepository _permissionRepository;
    public PermissionService(IPermissionRepository permissionRepository)
    {
        _permissionRepository = permissionRepository;
    }

    public async Task<List<PermissionResponseDto>> GetPermissionsAsync(
        string? search = null,
        string? module = null,
        CancellationToken cancellationToken = default)
    {
        var permissions = await _permissionRepository.GetPermissionsAsync(
            search,
            module,
            cancellationToken);

        return permissions.Select(MapToResponse).ToList();
    }

    public async Task<PermissionResponseDto?> GetPermissionByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var permission = await _permissionRepository.GetPermissionByIdAsync(
            id,
            cancellationToken);

        return permission == null ? null : MapToResponse(permission);
    }

    public async Task<PermissionResponseDto> CreatePermissionAsync(
        CreatePermissionRequest request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code.Trim().ToUpperInvariant();

        if (await _permissionRepository.PermissionCodeExistsAsync(
            code,
            cancellationToken: cancellationToken))
        {
            throw new InvalidOperationException(
                $"Permission code '{code}' already exists.");
        }

        var permission = new Permission
        {
            Id = Guid.NewGuid(),
            Code = code,
            Name = request.Name.Trim(),
            Module = request.Module.Trim().ToUpperInvariant(),
            Description = string.IsNullOrWhiteSpace(request.Description)
                ? null
                : request.Description.Trim(),
            CreatedAt = DateTimeOffset.UtcNow
        };

        await _permissionRepository.AddPermissionAsync(
            permission,
            cancellationToken);

        await _permissionRepository.SaveChangesAsync(cancellationToken);

        return MapToResponse(permission);
    }

    public async Task<PermissionResponseDto?> UpdatePermissionAsync(
        Guid id,
        UpdatePermissionRequest request,
        CancellationToken cancellationToken = default)
    {
        var permission =
            await _permissionRepository.GetPermissionForUpdateAsync(
                id,
                cancellationToken);

        if (permission == null)
            return null;

        permission.Name = request.Name.Trim();
        permission.Module = request.Module.Trim().ToUpperInvariant();
        permission.Description = string.IsNullOrWhiteSpace(request.Description)
            ? null
            : request.Description.Trim();

        permission.UpdatedAt = DateTimeOffset.UtcNow;
        await _permissionRepository.SaveChangesAsync(cancellationToken);
        return MapToResponse(permission);
    }

    private static PermissionResponseDto MapToResponse(Permission permission)
    {
        return new PermissionResponseDto
        {
            Id = permission.Id,
            Code = permission.Code,
            Name = permission.Name,
            Module = permission.Module,
            Description = permission.Description,
            CreatedAt = permission.CreatedAt,
            RoleCount = permission.RolePermissions.Count
        };
    }
}

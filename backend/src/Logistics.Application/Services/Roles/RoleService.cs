using Logistics.Application.DTOs.Roles;
using Logistics.Application.Interfaces.Roles;
using Logistics.Application.Interfaces.Users;
using Logistics.Domain.Entities;
using Logistics.Application.Interfaces.Permissions;

namespace Logistics.Application.Services.Roles;

public class RoleService : IRoleService
{
    private readonly IRoleRepository _roleRepository;
    private readonly IUserRepository _userRepository;
    private readonly IPermissionRepository _permissionRepository;
    public RoleService(
    IRoleRepository roleRepository,
    IUserRepository userRepository,
    IPermissionRepository permissionRepository)
    {
        _roleRepository = roleRepository;
        _userRepository = userRepository;
        _permissionRepository = permissionRepository;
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

    public async Task<UserRoleAssignmentDto?> AssignRoleToUserAsync(
        Guid userId,
        Guid roleId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty || roleId == Guid.Empty)
            throw new ArgumentException("User ID and Role ID must be valid.");

        var user = await _userRepository.GetUserForUpdateAsync(
            userId,
            cancellationToken);

        if (user == null)
            return null;

        if (!user.IsActive)
            throw new InvalidOperationException(
                "Cannot assign a role to an inactive user.");

        var role = await _roleRepository.GetRoleByIdAsync(
            roleId,
            cancellationToken);

        if (role == null)
            throw new InvalidOperationException("Role not found.");

        if (!role.IsActive)
            throw new InvalidOperationException(
                "Cannot assign an inactive role.");

        if (user.UserRoles.Any(x => x.RoleId == roleId))
            throw new InvalidOperationException(
                "This role is already assigned to the user.");

        var userRole = new UserRole
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            RoleId = roleId,
            User = user,
            Role = role,
            AssignedAt = DateTimeOffset.UtcNow,
            CreatedAt = DateTimeOffset.UtcNow
        };

        await _userRepository.AddUserRoleAsync(
            userRole,
            cancellationToken);

        await _userRepository.SaveChangesAsync(cancellationToken);

        user.UserRoles.Add(userRole);

        return MapToUserRoleAssignment(user);
    }

    public async Task<UserRoleAssignmentDto?> RemoveRoleFromUserAsync(
        Guid userId,
        Guid roleId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty || roleId == Guid.Empty)
            throw new ArgumentException("User ID and Role ID must be valid.");

        var user = await _userRepository.GetUserForUpdateAsync(
            userId,
            cancellationToken);

        if (user == null)
            return null;

        var userRole = user.UserRoles
            .FirstOrDefault(x => x.RoleId == roleId);

        if (userRole == null)
            throw new InvalidOperationException(
                "This role is not assigned to the user.");

        var isSuperAdmin = string.Equals(
            userRole.Role.Code,
            "SUPER_ADMIN",
            StringComparison.OrdinalIgnoreCase);

        if (isSuperAdmin && user.IsActive)
        {
            var activeSuperAdminCount =
                await _userRepository.CountActiveUsersWithRoleAsync(
                    roleId,
                    cancellationToken);

            if (activeSuperAdminCount <= 1)
            {
                throw new InvalidOperationException(
                    "Cannot remove the last active SUPER_ADMIN role.");
            }
        }

        _userRepository.RemoveUserRole(userRole);

        await _userRepository.SaveChangesAsync(cancellationToken);

        user.UserRoles.Remove(userRole);

        return MapToUserRoleAssignment(user);
    }
    public async Task<RolePermissionAssignmentDto?> AssignPermissionToRoleAsync(
    Guid roleId,
    Guid permissionId,
    CancellationToken cancellationToken = default)
    {
        if (roleId == Guid.Empty || permissionId == Guid.Empty)
            throw new ArgumentException(
                "Role ID and Permission ID must be valid.");

        var role = await _roleRepository.GetRoleWithPermissionsForUpdateAsync(
            roleId,
            cancellationToken);

        if (role == null)
            return null;

        if (!role.IsActive)
            throw new InvalidOperationException(
                "Cannot assign permission to an inactive role.");

        var permission = await _permissionRepository.GetPermissionByIdAsync(
            permissionId,
            cancellationToken);

        if (permission == null)
            throw new InvalidOperationException("Permission was not found.");

        if (role.RolePermissions.Any(x => x.PermissionId == permissionId))
            throw new InvalidOperationException(
                "This permission is already assigned to the role.");

        var rolePermission = new RolePermission
        {
            Id = Guid.NewGuid(),
            RoleId = roleId,
            PermissionId = permissionId,
            //Role = role,
            //Permission = permission,
            CreatedAt = DateTimeOffset.UtcNow
        };

        await _roleRepository.AddRolePermissionAsync(
            rolePermission,
            cancellationToken);

        await _roleRepository.SaveChangesAsync(cancellationToken);

        role.RolePermissions.Add(rolePermission);

        return MapToRolePermissionAssignment(role);
    }

    public async Task<RolePermissionAssignmentDto?> RemovePermissionFromRoleAsync(
        Guid roleId,
        Guid permissionId,
        CancellationToken cancellationToken = default)
    {
        if (roleId == Guid.Empty || permissionId == Guid.Empty)
            throw new ArgumentException(
                "Role ID and Permission ID must be valid.");

        var role = await _roleRepository.GetRoleWithPermissionsForUpdateAsync(
            roleId,
            cancellationToken);

        if (role == null)
            return null;

        var rolePermission = role.RolePermissions
            .FirstOrDefault(x => x.PermissionId == permissionId);

        if (rolePermission == null)
            throw new InvalidOperationException(
                "This permission is not assigned to the role.");

        if (string.Equals(
            role.Code,
            "SUPER_ADMIN",
            StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Permissions cannot be removed from the SUPER_ADMIN role.");
        }

        _roleRepository.RemoveRolePermission(rolePermission);

        await _roleRepository.SaveChangesAsync(cancellationToken);

        role.RolePermissions.Remove(rolePermission);

        return MapToRolePermissionAssignment(role);
    }

    private static UserRoleAssignmentDto MapToUserRoleAssignment(User user)
    {
        return new UserRoleAssignmentDto
        {
            UserId = user.Id,
            Username = user.Username,
            FullName = user.FullName,
            Roles = user.UserRoles
                .Select(x => new global::Logistics.Application.DTOs.Roles.UserRoleDto
                {
                    Id = x.Id,
                    RoleId = x.RoleId,
                    Code = x.Role.Code,
                    Name = x.Role.Name,
                    AssignedAt = x.AssignedAt
                })
                .ToList()
        };
    }
    private static RolePermissionAssignmentDto
        MapToRolePermissionAssignment(Role role)
    {
        return new RolePermissionAssignmentDto
        {
            RoleId = role.Id,
            RoleCode = role.Code,
            RoleName = role.Name,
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

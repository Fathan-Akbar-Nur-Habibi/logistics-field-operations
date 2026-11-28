
using Microsoft.AspNetCore.Authorization;

namespace Logistics.API.Authorization;

public sealed class PermissionRequirement : IAuthorizationRequirement
{
    public string PermissionCode { get; }

    public PermissionRequirement(string permissionCode)
    {
        if (string.IsNullOrWhiteSpace(permissionCode))
        {
            throw new ArgumentException("The permission code cannot be empty.",nameof(permissionCode));
        }

        PermissionCode = permissionCode;
    }
}

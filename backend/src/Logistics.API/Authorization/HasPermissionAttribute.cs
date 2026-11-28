using Microsoft.AspNetCore.Authorization;

namespace Logistics.API.Authorization;

public sealed class HasPermissionAttribute : AuthorizeAttribute
{
    private const string PolicyPrefix = "Permission:";

    public HasPermissionAttribute(string permissionCode)
    {
        if (string.IsNullOrWhiteSpace(permissionCode))
        {
            throw new ArgumentException("The permission code cannot be empty.",nameof(permissionCode));
        }

        Policy = $"{PolicyPrefix}{permissionCode}";
    }
}

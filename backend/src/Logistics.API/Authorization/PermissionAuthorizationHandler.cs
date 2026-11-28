using Microsoft.AspNetCore.Authorization;

namespace Logistics.API.Authorization;

public sealed class PermissionAuthorizationHandler: AuthorizationHandler<PermissionRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context,PermissionRequirement requirement)
    {
        var hasPermission = context.User.FindAll("permission")
            .Any(claim => string.Equals(claim.Value, requirement.PermissionCode,
                    StringComparison.OrdinalIgnoreCase));

        if (hasPermission)
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }
}

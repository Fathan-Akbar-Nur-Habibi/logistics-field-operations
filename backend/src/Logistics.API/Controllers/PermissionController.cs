using Logistics.API.Authorization;
using Logistics.Application.DTOs.Permissions;
using Logistics.Application.Interfaces.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/permissions")]
[Authorize]
public class PermissionController : ControllerBase
{
    private readonly IPermissionService _permissionService;
    private readonly ILogger<PermissionController> _logger;

    public PermissionController(
        IPermissionService permissionService,
        ILogger<PermissionController> logger)
    {
        _permissionService = permissionService;
        _logger = logger;
    }

    [HttpGet]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetPermissions(
        [FromQuery] string? search,
        [FromQuery] string? module,
        CancellationToken cancellationToken)
    {
        var result = await _permissionService.GetPermissionsAsync(
            search,
            module,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetPermissionById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _permissionService.GetPermissionByIdAsync(
            id,
            cancellationToken);

        if (result == null)
        {
            return NotFound(new
            {
                message = "Permission was not found."
            });
        }

        return Ok(result);
    }

    [HttpPost]
    [HasPermission("USER_ACCESS.MANAGE_PERMISSION")]
    public async Task<IActionResult> CreatePermission(
        [FromBody] CreatePermissionRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _permissionService.CreatePermissionAsync(
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetPermissionById),
                new { id = result.Id },
                result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while creating Permission.");

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while creating Permission."
            });
        }
    }

    [HttpPut("{id:guid}")]
    [HasPermission("USER_ACCESS.MANAGE_PERMISSION")]
    public async Task<IActionResult> UpdatePermission(
        Guid id,
        [FromBody] UpdatePermissionRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _permissionService.UpdatePermissionAsync(
                id,
                request,
                cancellationToken);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Permission was not found."
                });
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while updating Permission {PermissionId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while updating Permission."
            });
        }
    }
}

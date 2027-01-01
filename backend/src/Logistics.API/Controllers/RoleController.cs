using Logistics.API.Authorization;
using Logistics.Application.DTOs.Roles;
using Logistics.Application.Interfaces.Roles;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/roles")]
[Authorize]
public class RoleController : ControllerBase
{
    private readonly IRoleService _roleService;
    private readonly ILogger<RoleController> _logger;

    public RoleController(
        IRoleService roleService,
        ILogger<RoleController> logger)
    {
        _roleService = roleService;
        _logger = logger;
    }

    [HttpGet]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetRoles(
        [FromQuery] string? search,
        [FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        var result = await _roleService.GetRolesAsync(
            search,
            isActive,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetRoleById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _roleService.GetRoleByIdAsync(
            id,
            cancellationToken);

        if (result == null)
        {
            return NotFound(new
            {
                message = "Role was not found."
            });
        }

        return Ok(result);
    }

    [HttpPost]
    [HasPermission("USER_ACCESS.CREATE")]
    public async Task<IActionResult> CreateRole(
        [FromBody] CreateRoleRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _roleService.CreateRoleAsync(
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetRoleById),
                new { id = result.Id },
                result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while creating Role.");

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while creating Role."
            });
        }
    }

    [HttpPut("{id:guid}")]
    [HasPermission("USER_ACCESS.UPDATE")]
    public async Task<IActionResult> UpdateRole(
        Guid id,
        [FromBody] UpdateRoleRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _roleService.UpdateRoleAsync(
                id,
                request,
                cancellationToken);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Role was not found."
                });
            }

            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while updating Role {RoleId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while updating Role."
            });
        }
    }

    [HttpPatch("{id:guid}/status")]
    [HasPermission("USER_ACCESS.DELETE")]
    public async Task<IActionResult> SetRoleActiveStatus(
        Guid id,
        [FromBody] SetRoleStatusRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _roleService.SetRoleActiveStatusAsync(
                id,
                request.IsActive,
                cancellationToken);

            if (!result)
            {
                return NotFound(new
                {
                    message = "Role was not found."
                });
            }

            return Ok(new
            {
                message = "Role status updated successfully."
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while updating Role status {RoleId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while updating Role status."
            });
        }
    }
}

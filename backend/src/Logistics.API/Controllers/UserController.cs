using Logistics.API.Authorization;
using Logistics.Application.DTOs.Users;
using Logistics.Application.Interfaces.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly ILogger<UserController> _logger;

    public UserController(
        IUserService userService,
        ILogger<UserController> logger)
    {
        _userService = userService;
        _logger = logger;
    }

    [HttpGet]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] string? search,
        [FromQuery] bool? isActive,
        [FromQuery] Guid? roleId,
        CancellationToken cancellationToken)
    {
        var result = await _userService.GetUsersAsync(
            search,
            isActive,
            roleId,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [HasPermission("USER_ACCESS.VIEW")]
    public async Task<IActionResult> GetUserById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _userService.GetUserByIdAsync(
            id,
            cancellationToken);

        if (result == null)
        {
            return NotFound(new
            {
                message = "User was not found."
            });
        }

        return Ok(result);
    }

    [HttpPost]
    [HasPermission("USER_ACCESS.CREATE")]
    public async Task<IActionResult> CreateUser(
        [FromBody] CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _userService.CreateUserAsync(
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetUserById),
                new { id = result.Id },
                result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while creating User.");

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while creating User."
            });
        }
    }

    [HttpPut("{id:guid}")]
    [HasPermission("USER_ACCESS.UPDATE")]
    public async Task<IActionResult> UpdateUser(
        Guid id,
        [FromBody] UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _userService.UpdateUserAsync(
                id,
                request,
                cancellationToken);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "User was not found."
                });
            }

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while updating User {UserId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while updating User."
            });
        }
    }

    [HttpPatch("{id:guid}/status")]
    [HasPermission("USER_ACCESS.DELETE")]
    public async Task<IActionResult> SetUserActiveStatus(
        Guid id,
        [FromBody] SetUserStatusRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var existingUser = await _userService.GetUserByIdAsync(
                id,
                cancellationToken);

            if (existingUser == null)
            {
                return NotFound(new
                {
                    message = "User was not found."
                });
            }

            if (!request.IsActive &&
                existingUser.Roles.Any(x => x.Code == "SUPER_ADMIN"))
            {
                return BadRequest(new
                {
                    message = "SUPER_ADMIN accounts cannot be deactivated through this endpoint."
                });
            }

            var result = await _userService.SetUserActiveStatusAsync(
                id,
                request.IsActive,
                cancellationToken);

            return result
                ? Ok(new { message = "User status updated successfully." })
                : NotFound(new { message = "User was not found." });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while updating User status {UserId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while updating User status."
            });
        }
    }

    [HttpPatch("{id:guid}/reset-password")]
    [HasPermission("USER_ACCESS.UPDATE")]
    public async Task<IActionResult> ResetPassword(
        Guid id,
        [FromBody] ResetPasswordRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _userService.ResetPasswordAsync(
                id,
                request.NewPassword,
                cancellationToken);

            if (!result)
            {
                return NotFound(new
                {
                    message = "User was not found."
                });
            }

            return Ok(new
            {
                message = "User password has been reset successfully."
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error while resetting password for User {UserId}.",
                id);

            return StatusCode(500, new
            {
                message = "An unexpected error occurred while resetting password."
            });
        }
    }
}

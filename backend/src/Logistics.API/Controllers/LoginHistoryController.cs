using Logistics.API.Authorization;
using Logistics.Application.DTOs.UserActivity;
using Logistics.Application.Interfaces.UserActivity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/login-history")]
[Authorize]
public class LoginHistoryController : ControllerBase
{
    private readonly ILoginHistoryService _loginHistoryService;

    public LoginHistoryController(
        ILoginHistoryService loginHistoryService)
    {
        _loginHistoryService = loginHistoryService;
    }

    [HttpGet]
    [HasPermission("USER_ACCESS.VIEW")]
    [ProducesResponseType(
        typeof(LoginHistoryListResponse),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetLoginHistories(
        [FromQuery] LoginHistoryFilterRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _loginHistoryService.GetLoginHistoriesAsync(
                request,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpGet("{id:guid}")]
    [HasPermission("USER_ACCESS.VIEW")]
    [ProducesResponseType(typeof(LoginHistoryResponseDto),StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetLoginHistoryById(Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var result =
                await _loginHistoryService.GetLoginHistoryByIdAsync(
                    id,
                    cancellationToken);

            if (result is null)
            {
                return NotFound(new
                {
                    message = "Login history not found."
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
    }

}

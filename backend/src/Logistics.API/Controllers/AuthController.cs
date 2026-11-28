using Logistics.Application.DTOs.Auth;
using Logistics.Application.Interfaces.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResult), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(AuthResult), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request,CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var userAgent = Request.Headers["User-Agent"].ToString();
        var result = await _authService.LoginAsync(request,ipAddress,userAgent,cancellationToken);
        if (!result.IsSuccess)
        {
            return Unauthorized(result);
        }
        return Ok(result);
    }
    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult GetCurrentUser()
    {
        var userId = User.FindFirstValue("sub");
        var username = User.FindFirstValue("username");
        var email = User.FindFirstValue("email");
        var fullName = User.FindFirstValue("name");
        var roles = User.FindAll("role").Select(x => x.Value).ToList();
        var permissions = User.FindAll("permission").Select(x => x.Value).ToList();
        return Ok(new
        {
            isSuccess = true,
            message = "User profile retrieved successfully.",
            data = new
        {
            id = userId,username,email,
            fullName,roles,permissions
        }
    });
    }
}

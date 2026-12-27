using System.Security.Claims;
using Logistics.Application.DTOs.Logistics.MaterialRequest;
using Logistics.Application.Interfaces.Logistics;
using Logistics.API.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers.Logistics;

[ApiController]
[Route("api/logistics/material-requests")]
[Authorize]
public class MaterialRequestController : ControllerBase
{
    private readonly IMaterialRequestService _materialRequestService;

    public MaterialRequestController(
        IMaterialRequestService materialRequestService)
    {
        _materialRequestService = materialRequestService;
    }

    // GET: api/logistics/material-requests
    [HttpGet]
    [HasPermission("LOGISTICS.VIEW")]
    [ProducesResponseType(typeof(List<MaterialRequestResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMaterialRequests(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] Guid? requestingLocationId,
        [FromQuery] Guid? destinationLocationId,
        [FromQuery] DateTimeOffset? requestDateFrom,
        [FromQuery] DateTimeOffset? requestDateTo,
        CancellationToken cancellationToken)
    {
        try
        {
            var result =
                await _materialRequestService.GetMaterialRequestsAsync(
                    search,
                    status,
                    priority,
                    requestingLocationId,
                    destinationLocationId,
                    requestDateFrom,
                    requestDateTo,
                    cancellationToken
                );

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET: api/logistics/material-requests/{id}
    [HttpGet("{id:guid}")]
    [HasPermission("LOGISTICS.VIEW")]
    [ProducesResponseType(typeof(MaterialRequestResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetMaterialRequestById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result =
            await _materialRequestService.GetMaterialRequestByIdAsync(
                id,
                cancellationToken
            );

        if (result == null)
        {
            return NotFound(new
            {
                message = $"Material request with ID '{id}' was not found."
            });
        }

        return Ok(result);
    }

    // POST: api/logistics/material-requests
    [HttpPost]
    [HasPermission("LOGISTICS.CREATE")]
    [ProducesResponseType(typeof(MaterialRequestResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateMaterialRequest(
        [FromBody] CreateMaterialRequestRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var requestedByUserId = GetCurrentUserId();

            var result =
                await _materialRequestService.CreateMaterialRequestAsync(
                    request,
                    requestedByUserId,
                    cancellationToken
                );

            return CreatedAtAction(
                nameof(GetMaterialRequestById),
                new { id = result.Id },
                result
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // PUT: api/logistics/material-requests/{id}
    [HttpPut("{id:guid}")]
    [HasPermission("LOGISTICS.UPDATE")]
    [ProducesResponseType(typeof(MaterialRequestResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateMaterialRequest(
        Guid id,
        [FromBody] UpdateMaterialRequestRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result =
                await _materialRequestService.UpdateMaterialRequestAsync(
                    id,
                    request,
                    cancellationToken
                );

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // PATCH: api/logistics/material-requests/{id}/approve
    [HttpPatch("{id:guid}/approve")]
    [HasPermission("LOGISTICS.UPDATE")]
    [ProducesResponseType(typeof(MaterialRequestResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ApproveMaterialRequest(
        Guid id,
        [FromBody] ApproveMaterialRequestRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var approvedByUserId = GetCurrentUserId();

            var result =
                await _materialRequestService.ApproveMaterialRequestAsync(
                    id,
                    request,
                    approvedByUserId,
                    cancellationToken
                );

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // PATCH: api/logistics/material-requests/{id}/status
    [HttpPatch("{id:guid}/status")]
    [HasPermission("LOGISTICS.UPDATE")]
    [ProducesResponseType(typeof(MaterialRequestResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateMaterialRequestStatus(
        Guid id,
        [FromBody] UpdateMaterialRequestStatusRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result =
                await _materialRequestService.UpdateMaterialRequestStatusAsync(
                    id,
                    request,
                    cancellationToken
                );

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    private Guid? GetCurrentUserId()
    {
        var userId =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??
            User.FindFirstValue("sub");

        return Guid.TryParse(userId, out var parsedUserId)
            ? parsedUserId
            : null;
    }
}
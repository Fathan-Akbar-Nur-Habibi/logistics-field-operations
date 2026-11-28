using Logistics.API.Authorization;
using Logistics.Application.DTOs.Crew.Shift;
using Logistics.Application.Interfaces.Crew;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistics.API.Controllers;

[ApiController]
[Route("api/crew/shifts")]
[Authorize]
public class ShiftController : ControllerBase
{
    private readonly IShiftService _service;
    private readonly ILogger<ShiftController> _logger;

    public ShiftController(IShiftService service,ILogger<ShiftController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet]
    [HasPermission("CREW.VIEW")]
    public async Task<IActionResult> GetShifts([FromQuery] string? search,[FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.GetShiftsAsync(search,isActive,cancellationToken);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving shifts.");

            return StatusCode(
                StatusCodes.Status500InternalServerError,
                new
                {
                    message = "An error occurred while retrieving shifts."
                });
        }
    }
    [HttpGet("{id:guid}")]
    [HasPermission("CREW.VIEW")]
    public async Task<IActionResult> GetShiftById(Guid id,CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.GetShiftByIdAsync(id,cancellationToken);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Data shift Not Found."
                });
            }

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving shift {ShiftId}.", id);

            return StatusCode(StatusCodes.Status500InternalServerError,
                new
                {
                    message = "An error occurred while retrieving shift details."
                });
        }
    }

    [HttpPost]
    [HasPermission("CREW.CREATE")]
    public async Task<IActionResult> CreateShift([FromBody] CreateShiftRequest request,CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.CreateShiftAsync(request,cancellationToken);

            return CreatedAtAction(nameof(GetShiftById),new { id = result.Id },result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating shift.");

            return StatusCode(StatusCodes.Status500InternalServerError,
                new
                {
                    message = "An error occurred while creating the shift."
                });
        }
    }

    [HttpPut("{id:guid}")]
    [HasPermission("CREW.UPDATE")]
    public async Task<IActionResult> UpdateShift(Guid id,[FromBody] UpdateShiftRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.UpdateShiftAsync(id,request,cancellationToken);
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
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating shift {ShiftId}.", id);

            return StatusCode(StatusCodes.Status500InternalServerError,
                new
                {
                    message = "An error occurred while updating the shift."
                });
        }
    }
}

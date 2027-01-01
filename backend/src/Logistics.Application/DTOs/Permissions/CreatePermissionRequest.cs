using System.ComponentModel.DataAnnotations;

namespace Logistics.Application.DTOs.Permissions;

public class CreatePermissionRequest
{
    [Required]
    [StringLength(50, MinimumLength = 3)]
    [RegularExpression(
        @"^[A-Z][A-Z0-9_]*(\.[A-Z][A-Z0-9_]*)+$",
        ErrorMessage = "Permission code must use uppercase module.action format.")]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Module { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Description { get; set; }
}
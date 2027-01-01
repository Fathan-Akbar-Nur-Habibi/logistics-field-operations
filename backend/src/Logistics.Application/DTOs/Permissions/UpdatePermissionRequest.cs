using System.ComponentModel.DataAnnotations;

namespace Logistics.Application.DTOs.Permissions;

public class UpdatePermissionRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Module { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }
}
using System.ComponentModel.DataAnnotations;
namespace Logistics.Application.DTOs.Roles;
public class CreateRoleRequest
{
    [Required]
    [StringLength(30, MinimumLength = 3)]
    [RegularExpression(
        @"^[A-Z][A-Z0-9_]*$",
        ErrorMessage = "Role code must contain uppercase letters, numbers, and underscores only.")]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }
}
using System.ComponentModel.DataAnnotations;

namespace Logistics.Application.DTOs.Users;

public class ResetPasswordRequest
{
    [Required]
    [StringLength(100, MinimumLength = 8)]
    public string NewPassword { get; set; } = string.Empty;
}
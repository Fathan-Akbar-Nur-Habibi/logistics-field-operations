using System.ComponentModel.DataAnnotations;

namespace Logistics.Application.DTOs.Auth;
public class LoginRequest
{
    [Required(ErrorMessage = "username or email is required.")]
    [StringLength(150)]
    public string UsernameOrEmail {get; set;} = string.Empty;
    
    [Required(ErrorMessage = "password is required.")]
    [StringLength(128, MinimumLength = 1)]
    public string Password {get; set;} = string.Empty;
}
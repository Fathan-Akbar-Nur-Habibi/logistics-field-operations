namespace Logistics.Application.DTOs.Auth;

public class AuthResult
{
    public bool IsSuccess { get; set; }

    public string Message { get; set; } = string.Empty;

    public LoginResponse? Data { get; set; }

    public static AuthResult Success(LoginResponse response)
    {
        return new AuthResult
        {
            IsSuccess = true,
            Message = "Login successful.",
            Data = response
        };
    }

    public static AuthResult Failed(string message)
    {
        return new AuthResult
        {
            IsSuccess = false,
            Message = message
        };
    }
}

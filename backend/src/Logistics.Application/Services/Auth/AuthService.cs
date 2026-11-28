using Logistics.Application.DTOs.Auth;
using Logistics.Application.Interfaces.Auth;
using Logistics.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace Logistics.Application.Services.Auth;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _authRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;

    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockoutDuration =TimeSpan.FromMinutes(15);

    public AuthService(IAuthRepository authRepository,IPasswordHasher<User> passwordHasher,IJwtTokenService jwtTokenService)
    {
        _authRepository = authRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResult> LoginAsync(LoginRequest request,string? ipAddress,
        string? userAgent,CancellationToken cancellationToken = default)
    {
        var identifier = request.UsernameOrEmail.Trim();
        var historyUsername = identifier.Length > 50 ? identifier[..50]: identifier;
        var user = await _authRepository.GetUserByUsernameOrEmailAsync(identifier,cancellationToken);

        if (user == null)
        {
            await RecordLoginHistoryAsync(
                null,
                historyUsername,
                false,
                "User not found.",
                ipAddress,
                userAgent,
                cancellationToken);

            return AuthResult.Failed("Invalid username/email or password.");
        }

        if (!user.IsActive)
        {
            await RecordLoginHistoryAsync(
                user.Id,
                historyUsername,
                false,
                "Account is inactive.",
                ipAddress,
                userAgent,
                cancellationToken);
            return AuthResult.Failed("Invalid username/email or password.");
        }

        var now = DateTimeOffset.UtcNow;
        if (user.LockoutEnd.HasValue &&user.LockoutEnd.Value > now)
        {
            await RecordLoginHistoryAsync(
                user.Id,
                historyUsername,
                false,
                "Account is temporarily locked.",
                ipAddress,
                userAgent,
                cancellationToken);
            return AuthResult.Failed("Invalid username/email or password.");
        }

        if (user.LockoutEnd.HasValue &&
            user.LockoutEnd.Value <= now)
        {
            user.FailedLoginAttempts = 0;
            user.LockoutEnd = null;
        }

        var verificationResult = _passwordHasher.VerifyHashedPassword(user,user.PasswordHash,request.Password);
        if (verificationResult == PasswordVerificationResult.Failed)
        {
            user.FailedLoginAttempts++;

            string failureReason = "Invalid password.";

            if (user.FailedLoginAttempts >= MaxFailedAttempts)
            {
                user.LockoutEnd = now.Add(LockoutDuration);
                failureReason = "Account locked after too many failed attempts.";
            }
            await _authRepository.UpdateUserAsync(user,cancellationToken);
            await RecordLoginHistoryAsync(user.Id,historyUsername,false,
                failureReason,ipAddress,userAgent,cancellationToken);
            return AuthResult.Failed("Invalid username/email or password.");
        }

        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        user.LastLoginAt = now;

        if (verificationResult ==
            PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user,request.Password);
        }

        var roles = await _authRepository.GetUserRolesAsync(user.Id,cancellationToken);
        var permissions = await _authRepository.GetUserPermissionsAsync(user.Id,cancellationToken);
        var loginResponse = _jwtTokenService.GenerateToken(user,roles,permissions);
        await _authRepository.UpdateUserAsync(user,cancellationToken);
        await RecordLoginHistoryAsync(user.Id,historyUsername,true,null,ipAddress,userAgent,cancellationToken);
        return AuthResult.Success(loginResponse);
    }

    private async Task RecordLoginHistoryAsync(
        Guid? userId,
        string username,
        bool isSuccessful,
        string? failureReason,
        string? ipAddress,
        string? userAgent,
        CancellationToken cancellationToken)
    {
        var loginHistory = new LoginHistory
        {
            UserId = userId,
            Username = username,
            IsSuccessful = isSuccessful,
            FailureReason = failureReason,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            LoginAt = DateTimeOffset.UtcNow
        };

        await _authRepository.AddLoginHistoryAsync(loginHistory,cancellationToken);
    }
}

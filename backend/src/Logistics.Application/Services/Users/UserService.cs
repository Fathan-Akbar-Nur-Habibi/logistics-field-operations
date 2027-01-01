using Logistics.Application.DTOs.Users;
using Logistics.Application.Interfaces.Users;
using Logistics.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace Logistics.Application.Services.Users;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    public UserService(IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<List<UserResponseDto>> GetUsersAsync(
        string? search = null,
        bool? isActive = null,
        Guid? roleId = null,
        CancellationToken cancellationToken = default)
    {
        var users = await _userRepository.GetUsersAsync(
            search,
            isActive,
            roleId,
            cancellationToken);

        return users.Select(MapToResponse).ToList();
    }

    public async Task<UserResponseDto?> GetUserByIdAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetUserByIdAsync(id,
            cancellationToken);
        return user == null ? null : MapToResponse(user);
    }

    public async Task<UserResponseDto> CreateUserAsync(CreateUserRequest request,
        CancellationToken cancellationToken = default)
    {
        var username = request.Username.Trim();
        var email = request.Email.Trim().ToLowerInvariant();
        var fullName = request.FullName.Trim();

        if (await _userRepository.UsernameExistsAsync(
            username, null, cancellationToken))
        {
            throw new InvalidOperationException(
                "Username already exists.");
        }

        if (await _userRepository.EmailExistsAsync(
            email, null, cancellationToken))
        {
            throw new InvalidOperationException(
                "Email already exists.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = username,
            Email = email,
            FullName = fullName,
            PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber)
                ? null
                : request.PhoneNumber.Trim(),
            IsActive = true,
            FailedLoginAttempts = 0,
            CreatedAt = DateTimeOffset.UtcNow
        };

        user.PasswordHash = _passwordHasher.HashPassword(
            user,
            request.Password);

        await _userRepository.AddUserAsync(
            user,
            cancellationToken);

        await _userRepository.SaveChangesAsync(
            cancellationToken);

        return MapToResponse(user);
    }

    public async Task<UserResponseDto?> UpdateUserAsync(Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetUserForUpdateAsync(
            id,
            cancellationToken);

        if (user == null)
        {
            return null;
        }

        var email = request.Email.Trim().ToLowerInvariant();

        if (await _userRepository.EmailExistsAsync(
            email, id, cancellationToken))
        {
            throw new InvalidOperationException(
                "Email already exists.");
        }

        user.Email = email;
        user.FullName = request.FullName.Trim();
        user.PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber)
            ? null
            : request.PhoneNumber.Trim();

        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _userRepository.SaveChangesAsync(cancellationToken);
        return MapToResponse(user);
    }

    public async Task<bool> SetUserActiveStatusAsync(Guid id,
        bool isActive,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetUserForUpdateAsync(id,cancellationToken);
        if (user == null)
        {
            return false;
        }

        user.IsActive = isActive;
        user.UpdatedAt = DateTimeOffset.UtcNow;

        await _userRepository.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> ResetPasswordAsync(Guid id,string newPassword,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(newPassword) ||
            newPassword.Length < 8 ||
            newPassword.Length > 100)
        {
            throw new ArgumentException(
                "Password must be between 8 and 100 characters.");
        }

        var user = await _userRepository.GetUserForUpdateAsync(
            id,
            cancellationToken);

        if (user == null)
        {
            return false;
        }

        user.PasswordHash = _passwordHasher.HashPassword(user,newPassword);
        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _userRepository.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static UserResponseDto MapToResponse(User user)
    {
        return new UserResponseDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            FullName = user.FullName,
            PhoneNumber = user.PhoneNumber,
            IsActive = user.IsActive,
            LastLoginAt = user.LastLoginAt,
            CreatedAt = user.CreatedAt,

            Roles = user.UserRoles
                .Where(x => x.Role != null)
                .Select(x => new UserRoleDto
                {
                    Id = x.Role.Id,
                    Code = x.Role.Code,
                    Name = x.Role.Name
                })
                .ToList()
        };
    }
}

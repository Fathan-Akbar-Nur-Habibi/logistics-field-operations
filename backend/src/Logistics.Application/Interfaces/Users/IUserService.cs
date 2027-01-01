using Logistics.Application.DTOs.Users;

namespace Logistics.Application.Interfaces.Users;

public interface IUserService
{
    Task<List<UserResponseDto>> GetUsersAsync(string? search = null,
        bool? isActive = null,Guid? roleId = null,
        CancellationToken cancellationToken = default);

    Task<UserResponseDto?> GetUserByIdAsync(Guid id,CancellationToken cancellationToken = default);

    Task<UserResponseDto> CreateUserAsync(CreateUserRequest request,
        CancellationToken cancellationToken = default);

    Task<UserResponseDto?> UpdateUserAsync(Guid id,UpdateUserRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> SetUserActiveStatusAsync(Guid id,bool isActive,
        CancellationToken cancellationToken = default);

    Task<bool> ResetPasswordAsync(Guid id,string newPassword,
        CancellationToken cancellationToken = default);
}
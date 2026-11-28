using Logistics.Application.Interfaces.Auth;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Persistence.Repositories.Auth;

public class AuthRepository : IAuthRepository
{
    private readonly LogisticsDbContext _context;

    public AuthRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetUserByUsernameOrEmailAsync(string usernameOrEmail,
        CancellationToken cancellationToken = default)
    {
        var identifier = usernameOrEmail.Trim().ToLower();

        return await _context.Users.FirstOrDefaultAsync(x => x.Username.ToLower() == identifier ||
                     x.Email.ToLower() == identifier,cancellationToken);
    }

    public async Task<List<string>> GetUserRolesAsync(Guid userId,CancellationToken cancellationToken = default)
    {
        return await _context.UserRoles.Where(x => x.UserId == userId &&
                x.Role.IsActive)
            .Select(x => x.Role.Code)
            .Distinct()
            .ToListAsync(cancellationToken);
    }

    public async Task<List<string>> GetUserPermissionsAsync( Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.RolePermissions
            .Where(x =>
                x.Role.IsActive &&
                x.Role.UserRoles.Any(ur => ur.UserId == userId))
            .Select(x => x.Permission.Code)
            .Distinct()
            .ToListAsync(cancellationToken);
    }

    public async Task AddLoginHistoryAsync(LoginHistory loginHistory,CancellationToken cancellationToken = default)
    {
        await _context.LoginHistories.AddAsync(loginHistory,cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateUserAsync(User user,CancellationToken cancellationToken = default)
    {
        _context.Users.Update(user);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

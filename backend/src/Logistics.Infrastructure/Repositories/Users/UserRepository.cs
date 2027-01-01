using Logistics.Application.Interfaces.Users;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Repositories.Users;

public class UserRepository : IUserRepository
{
    private readonly LogisticsDbContext _context;
    public UserRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<User>> GetUsersAsync(
        string? search = null,
        bool? isActive = null,
        Guid? roleId = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Users
            .AsNoTracking()
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = search.Trim();

            query = query.Where(x =>
                EF.Functions.ILike(x.Username, $"%{keyword}%") ||
                EF.Functions.ILike(x.Email, $"%{keyword}%") ||
                EF.Functions.ILike(x.FullName, $"%{keyword}%"));
        }

        if (isActive.HasValue)
        {
            query = query.Where(x => x.IsActive == isActive.Value);
        }

        if (roleId.HasValue)
        {
            query = query.Where(x =>
                x.UserRoles.Any(ur => ur.RoleId == roleId.Value));
        }

        return await query.OrderBy(x => x.FullName)
            .ToListAsync(cancellationToken);
    }

    public async Task<User?> GetUserByIdAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .AsNoTracking()
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<User?> GetUserForUpdateAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.Role)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<bool> UsernameExistsAsync(string username,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedUsername = username.Trim().ToLower();

        return await _context.Users.AnyAsync(
            x => x.Username.ToLower() == normalizedUsername &&
                 (!excludeId.HasValue || x.Id != excludeId.Value),
            cancellationToken);
    }

    public async Task<bool> EmailExistsAsync(string email,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedEmail = email.Trim().ToLower();
        return await _context.Users.AnyAsync(
            x => x.Email.ToLower() == normalizedEmail &&
                 (!excludeId.HasValue || x.Id != excludeId.Value),
            cancellationToken);
    }
    
    public async Task<int> CountActiveUsersWithRoleAsync(Guid roleId,
    CancellationToken cancellationToken = default)
    {
        return await _context.UserRoles.CountAsync(
            x => x.RoleId == roleId && x.User.IsActive,
            cancellationToken);
    }

    public async Task AddUserAsync(User user,
        CancellationToken cancellationToken = default)
    {
        await _context.Users.AddAsync(user, cancellationToken);
    }

    public async Task SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
    public async Task AddUserRoleAsync(UserRole userRole,CancellationToken cancellationToken = default)
    {
        await _context.UserRoles.AddAsync(userRole,cancellationToken);
    }
    public void RemoveUserRole(UserRole userRole)
    {
        _context.UserRoles.Remove(userRole);
    }
}
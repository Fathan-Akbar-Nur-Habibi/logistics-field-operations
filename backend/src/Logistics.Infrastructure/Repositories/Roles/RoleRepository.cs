using Logistics.Application.Interfaces.Roles;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Repositories.Roles;

public class RoleRepository : IRoleRepository
{
    private readonly LogisticsDbContext _context;

    public RoleRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<Role>> GetRolesAsync(string? search = null,bool? isActive = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Roles
            .AsNoTracking()
            .Include(x => x.UserRoles)
            .Include(x => x.RolePermissions)
                .ThenInclude(x => x.Permission)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = search.Trim();

            query = query.Where(x =>
                EF.Functions.ILike(x.Code, $"%{keyword}%") ||
                EF.Functions.ILike(x.Name, $"%{keyword}%"));
        }

        if (isActive.HasValue)
        {
            query = query.Where(x => x.IsActive == isActive.Value);
        }

        return await query
            .OrderBy(x => x.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<Role?> GetRoleByIdAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Roles
            .AsNoTracking()
            .Include(x => x.UserRoles)
            .Include(x => x.RolePermissions)
                .ThenInclude(x => x.Permission)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<Role?> GetRoleForUpdateAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Roles
            .Include(x => x.UserRoles)
                .ThenInclude(x => x.User)
            .Include(x => x.RolePermissions)
                .ThenInclude(x => x.Permission)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<bool> RoleCodeExistsAsync(string code,Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedCode = code.Trim().ToUpperInvariant();

        var query = _context.Roles
            .AsNoTracking()
            .Where(x => x.Code == normalizedCode);

        if (excludeId.HasValue)
        {
            query = query.Where(x => x.Id != excludeId.Value);
        }

        return await query.AnyAsync(cancellationToken);
    }

    public async Task AddRoleAsync(Role role,
        CancellationToken cancellationToken = default)
    {
        await _context.Roles.AddAsync(role, cancellationToken);
    }
    public async Task<Role?> GetRoleWithPermissionsForUpdateAsync(
    Guid id,
    CancellationToken cancellationToken = default)
{
    return await _context.Roles
        .Include(x => x.RolePermissions)
            .ThenInclude(x => x.Permission)
        .FirstOrDefaultAsync(
            x => x.Id == id,
            cancellationToken);
}

public async Task AddRolePermissionAsync(
    RolePermission rolePermission,
    CancellationToken cancellationToken = default)
{
    await _context.RolePermissions.AddAsync(
        rolePermission,
        cancellationToken);
}

public void RemoveRolePermission(RolePermission rolePermission)
{
    _context.RolePermissions.Remove(rolePermission);
}
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}

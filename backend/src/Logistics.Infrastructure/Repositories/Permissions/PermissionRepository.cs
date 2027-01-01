using Logistics.Application.Interfaces.Permissions;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Repositories.Permissions;

public class PermissionRepository : IPermissionRepository
{
    private readonly LogisticsDbContext _context;

    public PermissionRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<Permission>> GetPermissionsAsync(string? search = null,
        string? module = null,
        CancellationToken cancellationToken = default)
    {
        IQueryable<Permission> query = _context.Permissions
            .AsNoTracking()
            .Include(x => x.RolePermissions);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = $"%{search.Trim()}%";

            query = query.Where(x =>
                EF.Functions.ILike(x.Code, keyword) ||
                EF.Functions.ILike(x.Name, keyword) ||
                (x.Description != null &&
                 EF.Functions.ILike(x.Description, keyword)));
        }

        if (!string.IsNullOrWhiteSpace(module))
        {
            var moduleFilter = module.Trim();

            query = query.Where(x =>
                x.Module == moduleFilter);
        }

        return await query
            .OrderBy(x => x.Module)
            .ThenBy(x => x.Code)
            .ToListAsync(cancellationToken);
    }

    public async Task<Permission?> GetPermissionByIdAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Permissions
            .AsNoTracking()
            .Include(x => x.RolePermissions)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<Permission?> GetPermissionForUpdateAsync(Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Permissions
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<bool> PermissionCodeExistsAsync(string code,Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedCode = code.Trim().ToUpperInvariant();

        return await _context.Permissions.AnyAsync(
            x => x.Code == normalizedCode &&
                 (!excludeId.HasValue || x.Id != excludeId.Value),
            cancellationToken);
    }

    public async Task AddPermissionAsync(Permission permission,
        CancellationToken cancellationToken = default)
    {
        await _context.Permissions.AddAsync(
            permission,
            cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}

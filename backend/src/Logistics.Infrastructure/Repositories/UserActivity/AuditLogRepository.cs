using Logistics.Application.Interfaces.UserActivity;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Repositories.UserActivity;

public class AuditLogRepository : IAuditLogRepository
{
    private readonly LogisticsDbContext _context;

    public AuditLogRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<AuditLog>> GetAuditLogsAsync(
        string? search = null,
        string? action = null,
        string? entityName = null,
        Guid? userId = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var query = _context.AuditLogs
            .AsNoTracking()
            .Include(x => x.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = search.Trim();

            query = query.Where(x =>
                EF.Functions.ILike(x.Action, $"%{keyword}%") ||
                EF.Functions.ILike(x.EntityName, $"%{keyword}%") ||
                (x.EntityId != null &&
                 EF.Functions.ILike(x.EntityId, $"%{keyword}%")));
        }

        if (!string.IsNullOrWhiteSpace(action))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.Action, action.Trim()));
        }

        if (!string.IsNullOrWhiteSpace(entityName))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.EntityName, entityName.Trim()));
        }

        if (userId.HasValue)
        {
            query = query.Where(x => x.UserId == userId.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(x =>
                x.OccurredAt >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(x =>
                x.OccurredAt <= endDate.Value);
        }

        return await query
            .OrderByDescending(x => x.OccurredAt)
            .ThenByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);
    }

    public async Task<int> CountAuditLogsAsync(
        string? search = null,
        string? action = null,
        string? entityName = null,
        Guid? userId = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.AuditLogs
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = search.Trim();

            query = query.Where(x =>
                EF.Functions.ILike(x.Action, $"%{keyword}%") ||
                EF.Functions.ILike(x.EntityName, $"%{keyword}%") ||
                (x.EntityId != null &&
                 EF.Functions.ILike(x.EntityId, $"%{keyword}%")));
        }

        if (!string.IsNullOrWhiteSpace(action))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.Action, action.Trim()));
        }

        if (!string.IsNullOrWhiteSpace(entityName))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.EntityName, entityName.Trim()));
        }

        if (userId.HasValue)
        {
            query = query.Where(x => x.UserId == userId.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(x =>
                x.OccurredAt >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(x =>
                x.OccurredAt <= endDate.Value);
        }

        return await query.CountAsync(cancellationToken);
    }
}
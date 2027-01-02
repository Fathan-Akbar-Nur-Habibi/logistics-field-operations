using Logistics.Application.Interfaces.UserActivity;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Repositories.UserActivity;

public class LoginHistoryRepository : ILoginHistoryRepository
{
    private readonly LogisticsDbContext _context;

    public LoginHistoryRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<LoginHistory>> GetLoginHistoriesAsync(
        string? username = null,
        bool? isSuccessful = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var query = _context.LoginHistories
            .AsNoTracking()
            .Include(x => x.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(username))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.Username, $"%{username.Trim()}%"));
        }

        if (isSuccessful.HasValue)
        {
            query = query.Where(x =>
                x.IsSuccessful == isSuccessful.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(x =>
                x.LoginAt >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(x =>
                x.LoginAt <= endDate.Value);
        }

        return await query
            .OrderByDescending(x => x.LoginAt)
            .ThenByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);
    }

    public async Task<int> CountLoginHistoriesAsync(
        string? username = null,
        bool? isSuccessful = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.LoginHistories
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(username))
        {
            query = query.Where(x =>
                EF.Functions.ILike(x.Username, $"%{username.Trim()}%"));
        }

        if (isSuccessful.HasValue)
        {
            query = query.Where(x =>
                x.IsSuccessful == isSuccessful.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(x =>
                x.LoginAt >= startDate.Value);
        }
        if (endDate.HasValue)
        {
            query = query.Where(x =>
                x.LoginAt <= endDate.Value);
        }
        return await query.CountAsync(cancellationToken);
    }
    
    public async Task<LoginHistory?> GetLoginHistoryByIdAsync(Guid id,
    CancellationToken cancellationToken = default)
    {
        return await _context.LoginHistories.AsNoTracking()
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == id,
            cancellationToken);
    }

}

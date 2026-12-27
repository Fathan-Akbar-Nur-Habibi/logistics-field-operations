using Logistics.Application.Interfaces.Logistics;
using Logistics.Domain.Entities;
using Logistics.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Logistics.Infrastructure.Persistence.Repositories.Logistics;

public class MaterialRequestRepository : IMaterialRequestRepository
{
    private readonly LogisticsDbContext _context;

    public MaterialRequestRepository(LogisticsDbContext context)
    {
        _context = context;
    }

    public async Task<List<MaterialRequest>> GetMaterialRequestsAsync(
        string? search,
        string? status,
        string? priority,
        Guid? requestingLocationId,
        Guid? destinationLocationId,
        DateTimeOffset? requestDateFrom,
        DateTimeOffset? requestDateTo,
        CancellationToken cancellationToken = default)
    {
        var query = _context.MaterialRequests
                .AsNoTracking()
                .Include(x => x.RequestingLocation)
                .Include(x => x.DestinationLocation)
                .Include(x => x.Items)
                .ThenInclude(x => x.Item)
                .Include(x => x.Shipments)
                .ThenInclude(x => x.OriginLocation)
                .Include(x => x.Shipments)
                .ThenInclude(x => x.DestinationLocation)
                .AsQueryable();
        // Search by request number, location, item name, and item code
        if (!string.IsNullOrWhiteSpace(search))
        {
            var keyword = search.Trim();
            var searchPattern = $"%{keyword}%";

            query = query.Where(x =>
                EF.Functions.ILike(
                    x.RequestNumber,
                    searchPattern
                ) ||

                EF.Functions.ILike(
                    x.RequestingLocation.Name,
                    searchPattern
                ) ||

                EF.Functions.ILike(
                    x.DestinationLocation.Name,
                    searchPattern
                ) ||

                x.Items.Any(item =>
                    EF.Functions.ILike(
                        item.Item.Name,
                        searchPattern
                    )
                ) ||

                x.Items.Any(item =>
                    EF.Functions.ILike(
                        item.Item.Code,
                        searchPattern
                    )
                )
            );
        }

        // Filter by status
        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(
                x => x.Status == status.Trim().ToUpperInvariant()
            );
        }

        // Filter by priority
        if (!string.IsNullOrWhiteSpace(priority))
        {
            query = query.Where(
                x => x.Priority == priority.Trim().ToUpperInvariant()
            );
        }

        // Filter by requesting location
        if (requestingLocationId.HasValue)
        {
            query = query.Where(
                x => x.RequestingLocationId == requestingLocationId.Value
            );
        }

        // Filter by destination location
        if (destinationLocationId.HasValue)
        {
            query = query.Where(
                x => x.DestinationLocationId == destinationLocationId.Value
            );
        }

        // Filter by request date range
        if (requestDateFrom.HasValue)
        {
            var fromUtc = requestDateFrom.Value.ToUniversalTime();

            query = query.Where(
                x => x.RequestDate >= fromUtc
            );
        }

        if (requestDateTo.HasValue)
        {
            var toUtc = requestDateTo.Value.ToUniversalTime();

            query = query.Where(
                x => x.RequestDate <= toUtc
            );
        }

        return await query
            .OrderByDescending(x => x.RequestDate)
            .ToListAsync(cancellationToken);
    }

        public async Task<MaterialRequest?> GetMaterialRequestByIdAsync(Guid id,
            CancellationToken cancellationToken = default)
        {
            return await _context.MaterialRequests
                .AsNoTracking()
                .Include(x => x.RequestingLocation)
                .Include(x => x.DestinationLocation)
                .Include(x => x.Items)
                .ThenInclude(x => x.Item)
                .Include(x => x.Shipments)
                .ThenInclude(x => x.OriginLocation)
                .Include(x => x.Shipments)
                .ThenInclude(x => x.DestinationLocation)
                .FirstOrDefaultAsync(x => x.Id == id,cancellationToken
            );
        }

    public async Task<MaterialRequest?> GetMaterialRequestForUpdateAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.MaterialRequests
            .Include(x => x.RequestingLocation)
            .Include(x => x.DestinationLocation)
            .Include(x => x.Items)
                .ThenInclude(x => x.Item)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken
            );
    }

    public async Task<bool> IsLocationActiveAsync(
        Guid locationId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Locations
            .AsNoTracking()
            .AnyAsync(
                x => x.Id == locationId && x.IsActive,
                cancellationToken
            );
    }

    public async Task<bool> ItemExistsAsync(
        Guid itemId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Items
            .AsNoTracking()
            .AnyAsync(
                x => x.Id == itemId,
                cancellationToken
            );
    }

    public async Task AddMaterialRequestAsync(
        MaterialRequest materialRequest,
        CancellationToken cancellationToken = default)
    {
        await _context.MaterialRequests.AddAsync(
            materialRequest,
            cancellationToken
        );
    }
    public async Task<string> GetNextRequestNumberAsync(
    DateOnly requestDate,
    CancellationToken cancellationToken = default)
{
    var dateValue = requestDate.ToString("yyyyMMdd");

    var connection = _context.Database.GetDbConnection();

    if (connection.State != System.Data.ConnectionState.Open)
    {
        await _context.Database.OpenConnectionAsync(cancellationToken);
    }

    try
    {
        await using var command = connection.CreateCommand();

        command.CommandText = @"
            INSERT INTO material_request_number_counters
                (request_date, last_number)
            VALUES
                (@requestDate, 1)
            ON CONFLICT (request_date)
            DO UPDATE SET
                last_number =
                    material_request_number_counters.last_number + 1
            RETURNING last_number;
        ";

        var parameter = command.CreateParameter();
        parameter.ParameterName = "requestDate";
        parameter.Value = requestDate.ToDateTime(
            TimeOnly.MinValue
        );

        command.Parameters.Add(parameter);

        var result = await command.ExecuteScalarAsync(
            cancellationToken
        );

        var sequence = Convert.ToInt32(result);

        return $"MR-{dateValue}-{sequence:D4}";
    }
    finally
    {
        await _context.Database.CloseConnectionAsync();
    }
}
    public async Task SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
    public void RemoveMaterialRequestItems(IEnumerable<MaterialRequestItem> items)
    {
        _context.MaterialRequestItems.RemoveRange(items);
    }
}
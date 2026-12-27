using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.Logistics;

public interface IMaterialRequestRepository
{
    Task<List<MaterialRequest>> GetMaterialRequestsAsync(
        string? search,
        string? status,
        string? priority,
        Guid? requestingLocationId,
        Guid? destinationLocationId,
        DateTimeOffset? requestDateFrom,
        DateTimeOffset? requestDateTo,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequest?> GetMaterialRequestByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequest?> GetMaterialRequestForUpdateAsync(
        Guid id,
        CancellationToken cancellationToken = default
    );

    Task<bool> IsLocationActiveAsync(
        Guid locationId,
        CancellationToken cancellationToken = default
    );
    Task<bool> ItemExistsAsync(
        Guid itemId,
        CancellationToken cancellationToken = default
    );

    Task AddMaterialRequestAsync(
        MaterialRequest materialRequest,
        CancellationToken cancellationToken = default
    );
    Task SaveChangesAsync(
        CancellationToken cancellationToken = default
    );
    Task<string> GetNextRequestNumberAsync(DateOnly requestDate,CancellationToken cancellationToken = default);
    void RemoveMaterialRequestItems(IEnumerable<MaterialRequestItem> items
);
}
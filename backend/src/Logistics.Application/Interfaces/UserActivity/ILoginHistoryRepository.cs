using Logistics.Domain.Entities;

namespace Logistics.Application.Interfaces.UserActivity;
public interface ILoginHistoryRepository
{
    Task<List<LoginHistory>> GetLoginHistoriesAsync(
        string? username = null,
        bool? isSuccessful = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken cancellationToken = default);

    Task<int> CountLoginHistoriesAsync(string? username = null,
        bool? isSuccessful = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        CancellationToken cancellationToken = default);
    
    Task<LoginHistory?> GetLoginHistoryByIdAsync(Guid id,CancellationToken cancellationToken = default);
}

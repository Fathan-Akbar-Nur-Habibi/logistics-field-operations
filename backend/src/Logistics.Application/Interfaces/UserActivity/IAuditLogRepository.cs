using Logistics.Domain.Entities;
namespace Logistics.Application.Interfaces.UserActivity;
public interface IAuditLogRepository
{
    Task<List<AuditLog>> GetAuditLogsAsync(
        string? search = null,
        string? action = null,
        string? entityName = null,
        Guid? userId = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        int page = 1,
        int pageSize = 20,
        CancellationToken cancellationToken = default);

    Task<int> CountAuditLogsAsync(
        string? search = null,
        string? action = null,
        string? entityName = null,
        Guid? userId = null,
        DateTimeOffset? startDate = null,
        DateTimeOffset? endDate = null,
        CancellationToken cancellationToken = default);
}
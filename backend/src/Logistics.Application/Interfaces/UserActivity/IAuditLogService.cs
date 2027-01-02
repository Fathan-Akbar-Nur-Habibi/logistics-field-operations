using Logistics.Application.DTOs.UserActivity;

namespace Logistics.Application.Interfaces.UserActivity;

public interface IAuditLogService
{
    Task<AuditLogListResponse> GetAuditLogsAsync(
        AuditLogFilterRequest request,
        CancellationToken cancellationToken = default);
}
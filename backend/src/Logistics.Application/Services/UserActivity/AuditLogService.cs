using Logistics.Application.DTOs.UserActivity;
using Logistics.Application.Interfaces.UserActivity;

namespace Logistics.Application.Services.UserActivity;

public class AuditLogService : IAuditLogService
{
    private readonly IAuditLogRepository _auditLogRepository;

    public AuditLogService(IAuditLogRepository auditLogRepository)
    {
        _auditLogRepository = auditLogRepository;
    }

    public async Task<AuditLogListResponse> GetAuditLogsAsync(
        AuditLogFilterRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        if (request.Page < 1)
        {
            throw new ArgumentException(
                "Page must be greater than zero.");
        }

        if (request.PageSize < 1 || request.PageSize > 100)
        {
            throw new ArgumentException(
                "PageSize must be between 1 and 100.");
        }

        if (request.StartDate.HasValue &&
            request.EndDate.HasValue &&
            request.StartDate.Value > request.EndDate.Value)
        {
            throw new ArgumentException(
                "StartDate cannot be later than EndDate.");
        }

        var items = await _auditLogRepository.GetAuditLogsAsync(
            search: request.Search,
            action: request.Action,
            entityName: request.EntityName,
            userId: request.UserId,
            startDate: request.StartDate,
            endDate: request.EndDate,
            page: request.Page,
            pageSize: request.PageSize,
            cancellationToken: cancellationToken);

        var totalCount = await _auditLogRepository.CountAuditLogsAsync(
            search: request.Search,
            action: request.Action,
            entityName: request.EntityName,
            userId: request.UserId,
            startDate: request.StartDate,
            endDate: request.EndDate,
            cancellationToken: cancellationToken);

        return new AuditLogListResponse
        {
            Items = items.Select(x => new AuditLogResponseDto
            {
                Id = x.Id,
                UserId = x.UserId,
                Username = x.User?.Username,
                FullName = x.User?.FullName,
                Action = x.Action,
                EntityName = x.EntityName,
                EntityId = x.EntityId,
                OldValues = x.OldValues,
                NewValues = x.NewValues,
                IpAddress = x.IpAddress,
                UserAgent = x.UserAgent,
                OccurredAt = x.OccurredAt
            }).ToList(),

            Page = request.Page,
            PageSize = request.PageSize,
            TotalCount = totalCount
        };
    }
}
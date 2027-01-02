using Logistics.Application.DTOs.UserActivity;
namespace Logistics.Application.Interfaces.UserActivity;
public interface ILoginHistoryService
{
    Task<LoginHistoryListResponse> GetLoginHistoriesAsync(
        LoginHistoryFilterRequest request,
        CancellationToken cancellationToken = default);
        
    Task<LoginHistoryResponseDto?> GetLoginHistoryByIdAsync(Guid id,
        CancellationToken cancellationToken = default);
}

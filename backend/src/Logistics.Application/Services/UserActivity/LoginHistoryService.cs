using Logistics.Application.DTOs.UserActivity;
using Logistics.Application.Interfaces.UserActivity;
namespace Logistics.Application.Services.UserActivity;

public class LoginHistoryService : ILoginHistoryService
{
    private readonly ILoginHistoryRepository _loginHistoryRepository;
    public LoginHistoryService(
        ILoginHistoryRepository loginHistoryRepository)
    {
        _loginHistoryRepository = loginHistoryRepository;
    }

    public async Task<LoginHistoryListResponse> GetLoginHistoriesAsync(
        LoginHistoryFilterRequest request,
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

        var items = await _loginHistoryRepository.GetLoginHistoriesAsync(
            username: request.Username,
            isSuccessful: request.IsSuccessful,
            startDate: request.StartDate,
            endDate: request.EndDate,
            page: request.Page,
            pageSize: request.PageSize,
            cancellationToken: cancellationToken);

        var totalCount = await _loginHistoryRepository.CountLoginHistoriesAsync(
            username: request.Username,
            isSuccessful: request.IsSuccessful,
            startDate: request.StartDate,
            endDate: request.EndDate,
            cancellationToken: cancellationToken);

        return new LoginHistoryListResponse
        {
            Items = items.Select(x => new LoginHistoryResponseDto
            {
                Id = x.Id,
                UserId = x.UserId,
                Username = x.Username,
                FullName = x.User?.FullName,
                IsSuccessful = x.IsSuccessful,
                FailureReason = x.FailureReason,
                IpAddress = x.IpAddress,
                UserAgent = x.UserAgent,
                LoginAt = x.LoginAt
            }).ToList(),

            Page = request.Page,
            PageSize = request.PageSize,
            TotalCount = totalCount
        };
    }

    public async Task<LoginHistoryResponseDto?> GetLoginHistoryByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException("Login history ID cannot be empty.");
        }

        var loginHistory =
            await _loginHistoryRepository.GetLoginHistoryByIdAsync(
                id,
                cancellationToken);

        if (loginHistory is null)
        {
            return null;
        }

        return new LoginHistoryResponseDto
        {
            Id = loginHistory.Id,
            UserId = loginHistory.UserId,
            Username = loginHistory.Username,
            FullName = loginHistory.User?.FullName,
            IsSuccessful = loginHistory.IsSuccessful,
            FailureReason = loginHistory.FailureReason,
            IpAddress = loginHistory.IpAddress,
            UserAgent = loginHistory.UserAgent,
            LoginAt = loginHistory.LoginAt
        };
    }
}

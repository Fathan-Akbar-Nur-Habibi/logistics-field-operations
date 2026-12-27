using Logistics.Application.DTOs.Logistics.MaterialRequest;
namespace Logistics.Application.Interfaces.Logistics;
public interface IMaterialRequestService
{
    Task<List<MaterialRequestResponse>> GetMaterialRequestsAsync(
        string? search,
        string? status,
        string? priority,
        Guid? requestingLocationId,
        Guid? destinationLocationId,
        DateTimeOffset? requestDateFrom,
        DateTimeOffset? requestDateTo,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequestResponse?> GetMaterialRequestByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequestResponse> CreateMaterialRequestAsync(
        CreateMaterialRequestRequest request,
        Guid? requestedByUserId,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequestResponse> UpdateMaterialRequestAsync(
        Guid id,
        UpdateMaterialRequestRequest request,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequestResponse> ApproveMaterialRequestAsync(
        Guid id,
        ApproveMaterialRequestRequest request,
        Guid? approvedByUserId,
        CancellationToken cancellationToken = default
    );

    Task<MaterialRequestResponse> UpdateMaterialRequestStatusAsync(
        Guid id,
        UpdateMaterialRequestStatusRequest request,
        CancellationToken cancellationToken = default
    );
}
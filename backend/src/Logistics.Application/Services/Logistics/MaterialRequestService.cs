using Logistics.Application.DTOs.Logistics.MaterialRequest;
using Logistics.Application.Interfaces.Logistics;
using Logistics.Domain.Entities;

namespace Logistics.Application.Services.Logistics;

public class MaterialRequestService : IMaterialRequestService
{
    private readonly IMaterialRequestRepository _repository;
    private static readonly HashSet<string> AllowedStatuses =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "PENDING",
            "APPROVED",
            "REJECTED",
            "IN_PROGRESS",
            "COMPLETED",
            "CANCELLED"
        };

    public MaterialRequestService(IMaterialRequestRepository repository)
    {
        _repository = repository;
    }
    public async Task<List<MaterialRequestResponse>> GetMaterialRequestsAsync(
        string? search,
        string? status,
        string? priority,
        Guid? requestingLocationId,
        Guid? destinationLocationId,
        DateTimeOffset? requestDateFrom,
        DateTimeOffset? requestDateTo,
        CancellationToken cancellationToken = default)
    {
        if (requestDateFrom.HasValue &&
            requestDateTo.HasValue &&
            requestDateFrom.Value > requestDateTo.Value)
        {
            throw new ArgumentException(
                "Request date from cannot be later than request date to."
            );
        }

        if (!string.IsNullOrWhiteSpace(status) &&
            !AllowedStatuses.Contains(status.Trim()))
        {
            throw new ArgumentException("Invalid material request status.");
        }

        if (!string.IsNullOrWhiteSpace(priority) &&priority.Trim().Length > 20)
        {throw new ArgumentException("Material request priority cannot exceed 20 characters.");}

        var requests = await _repository.GetMaterialRequestsAsync(
            search,
            status,
            priority,
            requestingLocationId,
            destinationLocationId,
            requestDateFrom,
            requestDateTo,
            cancellationToken
        );

        return requests.Select(MapToResponse).ToList();
    }
    public async Task<MaterialRequestResponse?> GetMaterialRequestByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var request = await _repository.GetMaterialRequestByIdAsync(
            id,
            cancellationToken
        );

        return request == null ? null : MapToResponse(request);
    }
    public async Task<MaterialRequestResponse> CreateMaterialRequestAsync(
        CreateMaterialRequestRequest request,
        Guid? requestedByUserId,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        ValidateLocations(
            request.RequestingLocationId,
            request.DestinationLocationId
        );

        await ValidateLocationAsync(
            request.RequestingLocationId,
            cancellationToken
        );

        await ValidateLocationAsync(
            request.DestinationLocationId,
            cancellationToken
        );

        var priority = NormalizePriority(request.Priority);

        ValidateItems(request.Items);

        await ValidateItemIdsAsync(
            request.Items.Select(x => x.ItemId),
            cancellationToken
        );

        var requestDate = DateTimeOffset.UtcNow;
        var requestDateOnly = DateOnly.FromDateTime(requestDate.UtcDateTime);

        var requestNumber = await _repository.GetNextRequestNumberAsync(
            requestDateOnly,
            cancellationToken
        );

        var materialRequest = new MaterialRequest
        {
            RequestNumber = requestNumber,
            RequestingLocationId = request.RequestingLocationId,
            DestinationLocationId = request.DestinationLocationId,
            RequestDate = requestDate,
            RequiredDate = request.RequiredDate,
            Priority = priority,
            Status = "PENDING",
            Notes = NormalizeOptional(request.Notes),
            RequestedByUserId = requestedByUserId,
            Items = request.Items.Select(item => new MaterialRequestItem
            {
                ItemId = item.ItemId,
                RequestedQuantity = item.RequestedQuantity,
                Notes = NormalizeOptional(item.Notes)
            }).ToList()
        };

        await _repository.AddMaterialRequestAsync(
            materialRequest,
            cancellationToken
        );

        await _repository.SaveChangesAsync(cancellationToken);

        var createdRequest = await _repository.GetMaterialRequestByIdAsync(
            materialRequest.Id,
            cancellationToken
        );

        return createdRequest == null
            ? throw new InvalidOperationException(
                "Material request was created but could not be retrieved."
            )
            : MapToResponse(createdRequest);
    }

    public async Task<MaterialRequestResponse> UpdateMaterialRequestAsync(
        Guid id,
        UpdateMaterialRequestRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var materialRequest =
            await _repository.GetMaterialRequestForUpdateAsync(
                id,
                cancellationToken
            );

        if (materialRequest == null)
        {
            throw new KeyNotFoundException(
                $"Material request with ID '{id}' was not found."
            );
        }

        if (materialRequest.Status != "PENDING")
        {
            throw new InvalidOperationException(
                "Only pending material requests can be updated."
            );
        }

        ValidateLocations(
            request.RequestingLocationId,
            request.DestinationLocationId
        );

        await ValidateLocationAsync(
            request.RequestingLocationId,
            cancellationToken
        );

        await ValidateLocationAsync(
            request.DestinationLocationId,
            cancellationToken
        );

        var priority = NormalizePriority(request.Priority);

        ValidateItems(request.Items);

        await ValidateItemIdsAsync(
            request.Items.Select(x => x.ItemId),
            cancellationToken
        );

        if (request.Items
            .Select(x => x.ItemId)
            .Distinct()
            .Count() != request.Items.Count)
        {
            throw new ArgumentException(
                "Duplicate items are not allowed in a material request."
            );
        }

        materialRequest.RequestingLocationId =
            request.RequestingLocationId;

        materialRequest.DestinationLocationId =
            request.DestinationLocationId;

        materialRequest.RequiredDate = request.RequiredDate;
        materialRequest.Priority = priority;
        materialRequest.Notes = NormalizeOptional(request.Notes);

        // Synchronize the existing request items.
        var requestedItems = request.Items.ToDictionary(x => x.ItemId);

        var removedItems = materialRequest.Items
            .Where(x => !requestedItems.ContainsKey(x.ItemId))
            .ToList();

        _repository.RemoveMaterialRequestItems(removedItems);

        foreach (var itemRequest in request.Items)
        {
            var existingItem = materialRequest.Items
                .FirstOrDefault(x => x.ItemId == itemRequest.ItemId);

            if (existingItem == null)
            {
                materialRequest.Items.Add(new MaterialRequestItem
                {
                    MaterialRequestId = materialRequest.Id,
                    ItemId = itemRequest.ItemId,
                    RequestedQuantity = itemRequest.RequestedQuantity,
                    Notes = NormalizeOptional(itemRequest.Notes)
                });
            }
            else
            {
                existingItem.RequestedQuantity =
                    itemRequest.RequestedQuantity;

                existingItem.Notes =
                    NormalizeOptional(itemRequest.Notes);
            }
        }

        await _repository.SaveChangesAsync(cancellationToken);

        var updatedRequest = await _repository.GetMaterialRequestByIdAsync(
            id,
            cancellationToken
        );

        return updatedRequest == null
            ? throw new InvalidOperationException(
                "Material request was updated but could not be retrieved."
            )
            : MapToResponse(updatedRequest);
    }

    public async Task<MaterialRequestResponse> ApproveMaterialRequestAsync(
        Guid id,
        ApproveMaterialRequestRequest request,
        Guid? approvedByUserId,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var materialRequest =
            await _repository.GetMaterialRequestForUpdateAsync(
                id,
                cancellationToken
            );

        if (materialRequest == null)
        {
            throw new KeyNotFoundException(
                $"Material request with ID '{id}' was not found."
            );
        }

        if (materialRequest.Status != "PENDING")
        {
            throw new InvalidOperationException(
                "Only pending material requests can be approved."
            );
        }

        if (request.Items == null ||
            request.Items.Count != materialRequest.Items.Count)
        {
            throw new ArgumentException(
                "Approval must include every item in the material request."
            );
        }

        if (request.Items
            .Select(x => x.MaterialRequestItemId)
            .Distinct()
            .Count() != request.Items.Count)
        {
            throw new ArgumentException(
                "Duplicate material request items are not allowed."
            );
        }

        foreach (var approvalItem in request.Items)
        {
            var materialRequestItem = materialRequest.Items
                .FirstOrDefault(x => x.Id == approvalItem.MaterialRequestItemId);

            if (materialRequestItem == null)
            {
                throw new ArgumentException(
                    $"Material request item '{approvalItem.MaterialRequestItemId}' was not found in this request."
                );
            }

            if (approvalItem.ApprovedQuantity < 0)
            {
                throw new ArgumentException(
                    "Approved quantity cannot be negative."
                );
            }

            if (approvalItem.ApprovedQuantity >
                materialRequestItem.RequestedQuantity)
            {
                throw new ArgumentException(
                    "Approved quantity cannot exceed requested quantity."
                );
            }

            materialRequestItem.ApprovedQuantity =
                approvalItem.ApprovedQuantity;
        }

        materialRequest.Status = "APPROVED";
        materialRequest.ApprovedByUserId = approvedByUserId;
        materialRequest.ApprovedAt = DateTimeOffset.UtcNow;

        await _repository.SaveChangesAsync(cancellationToken);

        var approvedRequest = await _repository.GetMaterialRequestByIdAsync(
            id,
            cancellationToken
        );

        return approvedRequest == null
            ? throw new InvalidOperationException(
                "Material request was approved but could not be retrieved."
            )
            : MapToResponse(approvedRequest);
    }

    public async Task<MaterialRequestResponse> UpdateMaterialRequestStatusAsync(
        Guid id,
        UpdateMaterialRequestStatusRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var materialRequest =
            await _repository.GetMaterialRequestForUpdateAsync(
                id,
                cancellationToken
            );

        if (materialRequest == null)
        {
            throw new KeyNotFoundException(
                $"Material request with ID '{id}' was not found."
            );
        }

        var newStatus = request.Status?.Trim().ToUpperInvariant();

        if (string.IsNullOrWhiteSpace(newStatus) ||
            !AllowedStatuses.Contains(newStatus))
        {
            throw new ArgumentException(
                "Invalid material request status."
            );
        }

        ValidateStatusTransition(
            materialRequest.Status,
            newStatus
        );

        materialRequest.Status = newStatus;

        if (!string.IsNullOrWhiteSpace(request.Notes))
        {
            materialRequest.Notes = request.Notes.Trim();
        }

        await _repository.SaveChangesAsync(cancellationToken);

        var updatedRequest = await _repository.GetMaterialRequestByIdAsync(
            id,
            cancellationToken
        );

        return updatedRequest == null
            ? throw new InvalidOperationException(
                "Material request status was updated but could not be retrieved."
            )
            : MapToResponse(updatedRequest);
    }

    private async Task ValidateLocationAsync(
        Guid locationId,
        CancellationToken cancellationToken)
    {
        var isActive = await _repository.IsLocationActiveAsync(
            locationId,
            cancellationToken
        );

        if (!isActive)
        {
            throw new ArgumentException(
                $"Location '{locationId}' does not exist or is inactive."
            );
        }
    }

    private async Task ValidateItemIdsAsync(
        IEnumerable<Guid> itemIds,
        CancellationToken cancellationToken)
    {
        foreach (var itemId in itemIds.Distinct())
        {
            var exists = await _repository.ItemExistsAsync(
                itemId,
                cancellationToken
            );

            if (!exists)
            {
                throw new KeyNotFoundException(
                    $"Item with ID '{itemId}' was not found."
                );
            }
        }
    }

    private static void ValidateLocations(
        Guid requestingLocationId,
        Guid destinationLocationId)
    {
        if (requestingLocationId == Guid.Empty ||
            destinationLocationId == Guid.Empty)
        {
            throw new ArgumentException(
                "Requesting and destination locations are required."
            );
        }

        if (requestingLocationId == destinationLocationId)
        {
            throw new ArgumentException(
                "Requesting and destination locations must be different."
            );
        }
    }

    private static void ValidateItems(
        List<CreateMaterialRequestItemRequest>? items)
    {
        if (items == null || items.Count == 0)
        {
            throw new ArgumentException(
                "At least one material request item is required."
            );
        }

        if (items.Any(x =>
            x.ItemId == Guid.Empty ||
            x.RequestedQuantity <= 0))
        {
            throw new ArgumentException(
                "Each item must have a valid item ID and requested quantity greater than zero."
            );
        }

        if (items.Select(x => x.ItemId).Distinct().Count() != items.Count)
        {
            throw new ArgumentException(
                "Duplicate items are not allowed in a material request."
            );
        }
    }

    private static void ValidateItems(
        List<UpdateMaterialRequestItemRequest>? items)
    {
        if (items == null || items.Count == 0)
        {
            throw new ArgumentException(
                "At least one material request item is required."
            );
        }

        if (items.Any(x =>
            x.ItemId == Guid.Empty ||
            x.RequestedQuantity <= 0))
        {
            throw new ArgumentException(
                "Each item must have a valid item ID and requested quantity greater than zero."
            );
        }
    }

    private static string NormalizePriority(string? priority)
{
    var normalized = string.IsNullOrWhiteSpace(priority)
        ? "MEDIUM"
        : priority.Trim().ToUpperInvariant();

    if (normalized.Length > 20)
    {
        throw new ArgumentException(
            "Priority cannot exceed 20 characters."
        );
    }

    return normalized;
}

    private static void ValidateStatusTransition(
        string currentStatus,
        string newStatus)
    {
        var allowedTransitions = currentStatus.ToUpperInvariant() switch
        {
            "PENDING" => new[] { "REJECTED", "CANCELLED" },
            "APPROVED" => new[] { "IN_PROGRESS", "CANCELLED" },
            "IN_PROGRESS" => new[] { "COMPLETED", "CANCELLED" },
            _ => Array.Empty<string>()
        };

        if (!allowedTransitions.Contains(newStatus))
        {
            throw new InvalidOperationException(
                $"Material request cannot be changed from '{currentStatus}' to '{newStatus}'."
            );
        }
    }

    private static string? NormalizeOptional(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }

    private static MaterialRequestResponse MapToResponse(
        MaterialRequest request)
    {
        return new MaterialRequestResponse
        {
            Id = request.Id,
            RequestNumber = request.RequestNumber,

            RequestingLocationId = request.RequestingLocationId,
            RequestingLocationCode = request.RequestingLocation.Code,
            RequestingLocationName = request.RequestingLocation.Name,

            DestinationLocationId = request.DestinationLocationId,
            DestinationLocationCode = request.DestinationLocation.Code,
            DestinationLocationName = request.DestinationLocation.Name,

            RequestDate = request.RequestDate,
            RequiredDate = request.RequiredDate,
            Priority = request.Priority,
            Status = request.Status,
            Notes = request.Notes,

            RequestedByUserId = request.RequestedByUserId,
            ApprovedByUserId = request.ApprovedByUserId,
            ApprovedAt = request.ApprovedAt,

           Items = request.Items.Select(item =>
                new MaterialRequestItemResponse
            {
                Id = item.Id,
                ItemId = item.ItemId,
                ItemCode = item.Item.Code,
                ItemName = item.Item.Name,
                RequestedQuantity = item.RequestedQuantity,
                ApprovedQuantity = item.ApprovedQuantity,
                Notes = item.Notes,
                CreatedAt = item.CreatedAt
            }).ToList(),

            Shipments = request.Shipments.Select(shipment =>
                new MaterialRequestShipmentResponse
            {
                Id = shipment.Id,
                ShipmentNumber = shipment.ShipmentNumber,
                TrackingNumber = shipment.TrackingNumber,

                OriginLocationId = shipment.OriginLocationId,
                OriginLocationCode = shipment.OriginLocation.Code,
                OriginLocationName = shipment.OriginLocation.Name,

                DestinationLocationId = shipment.DestinationLocationId,
                DestinationLocationCode = shipment.DestinationLocation.Code,
                DestinationLocationName = shipment.DestinationLocation.Name,

                Status = shipment.Status,
                ShippedAt = shipment.ShippedAt,
                EstimatedArrivalAt = shipment.EstimatedArrivalAt,
                DeliveredAt = shipment.DeliveredAt
            }).ToList(),

            CreatedAt = request.CreatedAt,
            UpdatedAt = request.UpdatedAt
            };
        }
}
using System.Runtime.CompilerServices;
using System.Text.Json;
using Logistics.Application.Interfaces.UserActivity;
using Logistics.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Logistics.Infrastructure.Persistence.Interceptors;

public sealed class AuditLogInterceptor : SaveChangesInterceptor
{
    private readonly ICurrentUserContext _currentUserContext;

    // Tracks entities that already have pending audit records
    // for each DbContext.
    private readonly ConditionalWeakTable<DbContext, HashSet<object>>
        _auditedEntities = new();

    private static readonly HashSet<string> SensitivePropertyNames =
        new(StringComparer.OrdinalIgnoreCase)
        {
            // Password
            "Password",
            "PasswordHash",
            "CurrentPassword",
            "NewPassword",
            "ConfirmPassword",

            // Authentication tokens
            "Token",
            "AccessToken",
            "RefreshToken",
            "ResetToken",
            "AuthToken",
            "JwtToken",

            // Secrets and credentials
            "Secret",
            "ClientSecret",
            "ApiKey",
            "ConnectionString",
            "SecurityStamp",
            "Credentials",

            // Multi-factor authentication
            "TwoFactorSecret",
            "MfaSecret",
            "RecoveryCode",

            // Cryptographic information
            "PrivateKey",
            "SigningKey",

            // Other secrets
            "WebhookSecret"
        };

    public AuditLogInterceptor(
        ICurrentUserContext currentUserContext)
    {
        _currentUserContext = currentUserContext;
    }

    public override InterceptionResult<int> SavingChanges(
        DbContextEventData eventData,
        InterceptionResult<int> result)
    {
        AddAuditLogs(eventData.Context);

        return base.SavingChanges(eventData, result);
    }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        AddAuditLogs(eventData.Context);

        return base.SavingChangesAsync(
            eventData,
            result,
            cancellationToken);
    }

    public override int SavedChanges(
        SaveChangesCompletedEventData eventData,
        int result)
    {
        ClearAuditedEntities(eventData.Context);

        return base.SavedChanges(eventData, result);
    }

    public override ValueTask<int> SavedChangesAsync(
        SaveChangesCompletedEventData eventData,
        int result,
        CancellationToken cancellationToken = default)
    {
        ClearAuditedEntities(eventData.Context);

        return base.SavedChangesAsync(
            eventData,
            result,
            cancellationToken);
    }

    private void AddAuditLogs(DbContext? context)
    {
        if (context is null)
            return;

        context.ChangeTracker.DetectChanges();

        var auditedEntities = _auditedEntities.GetValue(
            context,
            _ => new HashSet<object>(
                ReferenceEqualityComparer.Instance));

        var entries = context.ChangeTracker
            .Entries()
            .Where(entry =>
                entry.State is EntityState.Added
                    or EntityState.Modified
                    or EntityState.Deleted)
            .Where(entry =>
                entry.Entity is not AuditLog &&
                entry.Entity is not LoginHistory)
            .ToList();

        foreach (var entry in entries)
        {
            // Skip entities that already have a pending audit record.
            if (auditedEntities.Contains(entry.Entity))
                continue;

            var auditLog = CreateAuditLog(entry);

            if (auditLog is null)
                continue;

            context.Set<AuditLog>().Add(auditLog);

            auditedEntities.Add(entry.Entity);
        }
    }

    private void ClearAuditedEntities(DbContext? context)
    {
        if (context is not null)
            _auditedEntities.Remove(context);
    }

    private AuditLog? CreateAuditLog(EntityEntry entry)
    {
        var oldValues = new Dictionary<string, object?>();
        var newValues = new Dictionary<string, object?>();

        foreach (var property in entry.Properties)
        {
            var propertyName = property.Metadata.Name;

            if (SensitivePropertyNames.Contains(propertyName))
                continue;

            if (property.Metadata.IsShadowProperty())
                continue;

            if (entry.State == EntityState.Added)
            {
                newValues[propertyName] = property.CurrentValue;
            }
            else if (entry.State == EntityState.Deleted)
            {
                oldValues[propertyName] = property.OriginalValue;
            }
            else if (entry.State == EntityState.Modified &&
                     property.IsModified)
            {
                oldValues[propertyName] = property.OriginalValue;
                newValues[propertyName] = property.CurrentValue;
            }
        }

        if (oldValues.Count == 0 && newValues.Count == 0)
            return null;

        var action = entry.State switch
        {
            EntityState.Added => "CREATE",
            EntityState.Modified => "UPDATE",
            EntityState.Deleted => "DELETE",
            _ => null
        };

        if (action is null)
            return null;

        var primaryKey = entry.Metadata.FindPrimaryKey();

        string? entityId = null;

        if (primaryKey is not null)
        {
            var keyProperty = primaryKey.Properties.First();

            var keyValue = entry.State == EntityState.Deleted
                ? entry.Property(keyProperty.Name).OriginalValue
                : entry.Property(keyProperty.Name).CurrentValue;

            entityId = keyValue?.ToString();
        }

        return new AuditLog
        {
            Id = Guid.NewGuid(),

            UserId = _currentUserContext.UserId,

            Action = action,

            EntityName = entry.Metadata.ClrType.Name,

            EntityId = entityId,

            OldValues = oldValues.Count > 0
                ? JsonSerializer.Serialize(oldValues)
                : null,

            NewValues = newValues.Count > 0
                ? JsonSerializer.Serialize(newValues)
                : null,

            IpAddress = Truncate(
                _currentUserContext.IpAddress,
                50),

            UserAgent = Truncate(
                _currentUserContext.UserAgent,
                1000),

            OccurredAt = DateTimeOffset.UtcNow,

            CreatedAt = DateTimeOffset.UtcNow
        };
    }

    private static string? Truncate(string? value, int maxLength)
    {
        if (string.IsNullOrEmpty(value))
            return value;

        return value.Length <= maxLength
            ? value
            : value[..maxLength];
    }
}

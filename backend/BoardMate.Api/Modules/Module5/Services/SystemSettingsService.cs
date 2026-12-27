
using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module5.Dtos;
using BoardMate.Api.Modules.Module5.Entities;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module5.Services;

public class SystemSettingsService : ISystemSettingsService
{
    private readonly AppDbContext _context;

    private const int SettingsId = 1;

    public SystemSettingsService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SystemSettingsResponseDto> GetSettingsAsync(
        CancellationToken cancellationToken = default)
    {
        var settings = await _context.SystemSettings
            .AsNoTracking()
            .SingleOrDefaultAsync(
                s => s.Id == SettingsId,
                cancellationToken);

        if (settings is null)
        {
            throw new InvalidOperationException(
                "System settings record was not found.");
        }

        return MapToResponseDto(settings);
    }

    public async Task<SystemSettingsResponseDto> UpdateSettingsAsync(
        UpdateSystemSettingsRequestDto request,
        string? updatedByUserId = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.PlatformName))
        {
            throw new ArgumentException(
                "Platform name is required.");
        }

        if (string.IsNullOrWhiteSpace(request.SupportEmail))
        {
            throw new ArgumentException(
                "Support email is required.");
        }

        if (request.CommissionPercentage is null
            || request.CommissionPercentage < 0
            || request.CommissionPercentage > 100)
        {
            throw new ArgumentException(
                "Commission must be between 0 and 100.");
        }

        if (request.IsMaintenanceModeEnabled is null)
        {
            throw new ArgumentException(
                "Maintenance mode status is required.");
        }

        var commission = request.CommissionPercentage.Value;

        if (decimal.Round(commission, 2) != commission)
        {
            throw new ArgumentException(
                "Commission must have no more than two decimal places.");
        }

        var settings = await _context.SystemSettings
            .SingleOrDefaultAsync(
                s => s.Id == SettingsId,
                cancellationToken);

        if (settings is null)
        {
            throw new InvalidOperationException(
                "System settings record was not found.");
        }

        settings.PlatformName = request.PlatformName.Trim();
        settings.SupportEmail = request.SupportEmail.Trim();
        settings.CommissionPercentage = commission;
        settings.IsMaintenanceModeEnabled =
            request.IsMaintenanceModeEnabled.Value;

        settings.UpdatedAt = DateTime.UtcNow;
        settings.UpdatedByUserId = updatedByUserId;

        await _context.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(settings);
    }

    private static SystemSettingsResponseDto MapToResponseDto(
        SystemSettings settings)
    {
        return new SystemSettingsResponseDto
        {
            PlatformName = settings.PlatformName,
            SupportEmail = settings.SupportEmail,
            CommissionPercentage = settings.CommissionPercentage,
            IsMaintenanceModeEnabled =
                settings.IsMaintenanceModeEnabled,
            UpdatedAt = settings.UpdatedAt
        };
    }
}

using BoardMate.Api.Modules.Module5.Dtos;

namespace BoardMate.Api.Modules.Module5.Services;

public interface ISystemSettingsService
{
    Task<SystemSettingsResponseDto> GetSettingsAsync(
        CancellationToken cancellationToken = default);

    Task<SystemSettingsResponseDto> UpdateSettingsAsync(
        UpdateSystemSettingsRequestDto request,
        string? updatedByUserId = null,
        CancellationToken cancellationToken = default);
}
using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public interface IPropertyComparisonService
{
    Task<PropertyComparisonResponseDto> ComparePropertiesAsync(
        PropertyComparisonRequestDto request);
}
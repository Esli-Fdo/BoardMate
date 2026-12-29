using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public interface IPropertySearchService
{
    Task<PropertySearchResultDto> SearchPropertiesAsync(
        PropertySearchRequestDto request);
}
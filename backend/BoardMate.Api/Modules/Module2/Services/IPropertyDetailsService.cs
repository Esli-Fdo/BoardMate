using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public interface IPropertyDetailsService
{
    Task<PropertyDetailsResponseDto?> GetPropertyDetailsAsync(
        Guid propertyId,
        string? university = null);
}
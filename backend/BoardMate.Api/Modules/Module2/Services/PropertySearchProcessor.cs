using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public static class PropertySearchProcessor
{
    private const int MaximumPageSize = 100;

    public static PropertySearchResultDto ProcessSearch(
        IEnumerable<PropertySearchResponseDto> properties,
        PropertySearchRequestDto request,
        StudentPreferenceDto? preferences = null)
    {
        ArgumentNullException.ThrowIfNull(properties);
        ArgumentNullException.ThrowIfNull(request);

        ValidatePagination(request);

        // Apply mandatory search filters
        var filteredProperties = PropertySearchFilter
            .ApplyFilters(properties, request)
            .ToList();

        // Count matching properties before pagination
        var totalCount = filteredProperties.Count;

        IEnumerable<PropertySearchResponseDto> orderedProperties;

        var useRecommendedSorting =
            string.IsNullOrWhiteSpace(request.SortBy) ||
            string.Equals(
                request.SortBy.Trim(),
                "recommended",
                StringComparison.OrdinalIgnoreCase);

        // Apply personalized ranking when preferences exist
        if (useRecommendedSorting && preferences is not null)
        {
            orderedProperties = PropertyRankingService
                .RankProperties(filteredProperties, preferences);
        }
        else
        {
            orderedProperties = PropertySearchFilter
                .ApplySorting(filteredProperties, request.SortBy);
        }

        // Calculate the number of records to skip safely
        var skipCount =
            ((long)request.PageNumber - 1) * request.PageSize;

        // Return an empty list when the page is out of range
        var items = skipCount >= totalCount
            ? new List<PropertySearchResponseDto>()
            : orderedProperties
                .Skip((int)skipCount)
                .Take(request.PageSize)
                .ToList();

        return new PropertySearchResultDto
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize
        };
    }

    private static void ValidatePagination(
        PropertySearchRequestDto request)
    {
        if (request.PageNumber < 1)
        {
            throw new ArgumentException(
                "Page number must be at least 1.");
        }

        if (request.PageSize < 1 ||
            request.PageSize > MaximumPageSize)
        {
            throw new ArgumentException(
                $"Page size must be between 1 and {MaximumPageSize}.");
        }
    }
}
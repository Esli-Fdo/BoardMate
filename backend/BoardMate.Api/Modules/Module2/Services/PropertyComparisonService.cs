using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public static class PropertyComparisonService
{
    private const int MaximumProperties = 3;
    private const double MaximumRating = 5;

    public static PropertyComparisonResponseDto CompareProperties(
        IEnumerable<PropertyDetailsResponseDto> properties,
        PropertyComparisonRequestDto request)
    {
        ArgumentNullException.ThrowIfNull(properties);
        ArgumentNullException.ThrowIfNull(request);

        ValidateRequest(request);

        // Retrieve selected properties in the requested order
        var availableProperties = properties.ToDictionary(
            property => property.Id);

        var selectedProperties = new List<PropertyDetailsResponseDto>();

        foreach (var propertyId in request.PropertyIds)
        {
            if (!availableProperties.TryGetValue(
                propertyId, out var property))
            {
                throw new KeyNotFoundException(
                    $"Property {propertyId} was not found.");
            }

            selectedProperties.Add(property);
        }

        // Calculate the lowest known monthly rent
        var lowestRent = selectedProperties
            .Where(property => property.Rent.HasValue &&
                               property.Rent.Value >= 0)
            .Select(property => property.Rent)
            .Min();

        // Calculate the lowest known security deposit
        var lowestDeposit = selectedProperties
            .Where(property => property.DepositAmount.HasValue &&
                               property.DepositAmount.Value >= 0)
            .Select(property => property.DepositAmount)
            .Min();

        // Compare distances only for the same university
        var shortestDistance = selectedProperties
            .Where(property =>
                !string.IsNullOrWhiteSpace(request.University) &&
                string.Equals(
                    property.University?.Trim(),
                    request.University.Trim(),
                    StringComparison.OrdinalIgnoreCase) &&
                property.Distance.HasValue &&
                double.IsFinite(property.Distance.Value) &&
                property.Distance.Value >= 0)
            .Select(property => property.Distance)
            .Min();

        // Calculate the highest valid rating
        var highestRating = selectedProperties
            .Where(property =>
                property.Rating.HasValue &&
                double.IsFinite(property.Rating.Value) &&
                property.Rating.Value >= 0 &&
                property.Rating.Value <= MaximumRating)
            .Select(property => property.Rating)
            .Max();

        // Combine facilities and remove duplicates
        var allFacilities = selectedProperties
            .SelectMany(property => property.Facilities)
            .Where(facility => !string.IsNullOrWhiteSpace(facility))
            .Select(facility => facility.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(facility => facility,
                StringComparer.OrdinalIgnoreCase)
            .ToList();

        return new PropertyComparisonResponseDto
        {
            Properties = selectedProperties,
            University = request.University?.Trim(),
            LowestRent = lowestRent,
            LowestDeposit = lowestDeposit,
            ShortestDistance = shortestDistance,
            HighestRating = highestRating,
            AllFacilities = allFacilities
        };
    }

    private static void ValidateRequest(
        PropertyComparisonRequestDto request)
    {
        if (request.PropertyIds is null ||
            request.PropertyIds.Count == 0)
        {
            throw new ArgumentException(
                "Select at least one property.");
        }

        if (request.PropertyIds.Count > MaximumProperties)
        {
            throw new ArgumentException(
                $"A maximum of {MaximumProperties} properties can be compared.");
        }

        if (request.PropertyIds.Any(id => id <= 0))
        {
            throw new ArgumentException(
                "Property IDs must be positive integers.");
        }

        if (request.PropertyIds.Distinct().Count() !=
            request.PropertyIds.Count)
        {
            throw new ArgumentException(
                "Duplicate property IDs are not allowed.");
        }
    }
}
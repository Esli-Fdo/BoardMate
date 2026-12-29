
using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public static class PropertySearchFilter
{
    private const double MaximumRating = 5;
    private const double RatingWeight = 10;

    public static IEnumerable<PropertySearchResponseDto> ApplyFilters(
        IEnumerable<PropertySearchResponseDto> properties,
        PropertySearchRequestDto request)
    {
        ArgumentNullException.ThrowIfNull(properties);
        ArgumentNullException.ThrowIfNull(request);

        ValidateRequest(request);

        var results = properties;

        // Filter properties by university
        if (!string.IsNullOrWhiteSpace(request.University))
        {
            var university = request.University.Trim();

            results = results.Where(property =>
                string.Equals(
                    property.University,
                    university,
                    StringComparison.OrdinalIgnoreCase));
        }

        // Filter properties by location
        if (!string.IsNullOrWhiteSpace(request.Location))
        {
            var tokens = request.Location.Split(
                new[] { ' ', ',', '/' },
                StringSplitOptions.RemoveEmptyEntries |
                StringSplitOptions.TrimEntries);

            if (tokens.Length > 0)
            {
                results = results.Where(property =>
                {
                    var searchableText =
                        $"{property.Location} {property.City} " +
                        $"{property.Area} {property.FullAddress}";

                    return tokens.Any(token =>
                        searchableText.Contains(
                            token,
                            StringComparison.OrdinalIgnoreCase));
                });
            }
        }

        // Filter properties by minimum rent
        if (request.MinRent.HasValue)
        {
            var minRent = request.MinRent.Value;

            results = results.Where(property =>
                property.Rent >= minRent);
        }

        // Filter properties by maximum rent
        if (request.MaxRent.HasValue)
        {
            var maxRent = request.MaxRent.Value;

            results = results.Where(property =>
                property.Rent <= maxRent);
        }

        // Filter properties by room type
        if (!string.IsNullOrWhiteSpace(request.RoomType))
        {
            var roomType = request.RoomType.Trim();

            results = results.Where(property =>
                string.Equals(
                    property.RoomType,
                    roomType,
                    StringComparison.OrdinalIgnoreCase));
        }

        // Filter properties by gender preference
        if (!string.IsNullOrWhiteSpace(request.Gender) &&
            !string.Equals(
                request.Gender.Trim(),
                "Any Gender",
                StringComparison.OrdinalIgnoreCase))
        {
            var gender = request.Gender.Trim();

            results = results.Where(property =>
                string.Equals(
                    property.Gender,
                    gender,
                    StringComparison.OrdinalIgnoreCase) ||
                string.Equals(
                    property.Gender,
                    "Any Gender",
                    StringComparison.OrdinalIgnoreCase));
        }

        // Filter properties by move-in date
        if (request.MoveInDate.HasValue)
        {
            var moveInDate = request.MoveInDate.Value;

            results = results.Where(property =>
                property.AvailableFrom.HasValue &&
                property.AvailableFrom.Value <= moveInDate);
        }

        // Filter properties by maximum distance
        if (request.MaxDistance.HasValue)
        {
            var maxDistance = request.MaxDistance.Value;

            results = results.Where(property =>
                IsValidDistance(property.Distance) &&
                property.Distance!.Value <= maxDistance);
        }

        // Filter properties by required facilities
        var requiredFacilities = NormalizeFacilities(
            request.Facilities);

        if (requiredFacilities.Count > 0)
        {
            results = results.Where(property =>
            {
                var availableFacilities = NormalizeFacilities(
                    property.Facilities);

                return requiredFacilities.All(
                    availableFacilities.Contains);
            });
        }

        // Include only confirmed verified properties
        if (request.VerifiedOnly)
        {
            results = results.Where(property =>
                property.IsVerified);
        }

        return results;
    }

    public static IEnumerable<PropertySearchResponseDto> ApplySorting(
        IEnumerable<PropertySearchResponseDto> properties,
        string? sortBy)
    {
        ArgumentNullException.ThrowIfNull(properties);

        var sortOption = string.IsNullOrWhiteSpace(sortBy)
            ? "recommended"
            : sortBy.Trim().ToLowerInvariant();

        var sortedResults = sortOption switch
        {
            "pricelow" => properties
                .OrderBy(property => property.Rent),

            "pricehigh" => properties
                .OrderByDescending(property => property.Rent),

            "distance" => properties
                .OrderBy(property =>
                    !IsValidDistance(property.Distance))
                .ThenBy(property =>
                    IsValidDistance(property.Distance)
                        ? property.Distance!.Value
                        : double.PositiveInfinity),

            "rating" => properties
                .OrderBy(property =>
                    !IsValidRating(property.Rating))
                .ThenByDescending(property =>
                    IsValidRating(property.Rating)
                        ? property.Rating!.Value
                        : double.NegativeInfinity),

            "recommended" => properties
                .OrderByDescending(property =>
                    CalculateRecommendationScore(property)),

            _ => throw new ArgumentException(
                "Invalid sorting option.")
        };

        // Keep the ordering consistent when values are equal
        return sortedResults
            .ThenBy(property => property.Id, StringComparer.Ordinal);
    }

    private static double CalculateRecommendationScore(
        PropertySearchResponseDto property)
    {
        if (!IsValidRating(property.Rating) ||
            !IsValidDistance(property.Distance))
        {
            return double.NegativeInfinity;
        }

        return property.Rating!.Value * RatingWeight
            - property.Distance!.Value;
    }

    private static bool IsValidDistance(double? distance)
    {
        return distance.HasValue &&
               double.IsFinite(distance.Value) &&
               distance.Value >= 0;
    }

    private static bool IsValidRating(double? rating)
    {
        return rating.HasValue &&
               double.IsFinite(rating.Value) &&
               rating.Value >= 0 &&
               rating.Value <= MaximumRating;
    }

    private static HashSet<string> NormalizeFacilities(
        IEnumerable<string>? facilities)
    {
        return (facilities ?? Enumerable.Empty<string>())
            .Where(facility =>
                !string.IsNullOrWhiteSpace(facility))
            .Select(facility => facility.Trim())
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    private static void ValidateRequest(
        PropertySearchRequestDto request)
    {
        // Validate the rent range
        if (request.MinRent < 0 || request.MaxRent < 0)
        {
            throw new ArgumentException(
                "Rent values cannot be negative.");
        }

        if (request.MinRent.HasValue &&
            request.MaxRent.HasValue &&
            request.MinRent.Value > request.MaxRent.Value)
        {
            throw new ArgumentException(
                "Minimum rent cannot exceed maximum rent.");
        }

        // Validate maximum distance
        if (request.MaxDistance.HasValue &&
            !IsValidDistance(request.MaxDistance))
        {
            throw new ArgumentException(
                "Maximum distance must be a valid non-negative number.");
        }
    }
}

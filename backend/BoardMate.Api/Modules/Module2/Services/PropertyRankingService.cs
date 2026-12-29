using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public static class PropertyRankingService
{
    private const double BudgetWeight = 30;
    private const double DistanceWeight = 25;
    private const double FacilitiesWeight = 25;
    private const double RoomTypeWeight = 10;
    private const double RatingWeight = 10;
    private const double MaximumRating = 5;

    public static List<PropertySearchResponseDto> RankProperties(
        IEnumerable<PropertySearchResponseDto> properties,
        StudentPreferenceDto preferences)
    {
        ArgumentNullException.ThrowIfNull(properties);
        ArgumentNullException.ThrowIfNull(preferences);

        ValidatePreferences(preferences);

        return properties
            .OrderByDescending(property =>
                CalculateScore(property, preferences))
            .ThenBy(property => property.Id, StringComparer.Ordinal)
            .ToList();
    }

    public static double CalculateScore(
        PropertySearchResponseDto property,
        StudentPreferenceDto preferences)
    {
        ArgumentNullException.ThrowIfNull(property);
        ArgumentNullException.ThrowIfNull(preferences);

        ValidatePreferences(preferences);

        double totalScore = 0;
        double totalWeight = 0;

        // Budget suitability
        if (preferences.MinRent.HasValue ||
            preferences.MaxRent.HasValue)
        {
            totalScore += CalculateBudgetScore(
                property.Rent, preferences) * BudgetWeight;

            totalWeight += BudgetWeight;
        }

        // Distance suitability
        if (preferences.MaxDistance.HasValue)
        {
            totalScore += CalculateDistanceScore(
                property.Distance,
                preferences.MaxDistance.Value) * DistanceWeight;

            totalWeight += DistanceWeight;
        }

        // Preferred facilities
        var preferredFacilities = NormalizeValues(
            preferences.Facilities);

        if (preferredFacilities.Count > 0)
        {
            var availableFacilities = NormalizeValues(
                property.Facilities);

            var matchedCount = preferredFacilities.Count(
                facility => availableFacilities.Contains(facility));

            totalScore +=
                ((double)matchedCount / preferredFacilities.Count)
                * FacilitiesWeight;

            totalWeight += FacilitiesWeight;
        }

        // Preferred room types
        var preferredRoomTypes = NormalizeValues(
            preferences.RoomTypes);

        if (preferredRoomTypes.Count > 0)
        {
            var roomTypeMatches = preferredRoomTypes.Contains(
                property.RoomType?.Trim() ?? string.Empty);

            totalScore += roomTypeMatches ? RoomTypeWeight : 0;
            totalWeight += RoomTypeWeight;
        }

        // Property rating
        if (property.Rating.HasValue &&
            double.IsFinite(property.Rating.Value) &&
            property.Rating.Value >= 0 &&
            property.Rating.Value <= MaximumRating)
        {
            totalScore +=
                (property.Rating.Value / MaximumRating)
                * RatingWeight;
        }

        totalWeight += RatingWeight;

        // Normalize the final score to a scale of 0 to 100
        return totalWeight > 0
            ? (totalScore / totalWeight) * 100
            : 0;
    }

    private static double CalculateBudgetScore(
        decimal rent,
        StudentPreferenceDto preferences)
    {
        if (rent < 0)
        {
            return 0;
        }

        if (preferences.MinRent.HasValue &&
            rent < preferences.MinRent.Value)
        {
            return (double)(rent / preferences.MinRent.Value);
        }

        if (preferences.MaxRent.HasValue &&
            rent > preferences.MaxRent.Value)
        {
            return (double)(preferences.MaxRent.Value / rent);
        }

        return 1;
    }

    private static double CalculateDistanceScore(
        double? distance,
        double maxDistance)
    {
        if (!distance.HasValue ||
            !double.IsFinite(distance.Value) ||
            distance.Value < 0)
        {
            return 0;
        }

        if (maxDistance == 0)
        {
            return distance.Value == 0 ? 1 : 0;
        }

        return Math.Clamp(
            1 - (distance.Value / maxDistance),
            0,
            1);
    }

    private static HashSet<string> NormalizeValues(
        IEnumerable<string>? values)
    {
        return (values ?? Enumerable.Empty<string>())
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Select(value => value.Trim())
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    private static void ValidatePreferences(
        StudentPreferenceDto preferences)
    {
        if (preferences.MinRent < 0 ||
            preferences.MaxRent < 0)
        {
            throw new ArgumentException(
                "Rent preferences cannot be negative.");
        }

        if (preferences.MinRent.HasValue &&
            preferences.MaxRent.HasValue &&
            preferences.MinRent.Value >
            preferences.MaxRent.Value)
        {
            throw new ArgumentException(
                "Minimum rent cannot exceed maximum rent.");
        }

        if (preferences.MaxDistance.HasValue &&
            (!double.IsFinite(preferences.MaxDistance.Value) ||
             preferences.MaxDistance.Value < 0))
        {
            throw new ArgumentException(
                "Maximum distance must be a valid non-negative number.");
        }
    }
}
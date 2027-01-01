using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Services;
using Xunit;

namespace BoardMate.Tests.Module2;

public class PropertyRankingServiceTests
{
    private static StudentPreferenceDto CreatePreferences()
    {
        return new StudentPreferenceDto
        {
            MinRent = 10000,
            MaxRent = 15000,
            MaxDistance = 5,
            RoomTypes = new() { "Single Room" },
            Facilities = new() { "Wi-Fi", "Kitchen" }
        };
    }

    private static PropertySearchResponseDto CreateProperty()
    {
        return new PropertySearchResponseDto
        {
            Id = 1,
            Rent = 12000,
            Distance = 0,
            Rating = 5,
            RoomType = "Single Room",
            Facilities = new() { "Wi-Fi", "Kitchen" }
        };
    }

    [Fact]
    public void CalculateScore_PerfectMatch_Returns100()
    {
        var property = CreateProperty();
        var preferences = CreatePreferences();

        var score = PropertyRankingService.CalculateScore(
            property, preferences);

        Assert.Equal(100.0, score, 5);
    }

    [Fact]
    public void CalculateScore_OverBudget_ReducesScore()
    {
        var property = CreateProperty();
        property.Rent = 30000;

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(85.0, score, 5);
    }

    [Fact]
    public void CalculateScore_BelowMinimumBudget_ReducesScore()
    {
        var property = CreateProperty();
        property.Rent = 5000;

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(85.0, score, 5);
    }

    [Fact]
    public void CalculateScore_CloserProperty_GetsHigherScore()
    {
        var nearProperty = CreateProperty();
        nearProperty.Distance = 1;

        var farProperty = CreateProperty();
        farProperty.Distance = 4;

        var preferences = CreatePreferences();

        var nearScore = PropertyRankingService.CalculateScore(
            nearProperty, preferences);

        var farScore = PropertyRankingService.CalculateScore(
            farProperty, preferences);

        Assert.True(nearScore > farScore);
    }

    [Fact]
    public void CalculateScore_PartialFacilities_ReturnsPartialScore()
    {
        var property = CreateProperty();
        property.Facilities = new() { "Wi-Fi" };

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(87.5, score, 5);
    }

    [Fact]
    public void CalculateScore_FacilityNames_AreCaseInsensitive()
    {
        var property = CreateProperty();
        property.Facilities = new()
        {
            " wi-fi ",
            "KITCHEN",
            "Wi-Fi"
        };

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(100.0, score, 5);
    }

    [Fact]
    public void CalculateScore_DuplicatePreferences_DoNotReduceScore()
    {
        var preferences = CreatePreferences();
        preferences.Facilities = new()
        {
            "Wi-Fi",
            "Kitchen",
            "wi-fi"
        };

        var score = PropertyRankingService.CalculateScore(
            CreateProperty(), preferences);

        Assert.Equal(100.0, score, 5);
    }

    [Fact]
    public void CalculateScore_UnmatchedRoomType_ReducesScore()
    {
        var property = CreateProperty();
        property.RoomType = "Shared Room";

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(90.0, score, 5);
    }

    [Fact]
    public void CalculateScore_MultipleRoomPreferences_AcceptsAnyMatch()
    {
        var preferences = CreatePreferences();
        preferences.RoomTypes = new()
        {
            "Single Room",
            "Shared Room"
        };

        var property = CreateProperty();
        property.RoomType = "Shared Room";

        var score = PropertyRankingService.CalculateScore(
            property, preferences);

        Assert.Equal(100.0, score, 5);
    }

    [Theory]
    [InlineData(null)]
    [InlineData(-1.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void CalculateScore_InvalidDistance_GetsNoDistancePoints(
        double? invalidDistance)
    {
        var property = CreateProperty();
        property.Distance = invalidDistance;

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(75.0, score, 5);
    }

    [Theory]
    [InlineData(null)]
    [InlineData(-1.0)]
    [InlineData(8.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void CalculateScore_InvalidRating_GetsNoRatingPoints(
        double? invalidRating)
    {
        var property = CreateProperty();
        property.Rating = invalidRating;

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(90.0, score, 5);
    }

    [Fact]
    public void CalculateScore_WithoutPreferences_UsesRatingOnly()
    {
        var property = CreateProperty();
        property.Rating = 4;

        var preferences = new StudentPreferenceDto();

        var score = PropertyRankingService.CalculateScore(
            property, preferences);

        Assert.Equal(80.0, score, 5);
    }

    [Fact]
    public void CalculateScore_NullFacilities_HandlesSafely()
    {
        var property = CreateProperty();
        property.Facilities = null!;

        var score = PropertyRankingService.CalculateScore(
            property, CreatePreferences());

        Assert.Equal(75.0, score, 5);
    }

    [Fact]
    public void RankProperties_ReturnsHighestScoreFirst()
    {
        var bestProperty = CreateProperty();
        bestProperty.Id = 1;

        var averageProperty = CreateProperty();
        averageProperty.Id = 2;
        averageProperty.Distance = 3;

        var lowProperty = CreateProperty();
        lowProperty.Id = 3;
        lowProperty.Rent = 30000;
        lowProperty.Distance = 5;

        var properties = new List<PropertySearchResponseDto>
        {
            lowProperty,
            averageProperty,
            bestProperty
        };

        var result = PropertyRankingService.RankProperties(
            properties, CreatePreferences());

        Assert.Equal(
            new[] { 1, 2, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void RankProperties_EqualScores_UsesPropertyId()
    {
        var firstProperty = CreateProperty();
        firstProperty.Id = 1;

        var secondProperty = CreateProperty();
        secondProperty.Id = 2;

        var properties = new List<PropertySearchResponseDto>
        {
            secondProperty,
            firstProperty
        };

        var result = PropertyRankingService.RankProperties(
            properties, CreatePreferences());

        Assert.Equal(
            new[] { 1, 2 },
            result.Select(property => property.Id));
    }

    // Verify numeric ID ordering when properties have equal scores
    [Fact]
    public void RankProperties_EqualScores_UsesNumericIdOrder()
    {
        var firstProperty = CreateProperty();
        firstProperty.Id = 10;

        var secondProperty = CreateProperty();
        secondProperty.Id = 2;

        var thirdProperty = CreateProperty();
        thirdProperty.Id = 1;

        var properties = new List<PropertySearchResponseDto>
        {
            firstProperty,
            secondProperty,
            thirdProperty
        };

        var result = PropertyRankingService.RankProperties(
            properties, CreatePreferences());

        Assert.Equal(
            new[] { 1, 2, 10 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void RankProperties_EmptyCollection_ReturnsEmptyResult()
    {
        var properties = new List<PropertySearchResponseDto>();

        var result = PropertyRankingService.RankProperties(
            properties, CreatePreferences());

        Assert.Empty(result);
    }

    [Fact]
    public void CalculateScore_InvalidBudgetRange_ThrowsException()
    {
        var preferences = CreatePreferences();
        preferences.MinRent = 20000;
        preferences.MaxRent = 10000;

        Assert.Throws<ArgumentException>(() =>
            PropertyRankingService.CalculateScore(
                CreateProperty(), preferences));
    }

    [Fact]
    public void CalculateScore_NegativeBudget_ThrowsException()
    {
        var preferences = CreatePreferences();
        preferences.MinRent = -1000;

        Assert.Throws<ArgumentException>(() =>
            PropertyRankingService.CalculateScore(
                CreateProperty(), preferences));
    }

    [Theory]
    [InlineData(-1.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void CalculateScore_InvalidMaximumDistance_ThrowsException(
        double invalidDistance)
    {
        var preferences = CreatePreferences();
        preferences.MaxDistance = invalidDistance;

        Assert.Throws<ArgumentException>(() =>
            PropertyRankingService.CalculateScore(
                CreateProperty(), preferences));
    }
}
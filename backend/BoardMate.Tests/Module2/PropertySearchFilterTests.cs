using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Services;
using Xunit;

namespace BoardMate.Tests.Module2;

public class PropertySearchFilterTests
{
    // Create independent sample data for each test
    private static List<PropertySearchResponseDto> CreateProperties()
    {
        return new List<PropertySearchResponseDto>
        {
            new()
            {
                Id = 1,
                Title = "Green Residence",
                University = "University of Moratuwa",
                Location = "Katubedda",
                City = "Moratuwa",
                Rent = 12000,
                RoomType = "Single Room",
                Gender = "Girls Only",
                Distance = 1,
                Rating = 4.5,
                AvailableFrom = new DateOnly(2027, 1, 1),
                Facilities = new() { "Wi-Fi", "Kitchen" },
                IsVerified = true,
                VerifiedType = "Approved"
            },
            new()
            {
                Id = 2,
                Title = "City Residence",
                University = "University of Colombo",
                Location = "Bambalapitiya",
                City = "Colombo",
                Rent = 20000,
                RoomType = "Shared Room",
                Gender = "Boys Only",
                Distance = 3,
                Rating = 4.8,
                AvailableFrom = new DateOnly(2027, 2, 1),
                Facilities = new() { "Wi-Fi" },
                IsVerified = false,
                VerifiedType = "Pending"
            },
            new()
            {
                Id = 3,
                Title = "Lake Residence",
                University = "University of Moratuwa",
                Location = "Rawathawatta",
                City = "Moratuwa",
                Rent = 15000,
                RoomType = "Single Room",
                Gender = "Any Gender",
                Distance = 2,
                Rating = 4.0,
                AvailableFrom = new DateOnly(2027, 1, 15),
                Facilities = new() { "Wi-Fi", "Kitchen", "Parking" },
                IsVerified = false,
                VerifiedType = "Rejected"
            }
        };
    }

    [Fact]
    public void ApplyFilters_WithoutFilters_ReturnsAllProperties()
    {
        var properties = CreateProperties();
        var request = new PropertySearchRequestDto();

        var result = PropertySearchFilter.ApplyFilters(
            properties, request);

        Assert.Equal(3, result.Count());
    }

    [Fact]
    public void ApplyFilters_ByUniversity_ReturnsMatchingProperties()
    {
        var request = new PropertySearchRequestDto
        {
            University = "university of moratuwa"
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByLocation_ReturnsMatchingProperties()
    {
        var request = new PropertySearchRequestDto
        {
            Location = "katubedda"
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(1, Assert.Single(result).Id);
    }

    [Fact]
    public void ApplyFilters_ByRent_IncludesBoundaryValues()
    {
        var request = new PropertySearchRequestDto
        {
            MinRent = 12000,
            MaxRent = 15000
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByRoomType_ReturnsMatchingProperties()
    {
        var request = new PropertySearchRequestDto
        {
            RoomType = "Single Room"
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByGender_IncludesAnyGenderProperties()
    {
        var request = new PropertySearchRequestDto
        {
            Gender = "Girls Only"
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByMoveInDate_ReturnsAvailableProperties()
    {
        var request = new PropertySearchRequestDto
        {
            MoveInDate = new DateOnly(2027, 1, 15)
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByDistance_IncludesBoundaryValues()
    {
        var request = new PropertySearchRequestDto
        {
            MaxDistance = 2
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_ByFacilities_RequiresAllFacilities()
    {
        var request = new PropertySearchRequestDto
        {
            Facilities = new() { " wi-fi ", "KITCHEN", "Wi-Fi" }
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(
            new[] { 1, 3 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_VerifiedOnly_ExcludesPendingAndRejected()
    {
        var request = new PropertySearchRequestDto
        {
            VerifiedOnly = true
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(1, Assert.Single(result).Id);
    }

    [Fact]
    public void ApplyFilters_WithMultipleFilters_ReturnsMatchingProperty()
    {
        var request = new PropertySearchRequestDto
        {
            University = "University of Moratuwa",
            MaxRent = 13000,
            RoomType = "Single Room",
            MaxDistance = 2,
            Facilities = new() { "Wi-Fi", "Kitchen" },
            VerifiedOnly = true
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Equal(1, Assert.Single(result).Id);
    }

    [Fact]
    public void ApplyFilters_WithNoMatches_ReturnsEmptyResult()
    {
        var request = new PropertySearchRequestDto
        {
            MaxRent = 1000
        };

        var result = PropertySearchFilter.ApplyFilters(
            CreateProperties(), request);

        Assert.Empty(result);
    }

    [Fact]
    public void ApplyFilters_WithNullFacilities_HandlesSafely()
    {
        var properties = CreateProperties();
        properties[0].Facilities = null!;

        var request = new PropertySearchRequestDto
        {
            Facilities = new() { "Kitchen" }
        };

        var result = PropertySearchFilter.ApplyFilters(
            properties, request);

        Assert.Equal(3, Assert.Single(result).Id);
    }

    [Theory]
    [InlineData("priceLow", 1, 3, 2)]
    [InlineData("priceHigh", 2, 3, 1)]
    [InlineData("distance", 1, 3, 2)]
    [InlineData("rating", 2, 1, 3)]
    [InlineData("recommended", 2, 1, 3)]
    public void ApplySorting_ReturnsCorrectOrder(
        string sortBy,
        int firstId,
        int secondId,
        int thirdId)
    {
        var result = PropertySearchFilter.ApplySorting(
            CreateProperties(), sortBy);

        Assert.Equal(
            new[] { firstId, secondId, thirdId },
            result.Select(property => property.Id));
    }

    [Theory]
    [InlineData(null)]
    [InlineData(-1.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void ApplySorting_InvalidDistance_PlacesPropertyLast(
        double? invalidDistance)
    {
        var properties = CreateProperties();
        properties[0].Distance = invalidDistance;

        var result = PropertySearchFilter.ApplySorting(
            properties, "distance");

        Assert.Equal(1, result.Last().Id);
    }

    [Theory]
    [InlineData(null)]
    [InlineData(-1.0)]
    [InlineData(8.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void ApplySorting_InvalidRating_PlacesPropertyLast(
        double? invalidRating)
    {
        var properties = CreateProperties();
        properties[0].Rating = invalidRating;

        var result = PropertySearchFilter.ApplySorting(
            properties, "rating");

        Assert.Equal(1, result.Last().Id);
    }

    [Fact]
    public void ApplySorting_InvalidRecommendationData_PlacesPropertyLast()
    {
        var properties = CreateProperties();
        properties[0].Rating = 8;

        var result = PropertySearchFilter.ApplySorting(
            properties, "recommended");

        Assert.Equal(1, result.Last().Id);
    }

    [Fact]
    public void ApplySorting_EqualValues_UsesPropertyId()
    {
        var properties = CreateProperties();

        foreach (var property in properties)
        {
            property.Rent = 15000;
        }

        properties.Reverse();

        var result = PropertySearchFilter.ApplySorting(
            properties, "priceLow");

        Assert.Equal(
            new[] { 1, 2, 3 },
            result.Select(property => property.Id));
    }

    // Verify numeric ordering instead of string ordering
    [Fact]
    public void ApplySorting_EqualValues_UsesNumericIdOrder()
    {
        var properties = CreateProperties();

        properties[0].Id = 10;
        properties[1].Id = 2;
        properties[2].Id = 1;

        foreach (var property in properties)
        {
            property.Rent = 15000;
        }

        var result = PropertySearchFilter.ApplySorting(
            properties, "priceLow");

        Assert.Equal(
            new[] { 1, 2, 10 },
            result.Select(property => property.Id));
    }

    [Fact]
    public void ApplyFilters_InvalidRentRange_ThrowsException()
    {
        var request = new PropertySearchRequestDto
        {
            MinRent = 20000,
            MaxRent = 10000
        };

        Assert.Throws<ArgumentException>(() =>
            PropertySearchFilter.ApplyFilters(
                CreateProperties(), request));
    }

    [Fact]
    public void ApplyFilters_NegativeRent_ThrowsException()
    {
        var request = new PropertySearchRequestDto
        {
            MinRent = -1000
        };

        Assert.Throws<ArgumentException>(() =>
            PropertySearchFilter.ApplyFilters(
                CreateProperties(), request));
    }

    [Theory]
    [InlineData(-1.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void ApplyFilters_InvalidDistance_ThrowsException(
        double invalidDistance)
    {
        var request = new PropertySearchRequestDto
        {
            MaxDistance = invalidDistance
        };

        Assert.Throws<ArgumentException>(() =>
            PropertySearchFilter.ApplyFilters(
                CreateProperties(), request));
    }

    [Fact]
    public void ApplySorting_InvalidOption_ThrowsException()
    {
        Assert.Throws<ArgumentException>(() =>
            PropertySearchFilter.ApplySorting(
                CreateProperties(), "invalid"));
    }
}
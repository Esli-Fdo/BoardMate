using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Services;
using Xunit;

namespace BoardMate.Tests.Module2;

public class PropertyComparisonServiceTests
{
    private static List<PropertyDetailsResponseDto> CreateProperties()
    {
        return new List<PropertyDetailsResponseDto>
        {
            new()
            {
                Id = 1,
                Title = "Green Residence",
                University = "University of Moratuwa",
                Rent = 12000,
                DepositAmount = 24000,
                Distance = 1.5,
                Rating = 4.5,
                Facilities = new() { "Wi-Fi", "Kitchen" }
            },
            new()
            {
                Id = 2,
                Title = "City Residence",
                University = "University of Moratuwa",
                Rent = 18000,
                DepositAmount = 18000,
                Distance = 0.5,
                Rating = 4.8,
                Facilities = new() { "wi-fi", "Parking" }
            },
            new()
            {
                Id = 3,
                Title = "Lake Residence",
                University = "University of Moratuwa",
                Rent = 15000,
                DepositAmount = 30000,
                Distance = 2,
                Rating = 4.2,
                Facilities = new() { "Kitchen", "Study Desk" }
            }
        };
    }

    private static PropertyComparisonRequestDto CreateRequest(
        List<PropertyDetailsResponseDto> properties)
    {
        return new PropertyComparisonRequestDto
        {
            PropertyIds = properties
                .Select(property => property.Id)
                .ToList(),

            University = "University of Moratuwa"
        };
    }

    [Fact]
    public void CompareProperties_ReturnsSelectedProperties()
    {
        var properties = CreateProperties();
        var request = CreateRequest(properties);

        var result = PropertyComparisonService.CompareProperties(
            properties, request);

        Assert.Equal(3, result.TotalProperties);
        Assert.Equal(3, result.Properties.Count);
    }

    [Fact]
    public void CompareProperties_ReturnsLowestRent()
    {
        var properties = CreateProperties();

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(12000m, result.LowestRent);
    }

    [Fact]
    public void CompareProperties_ReturnsLowestDeposit()
    {
        var properties = CreateProperties();

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(18000m, result.LowestDeposit);
    }

    [Fact]
    public void CompareProperties_ReturnsShortestDistance()
    {
        var properties = CreateProperties();

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(0.5, result.ShortestDistance);
    }

    [Fact]
    public void CompareProperties_ReturnsHighestRating()
    {
        var properties = CreateProperties();

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(4.8, result.HighestRating);
    }

    [Fact]
    public void CompareProperties_RemovesDuplicateFacilities()
    {
        var properties = CreateProperties();

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(4, result.AllFacilities.Count);

        Assert.Equal(
            new[] { "Kitchen", "Parking", "Study Desk", "Wi-Fi" },
            result.AllFacilities,
            StringComparer.OrdinalIgnoreCase);
    }

    [Fact]
    public void CompareProperties_PreservesRequestedOrder()
    {
        var properties = CreateProperties();

        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new()
            {
                properties[2].Id,
                properties[0].Id
            },
            University = "University of Moratuwa"
        };

        var result = PropertyComparisonService.CompareProperties(
            properties, request);

        Assert.Equal(
            request.PropertyIds,
            result.Properties.Select(property => property.Id));
    }

    [Fact]
    public void CompareProperties_UsesOnlySelectedProperties()
    {
        var properties = CreateProperties();

        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new()
            {
                properties[1].Id,
                properties[2].Id
            },
            University = "University of Moratuwa"
        };

        var result = PropertyComparisonService.CompareProperties(
            properties, request);

        Assert.Equal(2, result.TotalProperties);
        Assert.Equal(15000m, result.LowestRent);
    }

    [Fact]
    public void CompareProperties_SingleProperty_ReturnsResult()
    {
        var properties = CreateProperties();

        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new() { properties[0].Id },
            University = "University of Moratuwa"
        };

        var result = PropertyComparisonService.CompareProperties(
            properties, request);

        Assert.Equal(1, result.TotalProperties);
        Assert.Equal(12000m, result.LowestRent);
    }

    [Fact]
    public void CompareProperties_MissingValues_AreIgnored()
    {
        var properties = CreateProperties();

        properties[0].Rent = null;
        properties[0].DepositAmount = null;
        properties[0].Distance = null;
        properties[0].Rating = null;

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(15000m, result.LowestRent);
        Assert.Equal(18000m, result.LowestDeposit);
        Assert.Equal(0.5, result.ShortestDistance);
        Assert.Equal(4.8, result.HighestRating);
    }

    [Fact]
    public void CompareProperties_AllValuesMissing_ReturnsNull()
    {
        var properties = CreateProperties();

        foreach (var property in properties)
        {
            property.Rent = null;
            property.DepositAmount = null;
            property.Distance = null;
            property.Rating = null;
        }

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Null(result.LowestRent);
        Assert.Null(result.LowestDeposit);
        Assert.Null(result.ShortestDistance);
        Assert.Null(result.HighestRating);
    }

    [Fact]
    public void CompareProperties_NegativeValues_AreIgnored()
    {
        var properties = CreateProperties();

        properties[0].Rent = -1000;
        properties[0].DepositAmount = -500;
        properties[0].Distance = -2;

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(15000m, result.LowestRent);
        Assert.Equal(18000m, result.LowestDeposit);
        Assert.Equal(0.5, result.ShortestDistance);
    }

    [Theory]
    [InlineData(-1.0)]
    [InlineData(8.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void CompareProperties_InvalidRating_IsIgnored(
        double invalidRating)
    {
        var properties = CreateProperties();

        properties[1].Rating = invalidRating;

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(4.5, result.HighestRating);
    }

    [Theory]
    [InlineData(-1.0)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void CompareProperties_InvalidDistance_IsIgnored(
        double invalidDistance)
    {
        var properties = CreateProperties();

        properties[1].Distance = invalidDistance;

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(1.5, result.ShortestDistance);
    }

    [Fact]
    public void CompareProperties_DifferentUniversity_ExcludesDistance()
    {
        var properties = CreateProperties();

        properties[1].University = "University of Colombo";

        var result = PropertyComparisonService.CompareProperties(
            properties, CreateRequest(properties));

        Assert.Equal(1.5, result.ShortestDistance);
    }

    [Fact]
    public void CompareProperties_WithoutUniversity_ReturnsNullDistance()
    {
        var properties = CreateProperties();
        var request = CreateRequest(properties);

        request.University = null;

        var result = PropertyComparisonService.CompareProperties(
            properties, request);

        Assert.Null(result.ShortestDistance);
    }

    [Fact]
    public void CompareProperties_EmptyIds_ThrowsException()
    {
        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new()
        };

        Assert.Throws<ArgumentException>(() =>
            PropertyComparisonService.CompareProperties(
                CreateProperties(), request));
    }

    [Fact]
    public void CompareProperties_MoreThanThreeIds_ThrowsException()
    {
        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new()
            {
                1,
                2,
                3,
                4
            }
        };

        Assert.Throws<ArgumentException>(() =>
            PropertyComparisonService.CompareProperties(
                CreateProperties(), request));
    }

    [Fact]
    public void CompareProperties_DuplicateIds_ThrowsException()
    {
        var properties = CreateProperties();

        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new()
            {
                properties[0].Id,
                properties[0].Id
            }
        };

        Assert.Throws<ArgumentException>(() =>
            PropertyComparisonService.CompareProperties(
                properties, request));
    }

    // Verify that zero and negative property IDs are rejected
    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void CompareProperties_InvalidId_ThrowsException(
        int invalidId)
    {
        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new() { invalidId }
        };

        Assert.Throws<ArgumentException>(() =>
            PropertyComparisonService.CompareProperties(
                CreateProperties(), request));
    }

    // Verify that a valid but unknown property ID is rejected
    [Fact]
    public void CompareProperties_UnknownPropertyId_ThrowsException()
    {
        var request = new PropertyComparisonRequestDto
        {
            PropertyIds = new() { 999 }
        };

        Assert.Throws<KeyNotFoundException>(() =>
            PropertyComparisonService.CompareProperties(
                CreateProperties(), request));
    }
}
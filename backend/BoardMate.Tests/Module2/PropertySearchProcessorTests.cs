
using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Services;
using Xunit;

namespace BoardMate.Tests.Module2;

public class PropertySearchProcessorTests
{
    private static List<PropertySearchResponseDto> CreateProperties()
    {
        return Enumerable.Range(1, 25)
            .Select(number => new PropertySearchResponseDto
            {
                Id = $"P{number:D2}",
                Title = $"Property {number}",
                University = "University of Moratuwa",
                Rent = number * 1000,
                Distance = number,
                Rating = 4,
                RoomType = "Single Room",
                Facilities = new() { "Wi-Fi" },
                IsVerified = true
            })
            .ToList();
    }

    [Fact]
    public void ProcessSearch_FirstPage_ReturnsCorrectItems()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 1,
            PageSize = 10,
            SortBy = "priceLow"
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(10, result.Items.Count);
        Assert.Equal(25, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal("P01", result.Items.First().Id);
        Assert.Equal("P10", result.Items.Last().Id);
        Assert.False(result.HasPreviousPage);
        Assert.True(result.HasNextPage);
    }

    [Fact]
    public void ProcessSearch_SecondPage_ReturnsCorrectItems()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 2,
            PageSize = 10,
            SortBy = "priceLow"
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(10, result.Items.Count);
        Assert.Equal("P11", result.Items.First().Id);
        Assert.Equal("P20", result.Items.Last().Id);
        Assert.True(result.HasPreviousPage);
        Assert.True(result.HasNextPage);
    }

    [Fact]
    public void ProcessSearch_LastPage_ReturnsRemainingItems()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 3,
            PageSize = 10,
            SortBy = "priceLow"
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(5, result.Items.Count);
        Assert.Equal("P21", result.Items.First().Id);
        Assert.Equal("P25", result.Items.Last().Id);
        Assert.True(result.HasPreviousPage);
        Assert.False(result.HasNextPage);
    }

    [Fact]
    public void ProcessSearch_OutOfRangePage_ReturnsEmptyItems()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 4,
            PageSize = 10
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Empty(result.Items);
        Assert.Equal(25, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.False(result.HasNextPage);
    }

    [Fact]
    public void ProcessSearch_FiltersBeforePagination()
    {
        var request = new PropertySearchRequestDto
        {
            MinRent = 11000,
            MaxRent = 15000,
            PageNumber = 1,
            PageSize = 3,
            SortBy = "priceLow"
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(5, result.TotalCount);
        Assert.Equal(2, result.TotalPages);
        Assert.Equal(3, result.Items.Count);

        Assert.Equal(
            new[] { "P11", "P12", "P13" },
            result.Items.Select(property => property.Id));
    }

    [Fact]
    public void ProcessSearch_SortsBeforePagination()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 1,
            PageSize = 3,
            SortBy = "priceHigh"
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(
            new[] { "P25", "P24", "P23" },
            result.Items.Select(property => property.Id));
    }

    [Fact]
    public void ProcessSearch_NoMatchingProperties_ReturnsEmptyResult()
    {
        var request = new PropertySearchRequestDto
        {
            MaxRent = 500
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Empty(result.Items);
        Assert.Equal(0, result.TotalCount);
        Assert.Equal(0, result.TotalPages);
        Assert.False(result.HasNextPage);
        Assert.False(result.HasPreviousPage);
    }

    [Fact]
    public void ProcessSearch_RecommendedWithPreferences_UsesRanking()
    {
        var request = new PropertySearchRequestDto
        {
            SortBy = "recommended",
            PageSize = 5
        };

        var preferences = new StudentPreferenceDto
        {
            MinRent = 15000,
            MaxRent = 15000
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request, preferences);

        Assert.Equal("P15", result.Items.First().Id);
        Assert.Equal(25, result.TotalCount);
    }

    [Fact]
    public void ProcessSearch_ExplicitSorting_OverridesPreferenceRanking()
    {
        var request = new PropertySearchRequestDto
        {
            SortBy = "priceLow",
            PageSize = 5
        };

        var preferences = new StudentPreferenceDto
        {
            MinRent = 15000,
            MaxRent = 15000
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request, preferences);

        Assert.Equal("P01", result.Items.First().Id);
    }

    [Fact]
    public void ProcessSearch_RecommendedWithoutPreferences_UsesDefaultSorting()
    {
        var request = new PropertySearchRequestDto
        {
            SortBy = "recommended",
            PageSize = 5
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal("P01", result.Items.First().Id);
    }

    [Fact]
    public void ProcessSearch_Preferences_DoNotOverrideMandatoryFilters()
    {
        var request = new PropertySearchRequestDto
        {
            MaxRent = 5000,
            SortBy = "recommended"
        };

        var preferences = new StudentPreferenceDto
        {
            MinRent = 15000,
            MaxRent = 15000
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request, preferences);

        Assert.Equal(5, result.TotalCount);

        Assert.All(result.Items, property =>
            Assert.True(property.Rent <= 5000));
    }

    [Fact]
    public void ProcessSearch_EmptyCollection_ReturnsEmptyResult()
    {
        var result = PropertySearchProcessor.ProcessSearch(
            new List<PropertySearchResponseDto>(),
            new PropertySearchRequestDto());

        Assert.Empty(result.Items);
        Assert.Equal(0, result.TotalCount);
    }

    [Theory]
    [InlineData(0, 10)]
    [InlineData(-1, 10)]
    [InlineData(1, 0)]
    [InlineData(1, -1)]
    [InlineData(1, 101)]
    public void ProcessSearch_InvalidPagination_ThrowsException(
        int pageNumber,
        int pageSize)
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = pageNumber,
            PageSize = pageSize
        };

        Assert.Throws<ArgumentException>(() =>
            PropertySearchProcessor.ProcessSearch(
                CreateProperties(), request));
    }

    [Fact]
    public void ProcessSearch_VeryLargePageNumber_HandlesSafely()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = int.MaxValue,
            PageSize = 100
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Empty(result.Items);
        Assert.Equal(25, result.TotalCount);
    }

    [Fact]
    public void ProcessSearch_MaximumAllowedPageSize_ReturnsResults()
    {
        var request = new PropertySearchRequestDto
        {
            PageNumber = 1,
            PageSize = 100
        };

        var result = PropertySearchProcessor.ProcessSearch(
            CreateProperties(), request);

        Assert.Equal(25, result.Items.Count);
        Assert.Equal(1, result.TotalPages);
        Assert.False(result.HasNextPage);
    }
}

using System.ComponentModel.DataAnnotations;
using BoardMate.Api.Modules.Module4.Dtos;
using BoardMate.Api.Modules.Module4.Services;

namespace BoardMate.Tests.Module4;

// Unit tests for Module 4 review DTO validation rules and service guard checks.
public class ReviewServiceTests
{
    private static CreateReviewDto BuildValidReviewDto(int ownerId = 10, int reviewerId = 20, short overall = 5) => new()
    {
        OwnerId = ownerId,
        ReviewerId = reviewerId,
        OverallRating = overall,
        CleanlinessRating = 5,
        SafetyRating = 4,
        LocationRating = 5,
        FacilitiesRating = 4,
        ValueRating = 5,
        OwnerBehaviourRating = 5,
        Comment = "Clean and safe boarding place close to campus."
    };

    private static bool IsValidDto(object dto, out List<ValidationResult> errors)
    {
        errors = new List<ValidationResult>();
        var context = new ValidationContext(dto);
        return Validator.TryValidateObject(dto, context, errors, validateAllProperties: true);
    }

    [Fact]
    public void CreateReviewDto_ValidData_PassesValidation()
    {
        var dto = BuildValidReviewDto();

        bool isValid = IsValidDto(dto, out var errors);

        Assert.True(isValid);
        Assert.Empty(errors);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public void CreateReviewDto_RatingOutOfRange_FailsValidation(short invalidRating)
    {
        var dto = BuildValidReviewDto(overall: invalidRating);

        bool isValid = IsValidDto(dto, out var errors);

        Assert.False(isValid);
        Assert.NotEmpty(errors);
    }

    [Fact]
    public void CreateReviewDto_CommentTooShort_FailsValidation()
    {
        var dto = BuildValidReviewDto();
        dto.Comment = "Hi";

        bool isValid = IsValidDto(dto, out var errors);

        Assert.False(isValid);
        Assert.NotEmpty(errors);
    }

    [Fact]
    public async Task CreateReviewAsync_OwnerReviewsOwnProperty_ReturnsBadRequest()
    {
        // Guard check runs before any database call, so null DbContext is safe for this unit test
        var service = new ReviewService(null!);

        var result = await service.CreateReviewAsync(1, BuildValidReviewDto(ownerId: 10, reviewerId: 10));

        Assert.False(result.Success);
        Assert.Equal(400, result.StatusCode);
    }

    [Fact]
    public async Task GetPropertyReviewsAsync_InvalidPropertyId_ReturnsBadRequest()
    {
        var service = new ReviewService(null!);

        var result = await service.GetPropertyReviewsAsync(0, verifiedOnly: false, page: 1, pageSize: 10);

        Assert.False(result.Success);
        Assert.Equal(400, result.StatusCode);
    }

    [Fact]
    public async Task AddOwnerReplyAsync_InvalidReviewId_ReturnsBadRequest()
    {
        var service = new ReviewService(null!);

        var result = await service.AddOwnerReplyAsync(0, new OwnerReplyDto { OwnerId = 10, Reply = "Thanks!" });

        Assert.False(result.Success);
        Assert.Equal(400, result.StatusCode);
    }
}
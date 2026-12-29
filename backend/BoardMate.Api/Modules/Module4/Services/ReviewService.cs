using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module4.Dtos;
using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module4.Services;

// Implements validation, rating aggregation, and database operations for property reviews.
public class ReviewService : IReviewService
{
    private readonly AppDbContext _db;

    public ReviewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<ServiceResult<PropertyReviewsResponseDto>> GetPropertyReviewsAsync(
        int propertyId,
        bool verifiedOnly,
        int page,
        int pageSize)
    {
        if (propertyId <= 0)
            return ServiceResult<PropertyReviewsResponseDto>.BadRequest("PropertyId must be greater than zero.");

        int safePage = page < Module4Constants.DefaultPageNumber
            ? Module4Constants.DefaultPageNumber
            : page;
        int safePageSize = pageSize < 1
            ? Module4Constants.DefaultPageSize
            : Math.Min(pageSize, Module4Constants.MaxPageSize);

        // AsNoTracking speeds up read-only queries because EF Core does not track changes
        var baseQuery = _db.Reviews
            .AsNoTracking()
            .Where(r => r.PropertyId == propertyId && r.ModerationStatus == ReviewModerationStatus.Visible);

        if (verifiedOnly)
            baseQuery = baseQuery.Where(r => r.IsVerifiedStay);

        // Load only the numeric columns needed to compute averages across all matching reviews
        var ratingRows = await baseQuery
            .Select(r => new
            {
                r.OverallRating,
                r.CleanlinessRating,
                r.SafetyRating,
                r.LocationRating,
                r.FacilitiesRating,
                r.ValueRating,
                r.OwnerBehaviourRating,
                r.IsVerifiedStay
            })
            .ToListAsync();

        var summary = ratingRows.Count == 0
            ? new PropertyRatingSummaryDto()
            : new PropertyRatingSummaryDto
            {
                TotalReviews = ratingRows.Count,
                VerifiedReviewsCount = ratingRows.Count(r => r.IsVerifiedStay),
                AverageOverall = RoundRating(ratingRows.Average(r => (double)r.OverallRating)),
                AverageCleanliness = RoundRating(ratingRows.Average(r => (double)r.CleanlinessRating)),
                AverageSafety = RoundRating(ratingRows.Average(r => (double)r.SafetyRating)),
                AverageLocation = RoundRating(ratingRows.Average(r => (double)r.LocationRating)),
                AverageFacilities = RoundRating(ratingRows.Average(r => (double)r.FacilitiesRating)),
                AverageValue = RoundRating(ratingRows.Average(r => (double)r.ValueRating)),
                AverageOwnerBehaviour = RoundRating(ratingRows.Average(r => (double)r.OwnerBehaviourRating))
            };

        var pagedReviews = await baseQuery
            .OrderByDescending(r => r.CreatedAt)
            .Skip((safePage - 1) * safePageSize)
            .Take(safePageSize)
            .ToListAsync();

        var response = new PropertyReviewsResponseDto
        {
            Summary = summary,
            Reviews = pagedReviews.Select(MapToDto).ToList(),
            Page = safePage,
            PageSize = safePageSize,
            TotalCount = ratingRows.Count
        };

        return ServiceResult<PropertyReviewsResponseDto>.Ok(response);
    }

    public async Task<ServiceResult<ReviewDto>> GetReviewByIdAsync(int reviewId)
    {
        if (reviewId <= 0)
            return ServiceResult<ReviewDto>.BadRequest("ReviewId must be greater than zero.");

        var review = await _db.Reviews
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == reviewId && r.ModerationStatus == ReviewModerationStatus.Visible);

        if (review is null)
            return ServiceResult<ReviewDto>.NotFound("Review not found.");

        return ServiceResult<ReviewDto>.Ok(MapToDto(review));
    }

    public async Task<ServiceResult<ReviewDto>> CreateReviewAsync(int propertyId, CreateReviewDto dto)
    {
        if (propertyId <= 0)
            return ServiceResult<ReviewDto>.BadRequest("PropertyId must be greater than zero.");

        if (dto.OwnerId == dto.ReviewerId)
            return ServiceResult<ReviewDto>.BadRequest("Property owners cannot review their own property.");

        // Prevent duplicate reviews by the same user for the same property
        bool alreadyReviewed = await _db.Reviews
            .AnyAsync(r => r.PropertyId == propertyId && r.ReviewerId == dto.ReviewerId);

        if (alreadyReviewed)
            return ServiceResult<ReviewDto>.Conflict("You have already submitted a review for this property.");

        var review = new Review
        {
            PropertyId = propertyId,
            OwnerId = dto.OwnerId,
            ReviewerId = dto.ReviewerId,
            BookingId = dto.BookingId,
            OverallRating = dto.OverallRating,
            CleanlinessRating = dto.CleanlinessRating,
            SafetyRating = dto.SafetyRating,
            LocationRating = dto.LocationRating,
            FacilitiesRating = dto.FacilitiesRating,
            ValueRating = dto.ValueRating,
            OwnerBehaviourRating = dto.OwnerBehaviourRating,
            Comment = dto.Comment.Trim(),
            // Verified stay will be confirmed via Module 3 bookings on Day 9 (never trusted from client input)
            IsVerifiedStay = false
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();

        return ServiceResult<ReviewDto>.Created(MapToDto(review), "Review submitted successfully.");
    }

    public async Task<ServiceResult<ReviewDto>> AddOwnerReplyAsync(int reviewId, OwnerReplyDto dto)
    {
        if (reviewId <= 0)
            return ServiceResult<ReviewDto>.BadRequest("ReviewId must be greater than zero.");

        var review = await _db.Reviews.FindAsync(reviewId);
        if (review is null)
            return ServiceResult<ReviewDto>.NotFound("Review not found.");

        if (review.OwnerId != dto.OwnerId)
            return ServiceResult<ReviewDto>.Forbidden("Only the property owner can reply to this review.");

        if (!string.IsNullOrWhiteSpace(review.OwnerReply))
            return ServiceResult<ReviewDto>.Conflict("A reply has already been posted for this review.");

        review.OwnerReply = dto.Reply.Trim();
        review.OwnerRepliedAt = DateTime.UtcNow;
        review.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return ServiceResult<ReviewDto>.Ok(MapToDto(review), "Owner reply added successfully.");
    }

    private static double RoundRating(double value) =>
        Math.Round(value, Module4Constants.RatingDecimalPlaces);

    private static ReviewDto MapToDto(Review review) => new()
    {
        Id = review.Id,
        PropertyId = review.PropertyId,
        OwnerId = review.OwnerId,
        ReviewerId = review.ReviewerId,
        OverallRating = review.OverallRating,
        CleanlinessRating = review.CleanlinessRating,
        SafetyRating = review.SafetyRating,
        LocationRating = review.LocationRating,
        FacilitiesRating = review.FacilitiesRating,
        ValueRating = review.ValueRating,
        OwnerBehaviourRating = review.OwnerBehaviourRating,
        Comment = review.Comment,
        OwnerReply = review.OwnerReply,
        OwnerRepliedAt = review.OwnerRepliedAt,
        IsVerifiedStay = review.IsVerifiedStay,
        CreatedAt = review.CreatedAt
    };
}
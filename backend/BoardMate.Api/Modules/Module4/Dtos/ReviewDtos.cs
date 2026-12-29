using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module4.Dtos;

// Input payload when a student submits a new multi-criteria property review.

public class CreateReviewDto
{
    [Range(1, int.MaxValue, ErrorMessage = "OwnerId must be a positive number.")]
    public int OwnerId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "ReviewerId must be a positive number.")]
    public int ReviewerId { get; set; }

    public int? BookingId { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short OverallRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short CleanlinessRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short SafetyRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short LocationRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short FacilitiesRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short ValueRating { get; set; }

    [Range(Module4Constants.MinRating, Module4Constants.MaxRating)]
    public short OwnerBehaviourRating { get; set; }

    [Required]
    [StringLength(Module4Constants.MaxCommentLength, MinimumLength = Module4Constants.MinCommentLength)]
    public string Comment { get; set; } = string.Empty;
}


// Input payload when a property owner replies to an existing review.
public class OwnerReplyDto
{
    [Range(1, int.MaxValue, ErrorMessage = "OwnerId must be a positive number.")]
    public int OwnerId { get; set; }

    [Required]
    [StringLength(Module4Constants.MaxReplyLength, MinimumLength = Module4Constants.MinReplyLength)]
    public string Reply { get; set; } = string.Empty;
}


/// Output DTO representing a review sent to the frontend (hides internal moderation data).

public class ReviewDto
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public int OwnerId { get; set; }
    public int ReviewerId { get; set; }

    public short OverallRating { get; set; }
    public short CleanlinessRating { get; set; }
    public short SafetyRating { get; set; }
    public short LocationRating { get; set; }
    public short FacilitiesRating { get; set; }
    public short ValueRating { get; set; }
    public short OwnerBehaviourRating { get; set; }

    public string Comment { get; set; } = string.Empty;
    public string? OwnerReply { get; set; }
    public DateTime? OwnerRepliedAt { get; set; }
    public bool IsVerifiedStay { get; set; }
    public DateTime CreatedAt { get; set; }
}

 
// Aggregated multi-criteria average ratings for a single property.
 
public class PropertyRatingSummaryDto
{
    public int TotalReviews { get; set; }
    public int VerifiedReviewsCount { get; set; }
    public double AverageOverall { get; set; }
    public double AverageCleanliness { get; set; }
    public double AverageSafety { get; set; }
    public double AverageLocation { get; set; }
    public double AverageFacilities { get; set; }
    public double AverageValue { get; set; }
    public double AverageOwnerBehaviour { get; set; }
}

// Combined paginated reviews and rating summary returned to the frontend.
 
public class PropertyReviewsResponseDto
{
    public PropertyRatingSummaryDto Summary { get; set; } = new();
    public List<ReviewDto> Reviews { get; set; } = new();
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
}
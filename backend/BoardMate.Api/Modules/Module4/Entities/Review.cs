namespace BoardMate.Api.Modules.Module4.Entities;

// Controls whether a review is publicly visible or hidden by an administrator.

public enum ReviewModerationStatus
{
    Visible = 0,
    Flagged = 1,
    Hidden = 2
}

// Represents a student's multi-criteria review for a boarding property and its owner.

public class Review
{
    public int Id { get; set; }
 
    public int PropertyId { get; set; }
    public int OwnerId { get; set; }
    public int ReviewerId { get; set; }
    public int? BookingId { get; set; }

    // Multi-criteria ratings (1 to 5 stars). Using short saves storage.
    public short OverallRating { get; set; }
    public short CleanlinessRating { get; set; }
    public short SafetyRating { get; set; }
    public short LocationRating { get; set; }
    public short FacilitiesRating { get; set; }
    public short ValueRating { get; set; }
    public short OwnerBehaviourRating { get; set; }

    public string Comment { get; set; } = string.Empty;

    // Optional reply from the property owner
    public string? OwnerReply { get; set; }
    public DateTime? OwnerRepliedAt { get; set; }

    public bool IsVerifiedStay { get; set; }

    public ReviewModerationStatus ModerationStatus { get; set; } = ReviewModerationStatus.Visible;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
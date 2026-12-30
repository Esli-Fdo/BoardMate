namespace BoardMate.Api.Modules.Module4.Entities;

 
// Distinguishes whether a trust score belongs to a property listing or an owner account.
 
public enum TrustEntityType
{
    Property = 0,
    Owner = 1
}


// Stores the calculated trust score (0 to 100) and factor breakdown for a property or owner.

public class TrustScore
{
    public int Id { get; set; }
    public TrustEntityType EntityType { get; set; }
    public int EntityId { get; set; }

     
    public decimal OverallScore { get; set; }
    public decimal ReviewScoreComponent { get; set; }
    public decimal ComplaintPenalty { get; set; }
    public decimal ResponseTimeComponent { get; set; }
    public decimal BookingCompletionComponent { get; set; }

    public int TotalReviewsCount { get; set; }
    public int OpenComplaintsCount { get; set; }

    public DateTime CalculatedAt { get; set; } = DateTime.UtcNow;
}
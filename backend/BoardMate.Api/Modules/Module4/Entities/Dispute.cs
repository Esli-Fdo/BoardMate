namespace BoardMate.Api.Modules.Module4.Entities;

// Tracks the lifecycle stages of a student-owner dispute during admin mediation.

public enum DisputeStatus
{
    Open = 0,
    AwaitingOwnerResponse = 1,
    UnderMediation = 2,
    Resolved = 3,
    Closed = 4
}


// Represents a formal rental or deposit dispute between a student and a property owner.

public class Dispute
{
    public int Id { get; set; }

    public int BookingId { get; set; }
    public int PropertyId { get; set; }
    public int StudentId { get; set; }
    public int OwnerId { get; set; }

    public string Reason { get; set; } = string.Empty;
    public string StudentStatement { get; set; } = string.Empty;
    public string? OwnerStatement { get; set; }
     
    // created new one
    public DisputeStatus Status { get; set; } = DisputeStatus.Open;

    // Recorded by the mediating administrator
    public int? ResolvedByAdminId { get; set; }
    public string? MediationSummary { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }
}
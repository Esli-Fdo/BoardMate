namespace BoardMate.Api.Modules.Module4.Entities;

// Identifies whether a complaint targets a property, a user, or a specific review.
 
public enum ComplaintTargetType
{
    Property = 0,
    User = 1,
    Review = 2
}

 
// Categorizes complaints,including dedicated fraud and scam reporting.

public enum ComplaintCategory
{
    Safety = 0,
    FraudOrScam = 1,
    Harassment = 2,
    MisleadingListing = 3,
    RuleViolation = 4,
    Other = 5
}

public enum ComplaintStatus
{
    Open = 0,
    UnderReview = 1,
    Escalated = 2,
    Resolved = 3,
    Dismissed = 4
}

public enum ComplaintSeverity
{
    Low = 0,
    Medium = 1,
    High = 2,
    Critical = 3
}


/// Represents a user-submitted complaint or fraud report with SLA escalation tracking.

public class Complaint
{
    public int Id { get; set; }
    public int ReporterId { get; set; }

    public ComplaintTargetType TargetType { get; set; }
    public int TargetId { get; set; }

    public ComplaintCategory Category { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public ComplaintStatus Status { get; set; } = ComplaintStatus.Open;
    public ComplaintSeverity Severity { get; set; } = ComplaintSeverity.Medium;

    // Deadline by which an admin must act before the SLA background job auto-escalates it
    public DateTime SlaDeadline { get; set; }
    public DateTime? EscalatedAt { get; set; }

    // Admin investigation tracking
    public int? AssignedAdminId { get; set; }
    public string? AdminInvestigationNotes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }

    // Navigation property: one complaint can have multiple uploaded evidence files
    public ICollection<ComplaintEvidence> EvidenceItems { get; set; } = new List<ComplaintEvidence>();
}
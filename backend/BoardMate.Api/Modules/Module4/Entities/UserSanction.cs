namespace BoardMate.Api.Modules.Module4.Entities;

/// <summary>
/// Defines the penalty level issued to a user by an administrator.
/// </summary>
public enum SanctionType
{
    Warning = 0,
    TemporarySuspension = 1,
    PermanentBan = 2
}

 
// Records warnings and account suspensions issued to students or property owners.
 
public class UserSanction
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int IssuedByAdminId { get; set; }

    // link to the complaint.cs if the sanction was issued as a result of a complaint investigation
    public int? ComplaintId { get; set; }

    public SanctionType Type { get; set; }
    public string Reason { get; set; } = string.Empty;

    // Set only for TemporarySuspension; null for Warnings and PermanentBans
    public DateTime? ExpiresAt { get; set; }
    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RevokedAt { get; set; }
}

using BoardMate.Api.Modules.Module1.Enums;

namespace BoardMate.Api.Modules.Module1.Entities;

public class UserVerification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string UserId { get; set; } = string.Empty;

    public DocumentType DocumentType { get; set; }

    public string? FrontImagePath { get; set; }

    public string? BackImagePath { get; set; }

    public VerificationStatus Status { get; set; }
        = VerificationStatus.Pending;

    public DateTime SubmittedAt { get; set; }
        = DateTime.UtcNow;

    public DateTime? ReviewedAt { get; set; }

    public string? ReviewedById { get; set; }

    public string? RejectionReason { get; set; }

    public ApplicationUser User { get; set; } = null!;

    public ApplicationUser? ReviewedBy { get; set; }
}

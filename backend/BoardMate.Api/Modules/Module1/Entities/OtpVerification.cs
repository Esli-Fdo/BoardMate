
namespace BoardMate.Api.Modules.Module1.Entities;

public class OtpVerification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string UserId { get; set; } = string.Empty;

    public string CodeHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
        = DateTime.UtcNow;

    public DateTime ExpiresAt { get; set; }

    public int FailedAttempts { get; set; } = 0;

    public DateTime? ConsumedAt { get; set; }

    public DateTime? InvalidatedAt { get; set; }

    public ApplicationUser User { get; set; } = null!;
}

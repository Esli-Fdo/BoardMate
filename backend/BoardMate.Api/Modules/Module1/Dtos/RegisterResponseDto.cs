
namespace BoardMate.Api.Modules.Module1.Dtos;

public class RegisterResponseDto
{
    public Guid VerificationId { get; set; }

    public string MaskedEmail { get; set; } = string.Empty;

    public string MaskedPhoneNumber { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }

    public DateTime ResendAvailableAt { get; set; }
}

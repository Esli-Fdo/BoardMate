
using BoardMate.Api.Modules.Module1.Enums;

namespace BoardMate.Api.Modules.Module1.Dtos;

public class AuthResponseDto
{
    public string UserId { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string Role { get; set; } = string.Empty;

    public string AccessToken { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }

    public VerificationStatus? IdentityVerificationStatus
        { get; set; }
}

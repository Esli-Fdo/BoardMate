
using Microsoft.AspNetCore.Identity;

namespace BoardMate.Api.Modules.Module1.Entities;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;

    public bool IsAccountVerified { get; set; } = false;

    public DateTime? TermsAcceptedAt { get; set; }

    public string? TermsVersion { get; set; }

    public string? PrivacyPolicyVersion { get; set; }
}

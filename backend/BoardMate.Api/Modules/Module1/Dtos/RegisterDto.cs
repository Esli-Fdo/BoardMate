
using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module1.Dtos;

public class RegisterDto
{
    [Required]
    [StringLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(25)]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [RegularExpression("(?i)^(Student|Owner)$",
        ErrorMessage = "Role must be Student or Owner.")]
    public string Role { get; set; } = string.Empty;

    public bool AgreedToTerms { get; set; }
}

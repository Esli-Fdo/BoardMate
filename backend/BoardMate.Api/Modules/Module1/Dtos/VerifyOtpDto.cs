
using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module1.Dtos;

public class VerifyOtpDto
{
    public Guid VerificationId { get; set; }

    [Required]
    [RegularExpression("^[0-9]{6}$",
        ErrorMessage = "OTP must contain exactly 6 digits.")]
    public string Code { get; set; } = string.Empty;
}

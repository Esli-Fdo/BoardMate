using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module5.Dtos;

public class UpdateSystemSettingsRequestDto
{
    [Required(ErrorMessage = "Platform name is required.")]
    [StringLength(100)]
    public string PlatformName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Support email is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    [StringLength(254)]
    public string SupportEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "Commission percentage is required.")]
    [Range(0, 100, ErrorMessage = "Commission must be between 0 and 100.")]
    public decimal? CommissionPercentage { get; set; }

    [Required(ErrorMessage = "Maintenance mode status is required.")]
    public bool? IsMaintenanceModeEnabled { get; set; }
}
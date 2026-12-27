namespace BoardMate.Api.Modules.Module5.Dtos;

public class SystemSettingsResponseDto
{
    public string PlatformName { get; set; } = string.Empty;

    public string SupportEmail { get; set; } = string.Empty;

    public decimal CommissionPercentage { get; set; }

    public bool IsMaintenanceModeEnabled { get; set; }

    public DateTime UpdatedAt { get; set; }
}
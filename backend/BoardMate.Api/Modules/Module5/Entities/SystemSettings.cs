
namespace BoardMate.Api.Modules.Module5.Entities;

public class SystemSettings
{
    public int Id { get; set; }

    public string PlatformName { get; set; } = string.Empty;

    public string SupportEmail { get; set; } = string.Empty;

    public decimal CommissionPercentage { get; set; }

    public bool IsMaintenanceModeEnabled { get; set; }

    public DateTime UpdatedAt { get; set; }

    public string? UpdatedByUserId { get; set; }
}

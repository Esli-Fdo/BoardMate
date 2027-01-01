using BoardMate.Api.Modules.Module2.Enums;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class MaintenanceUpdateResponseDto
{
    public int Id { get; set; }

    public int MaintenanceRequestId { get; set; }

    public string UpdatedByUserId { get; set; } = string.Empty;

    public MaintenanceStatus Status { get; set; }

    public string Message { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
using BoardMate.Api.Modules.Module2.Enums;

namespace BoardMate.Api.Modules.Module2.Entities;

public class MaintenanceRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string StudentId { get; set; } = string.Empty;

    public Guid PropertyId { get; set; }

    public Guid? RoomId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public MaintenanceCategory Category { get; set; }

    public MaintenancePriority Priority { get; set; }
        = MaintenancePriority.Medium;

    public MaintenanceStatus Status { get; set; }
        = MaintenanceStatus.Open;

    public string? ImagePath { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    public DateTime? ResolvedAt { get; set; }
}
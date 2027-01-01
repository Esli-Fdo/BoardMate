using BoardMate.Api.Modules.Module2.Enums;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class MaintenanceRequestResponseDto
{
    public int Id { get; set; }

    public string StudentId { get; set; } = string.Empty;

    public int PropertyId { get; set; }

    public int? RoomId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public MaintenanceCategory Category { get; set; }

    public MaintenancePriority Priority { get; set; }

    public MaintenanceStatus Status { get; set; }

    public string? ImagePath { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public DateTime? ResolvedAt { get; set; }
}
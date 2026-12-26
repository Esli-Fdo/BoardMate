using System.ComponentModel.DataAnnotations;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Enums;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class CreateMaintenanceRequestDto
{
    [Required]
    public Guid PropertyId { get; set; }

    public Guid? RoomId { get; set; }

    [Required]
    [MaxLength(MaintenanceConstants.MaxTitleLength)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(MaintenanceConstants.MaxDescriptionLength)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [EnumDataType(typeof(MaintenanceCategory))]
    public MaintenanceCategory? Category { get; set; }

    [EnumDataType(typeof(MaintenancePriority))]
    public MaintenancePriority Priority { get; set; }
        = MaintenancePriority.Medium;
}